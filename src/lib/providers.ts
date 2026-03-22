import { DEFAULT_PROMPT } from "./default-prompt";
import { PROVIDERS } from "./default-settings";
import type {
  AgentDecision,
  AgentProvider,
  AgentRequest,
  BookmarkFolderSummary,
  BookmarkSorterSettings,
  ProviderConfig,
  ProviderKind,
} from "./types";

function normalizeJson(text: string): AgentDecision {
  const candidate = text.match(/\{[\s\S]*\}/)?.[0] ?? text;
  const parsed = JSON.parse(candidate) as Partial<AgentDecision>;
  return {
    classification: parsed.classification ?? "uncategorized",
    action: parsed.action ?? "review",
    targetFolderPath: parsed.targetFolderPath ?? [],
    reason: parsed.reason ?? "Provider returned incomplete decision",
    confidence: typeof parsed.confidence === "number" ? parsed.confidence : 0,
  };
}

export function buildPrompt(request: AgentRequest): string {
  const candidateFolders = request.structure.folders
    .slice(0, 120)
    .map((folder) => `- ${folder.path} (${folder.childCount} items)`)
    .join("\n");

  return `${request.settings.promptTemplate || DEFAULT_PROMPT}

Bookmark:
- title: ${request.bookmark.title}
- url: ${request.bookmark.url}
- currentFolder: ${request.bookmark.parentPath}

Page:
- title: ${request.page.title}
- description: ${request.page.description}
- excerpt: ${request.page.excerpt}
- fullText: ${request.page.fullText ?? ""}

Constraints:
- defaultActionMode: ${request.settings.defaultActionMode}
- folderCreationMode: ${request.settings.folderCreationMode}
- subfolderDepthMode: ${request.settings.subfolderDepthMode}

Candidate folders:
${candidateFolders}`;
}

export function buildProviderDebugRequest(request: AgentRequest): string {
  return JSON.stringify(
    {
      bookmark: {
        title: request.bookmark.title,
        url: request.bookmark.url,
        currentFolder: request.bookmark.parentPath,
      },
      page: {
        title: request.page.title,
        description: request.page.description,
        excerpt: request.page.excerpt,
        fullText: request.page.fullText ?? "",
        source: request.page.source,
      },
      constraints: {
        defaultActionMode: request.settings.defaultActionMode,
        folderCreationMode: request.settings.folderCreationMode,
        subfolderDepthMode: request.settings.subfolderDepthMode,
        activeProvider: request.settings.activeProvider,
      },
      candidateFolders: request.structure.folders.slice(0, 120).map((folder) => ({
        path: folder.path,
        childCount: folder.childCount,
      })),
      prompt: buildPrompt(request),
    },
    null,
    2,
  );
}

async function postJson(url: string, init: RequestInit): Promise<unknown> {
  const response = await fetch(url, init);
  if (!response.ok) {
    throw new Error(`Provider request failed (${response.status})`);
  }
  return response.json();
}

function getConfig(settings: BookmarkSorterSettings, kind: ProviderKind): ProviderConfig {
  return settings.providers[kind];
}

function hasProviderConfiguration(kind: ProviderKind, config: ProviderConfig): boolean {
  switch (kind) {
    case "openai":
    case "openrouter":
      return Boolean(config.apiKey && config.baseUrl && config.model);
    case "anthropic":
      return Boolean(config.apiKey && config.baseUrl && config.model);
    case "azure":
      return Boolean(config.apiKey && config.endpoint && config.deployment);
    case "ollama":
    case "lmstudio":
      return Boolean(config.baseUrl && config.model);
    default:
      return false;
  }
}

function ensureFolderPath(decision: AgentDecision, folders: BookmarkFolderSummary[]): AgentDecision {
  if (decision.targetFolderPath?.length) {
    return decision;
  }

  const fallback = folders.find((folder) => /other bookmarks|bookmarks bar|toolbar/i.test(folder.path)) ?? folders[0];
  return {
    ...decision,
    action: "review",
    targetFolderPath: fallback ? fallback.path.split(" / ").filter(Boolean) : [],
  };
}

class OpenAiCompatibleProvider implements AgentProvider {
  constructor(private readonly kind: ProviderKind, private readonly settings: BookmarkSorterSettings) {}

  async classify(request: AgentRequest): Promise<AgentDecision> {
    const config = getConfig(this.settings, this.kind);
    const baseUrl = config.baseUrl ?? PROVIDERS.find((provider) => provider.id === this.kind)?.defaultBaseUrl;
    if (!baseUrl || !config.model) {
      throw new Error(`Missing configuration for ${this.kind}`);
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...config.headers,
    };

    if (config.apiKey) {
      headers.Authorization = `Bearer ${config.apiKey}`;
    }

    const response = (await postJson(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: config.model,
        temperature: 0.1,
        messages: [
          {
            role: "user",
            content: buildPrompt(request),
          },
        ],
      }),
    })) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const content = response.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error(`Empty response from ${this.kind}`);
    }

    return ensureFolderPath(normalizeJson(content), request.structure.folders);
  }
}

