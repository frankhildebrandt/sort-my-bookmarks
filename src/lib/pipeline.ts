import { getBookmarkSummaryById, getStructureSnapshot, resolveOrCreateFolder } from "./bookmarks";
import { filterCandidateFolders, folderMatchesRule } from "./bookmark-utils";
import { extractPageSnapshot } from "./page-extractor";
import { buildProviderDebugRequest, createSafeProvider } from "./providers";
import { enqueueReview } from "./queue";
import { pushEvent, loadSettings } from "./storage";
import { runtimeBrowser } from "./browser";
import type { AgentDecision, BookmarkSorterSettings, ProcessBookmarkOptions, ProcessBookmarkResult, ReviewQueueItem } from "./types";

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => globalThis.setTimeout(resolve, ms));
}

async function retry<T>(task: () => Promise<T>, attempts: number, delayMs: number): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await task();
    } catch (error) {
      lastError = error;
      if (attempt < attempts - 1) {
        await delay(delayMs);
      }
    }
  }

  throw lastError;
}

async function waitForBookmarkSummary(bookmarkId: string) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const bookmark = await getBookmarkSummaryById(bookmarkId);
    if (bookmark) {
      return bookmark;
    }

    await delay(250);
  }

  return undefined;
}

async function applyDecision(
  bookmarkParentPath: string,
  bookmarkId: string,
  decision: AgentDecision,
  settings: BookmarkSorterSettings,
): Promise<{ outcome: "moved" | "queued"; message: string; queueItem?: ReviewQueueItem }> {
  const preferredRootTitle = bookmarkParentPath.split(" / ")[0] || undefined;
  if (decision.action === "review" || settings.defaultActionMode === "review") {
    return { outcome: "queued", message: decision.reason };
  }

  const parentId = await resolveOrCreateFolder(
    decision.targetFolderPath ?? [],
    settings.folderCreationMode,
    settings.subfolderDepthMode,
    preferredRootTitle,
  );

  if (!parentId) {
    return { outcome: "queued", message: "No eligible target folder resolved." };
  }

  await retry(() => runtimeBrowser.bookmarks.move(bookmarkId, { parentId }), 5, 250);
  return { outcome: "moved", message: `Moved bookmark into ${decision.targetFolderPath?.join(" / ") ?? "target folder"}.` };
}

export async function processBookmark(options: ProcessBookmarkOptions): Promise<ProcessBookmarkResult> {
  const settings = await loadSettings();
  const bookmark = await waitForBookmarkSummary(options.bookmarkId);
  if (!bookmark) {
    return { outcome: "skipped", message: "Bookmark not found or does not point to a URL." };
  }

  const structure = await getStructureSnapshot();
  const currentFolder = structure.folders.find((folder) => folder.id === bookmark.parentId);
  if (currentFolder && folderMatchesRule(currentFolder.path, currentFolder.id, settings.excludedFolders)) {
    return { outcome: "skipped", message: "Bookmark is inside an excluded folder." };
  }

  const provider = createSafeProvider(settings);
  const filteredStructure = {
    ...structure,
    folders: filterCandidateFolders(structure, settings.excludedFolders, settings.subfolderDepthMode),
  };

  const allowFullText = settings.externalContentOptIn || ["ollama", "lmstudio"].includes(settings.activeProvider);
  try {
    const page = await extractPageSnapshot(bookmark.url, settings.analysisDepth, allowFullText);
    const agentRequest = {
      bookmark,
      page,
      structure: filteredStructure,
      settings,
    };
    const debugRequest = buildProviderDebugRequest(agentRequest);
    const decision = await provider.classify(agentRequest);
    const debugResponse = JSON.stringify(decision, null, 2);

    const action = await applyDecision(bookmark.parentPath, bookmark.id, decision, settings);
    if (action.outcome === "moved") {
      await pushEvent({
        scope: options.requestedBy,
        status: "success",
        message: action.message,
        bookmarkTitle: bookmark.title,
        bookmarkUrl: bookmark.url,
        provider: settings.activeProvider,
        classification: decision.classification,
        action: decision.action,
        confidence: decision.confidence,
        targetFolderPath: decision.targetFolderPath,
        detail: decision.reason,
        aiRequest: debugRequest,
        aiResponse: debugResponse,
      });
      return { outcome: "moved", message: action.message };
    }

    const queueItem = await enqueueReview({
      bookmarkId: bookmark.id,
      bookmarkTitle: bookmark.title,
      bookmarkUrl: bookmark.url,
      reason: action.message,
      snapshot: { page, structure: filteredStructure, decision },
    });
    await pushEvent({
      scope: options.requestedBy,
      status: "queued",
      message: `Queued ${bookmark.title} for review.`,
      bookmarkTitle: bookmark.title,
      bookmarkUrl: bookmark.url,
      provider: settings.activeProvider,
      classification: decision.classification,
      action: decision.action,
      confidence: decision.confidence,
      targetFolderPath: decision.targetFolderPath,
      detail: action.message,
      aiRequest: debugRequest,
      aiResponse: debugResponse,
    });
    return { outcome: "queued", message: action.message, queueItemId: queueItem.id };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unexpected processing error";
    const queueItem = await enqueueReview({
      bookmarkId: bookmark.id,
      bookmarkTitle: bookmark.title,
      bookmarkUrl: bookmark.url,
      reason: errorMessage,
      snapshot: {
        page: {
          url: bookmark.url,
          title: bookmark.title,
          description: "",
          excerpt: "",
          source: "bookmark",
        },
        structure: filteredStructure,
        decision: {
          classification: "error",
          action: "review",
          targetFolderPath: [],
          reason: errorMessage,
          confidence: 0,
        },
      },
    });
    await pushEvent({
      scope: options.requestedBy,
      status: "error",
      message: `Processing failed for ${bookmark.title}.`,
      bookmarkTitle: bookmark.title,
      bookmarkUrl: bookmark.url,
      provider: settings.activeProvider,
      classification: "error",
      action: "review",
      confidence: 0,
      targetFolderPath: [],
      detail: errorMessage,
      aiRequest: JSON.stringify(
        {
          bookmark: {
            title: bookmark.title,
            url: bookmark.url,
            currentFolder: bookmark.parentPath,
          },
          provider: settings.activeProvider,
        },
        null,
        2,
      ),
      aiResponse: JSON.stringify(
        {
          error: errorMessage,
        },
        null,
        2,
      ),
    });
    return {
      outcome: "failed",
      message: errorMessage,
      queueItemId: queueItem.id,
    };
  }
}
