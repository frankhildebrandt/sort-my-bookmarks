import { DEFAULT_PROMPT } from "./default-prompt";
import type { BookmarkSorterSettings, ProviderDescriptor } from "./types";

export const PROVIDERS: ProviderDescriptor[] = [
  { id: "openai", label: "OpenAI", local: false, defaultModel: "gpt-4.1-mini", defaultBaseUrl: "https://api.openai.com/v1" },
  { id: "anthropic", label: "Anthropic", local: false, defaultModel: "claude-3-5-haiku-latest", defaultBaseUrl: "https://api.anthropic.com/v1" },
  { id: "openrouter", label: "OpenRouter", local: false, defaultModel: "openai/gpt-4.1-mini", defaultBaseUrl: "https://openrouter.ai/api/v1" },
  { id: "azure", label: "Azure OpenAI", local: false, defaultModel: "gpt-4.1-mini" },
  { id: "ollama", label: "Ollama", local: true, defaultModel: "llama3.1:8b", defaultBaseUrl: "http://127.0.0.1:11434" },
  { id: "lmstudio", label: "LM Studio", local: true, defaultModel: "local-model", defaultBaseUrl: "http://127.0.0.1:1234/v1" },
];

export const DEFAULT_SETTINGS: BookmarkSorterSettings = {
  automationEnabled: true,
  defaultActionMode: "auto_move",
  analysisDepth: "metadata_excerpt",
  externalContentOptIn: false,
  folderCreationMode: "auto_create",
  subfolderDepthMode: "two_levels",
  excludedFolders: [],
  activeProvider: "ollama",
  promptTemplate: DEFAULT_PROMPT,
  providers: {
    openai: { model: "gpt-4.1-mini", baseUrl: "https://api.openai.com/v1" },
    anthropic: { model: "claude-3-5-haiku-latest", baseUrl: "https://api.anthropic.com/v1" },
    openrouter: { model: "openai/gpt-4.1-mini", baseUrl: "https://openrouter.ai/api/v1" },
    azure: { model: "gpt-4.1-mini", endpoint: "", deployment: "", apiVersion: "2024-10-21" },
    ollama: { model: "llama3.1:8b", baseUrl: "http://127.0.0.1:11434" },
    lmstudio: { model: "local-model", baseUrl: "http://127.0.0.1:1234/v1" },
  },
};