class AnthropicProvider implements AgentProvider {
  constructor(private readonly settings: BookmarkSorterSettings) {}

  async classify(request: AgentRequest): Promise<AgentDecision> {
    const config = getConfig(this.settings, "anthropic");
    if (!config.apiKey || !config.model || !config.baseUrl) {
      throw new Error("Missing Anthropic configuration");
    }

    const response = (await postJson(`${config.baseUrl.replace(/\/$/, "")}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": config.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: config.model,
        max_tokens: 600,
        temperature: 0.1,
        messages: [{ role: "user", content: buildPrompt(request) }],
      }),
    })) as {
      content?: Array<{ type: string; text?: string }>;
    };

    const content = response.content?.find((item) => item.type === "text")?.text;
    if (!content) {
      throw new Error("Empty response from Anthropic");
    }

    return ensureFolderPath(normalizeJson(content), request.structure.folders);
  }
}

class AzureOpenAiProvider implements AgentProvider {
  constructor(private readonly settings: BookmarkSorterSettings) {}

  async classify(request: AgentRequest): Promise<AgentDecision> {
    const config = getConfig(this.settings, "azure");
    if (!config.apiKey || !config.endpoint || !config.deployment || !config.apiVersion) {
      throw new Error("Missing Azure configuration");
    }

    const url = `${config.endpoint.replace(/\/$/, "")}/openai/deployments/${config.deployment}/chat/completions?api-version=${config.apiVersion}`;
    const response = (await postJson(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": config.apiKey,
      },
      body: JSON.stringify({
        messages: [{ role: "user", content: buildPrompt(request) }],
        temperature: 0.1,
      }),
    })) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const content = response.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("Empty response from Azure OpenAI");
    }

    return ensureFolderPath(normalizeJson(content), request.structure.folders);
  }
}

class OllamaProvider implements AgentProvider {
  constructor(private readonly settings: BookmarkSorterSettings) {}

  async classify(request: AgentRequest): Promise<AgentDecision> {
    const config = getConfig(this.settings, "ollama");
    if (!config.baseUrl || !config.model) {
      throw new Error("Missing Ollama configuration");
    }

    const response = (await postJson(`${config.baseUrl.replace(/\/$/, "")}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: config.model,
        stream: false,
        format: "json",
        messages: [{ role: "user", content: buildPrompt(request) }],
      }),
    })) as {
      message?: { content?: string };
    };

    const content = response.message?.content;
    if (!content) {
      throw new Error("Empty response from Ollama");
    }

    return ensureFolderPath(normalizeJson(content), request.structure.folders);
  }
}

class HeuristicFallbackProvider implements AgentProvider {
  async classify(request: AgentRequest): Promise<AgentDecision> {
    const title = `${request.bookmark.title} ${request.page.title} ${request.page.description}`.toLowerCase();
    const match = request.structure.folders.find((folder) =>
      title.includes(folder.title.toLowerCase()) || folder.title.toLowerCase().includes(title.split(" ")[0] ?? ""),
    );

    return {
      classification: "heuristic",
      action: match ? "move" : "review",
      targetFolderPath: match ? match.path.split(" / ").filter(Boolean) : [],
      reason: match ? "Matched bookmark content against existing folder names." : "No reliable folder match found.",
      confidence: match ? 0.55 : 0.2,
    };
  }
}

export function createProvider(settings: BookmarkSorterSettings): AgentProvider {
  switch (settings.activeProvider) {
    case "openai":
      return new OpenAiCompatibleProvider("openai", settings);
    case "openrouter":
      return new OpenAiCompatibleProvider("openrouter", settings);
    case "lmstudio":
      return new OpenAiCompatibleProvider("lmstudio", settings);
    case "anthropic":
      return new AnthropicProvider(settings);
    case "azure":
      return new AzureOpenAiProvider(settings);
    case "ollama":
      return new OllamaProvider(settings);
    default:
      return new HeuristicFallbackProvider();
  }
}

export function createSafeProvider(settings: BookmarkSorterSettings): AgentProvider {
  if (!hasProviderConfiguration(settings.activeProvider, settings.providers[settings.activeProvider])) {
    return new HeuristicFallbackProvider();
  }
  try {
    return createProvider(settings);
  } catch {
    return new HeuristicFallbackProvider();
  }
}
