import { getBookmarkSummaryById, getStructureSnapshot, resolveOrCreateFolder } from "../lib/bookmarks";
import { runtimeBrowser } from "../lib/browser";
import { processBookmark } from "../lib/pipeline";
import { getQueueItem, removeQueueItem, updateQueueStatus } from "../lib/queue";
import { bumpDashboardRevision, loadEventLog, loadReviewQueue, loadSettings, pushEvent, saveSettings } from "../lib/storage";
import type { DashboardState, RuntimeMessageMap } from "../lib/types";

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => globalThis.setTimeout(resolve, ms));
}

async function getDashboardState(): Promise<DashboardState> {
  const [settings, reviewQueue, structure, recentEvents] = await Promise.all([
    loadSettings(),
    loadReviewQueue(),
    getStructureSnapshot(),
    loadEventLog(),
  ]);

  return { settings, reviewQueue, structure, recentEvents };
}

async function acceptQueueItem(queueItemId: string) {
  const item = await getQueueItem(queueItemId);
  if (!item) {
    throw new Error("Queue item not found");
  }

  const settings = await loadSettings();
  const bookmark = await getBookmarkSummaryById(item.bookmarkId);
  const preferredRootTitle = bookmark?.parentPath.split(" / ")[0] || undefined;
  const parentId = await resolveOrCreateFolder(
    item.snapshot.decision.targetFolderPath ?? [],
    settings.folderCreationMode,
    settings.subfolderDepthMode,
    preferredRootTitle,
  );

  if (!parentId) {
    throw new Error("Unable to resolve target folder");
  }

  await runtimeBrowser.bookmarks.move(item.bookmarkId, { parentId });
  await removeQueueItem(queueItemId);
  await pushEvent({
    scope: "review",
    status: "success",
    message: `Accepted review result for ${item.bookmarkTitle}.`,
    bookmarkTitle: item.bookmarkTitle,
    bookmarkUrl: item.bookmarkUrl,
    classification: item.snapshot.decision.classification,
    action: item.snapshot.decision.action,
    confidence: item.snapshot.decision.confidence,
    targetFolderPath: item.snapshot.decision.targetFolderPath,
    detail: item.snapshot.decision.reason,
  });
  await bumpDashboardRevision();
  return { ok: true };
}

async function deleteBookmark(bookmarkId: string) {
  const bookmark = await getBookmarkSummaryById(bookmarkId);
  await runtimeBrowser.bookmarks.remove(bookmarkId);
  await pushEvent({
    scope: "manual",
    status: "skipped",
    message: `Deleted bookmark${bookmark?.title ? ` ${bookmark.title}` : ""}.`,
    bookmarkTitle: bookmark?.title,
    bookmarkUrl: bookmark?.url,
    detail: "Bookmark removed from the library.",
  });
  await bumpDashboardRevision();
  return { ok: true };
}

runtimeBrowser.runtime.onInstalled.addListener(async () => {
  await loadSettings();
  await pushEvent({ scope: "system", status: "info", message: "Extension installed." });
});

runtimeBrowser.bookmarks.onCreated.addListener(async (id: string, node: { url?: string }) => {
  await bumpDashboardRevision();
  if (!node.url) {
    return;
  }

  const settings = await loadSettings();
  if (!settings.automationEnabled) {
    return;
  }

  await delay(750);
  await processBookmark({ bookmarkId: id, requestedBy: "automation" });
});

runtimeBrowser.bookmarks.onRemoved.addListener(async () => {
  await bumpDashboardRevision();
});

runtimeBrowser.bookmarks.onChanged.addListener(async () => {
  await bumpDashboardRevision();
});

runtimeBrowser.bookmarks.onMoved.addListener(async () => {
  await bumpDashboardRevision();
});

runtimeBrowser.runtime.onMessage.addListener(async (message: { type: keyof RuntimeMessageMap; payload?: unknown }) => {
  switch (message.type) {
    case "dashboard:get":
      return getDashboardState();
    case "settings:update":
      await saveSettings((message.payload as RuntimeMessageMap["settings:update"]).settings);
      await pushEvent({ scope: "settings", status: "info", message: "Settings updated." });
      await bumpDashboardRevision();
      return getDashboardState();
    case "bookmark:run":
      return processBookmark({
        bookmarkId: (message.payload as RuntimeMessageMap["bookmark:run"]).bookmarkId,
        requestedBy: "manual",
      });
    case "bookmark:delete":
      return deleteBookmark((message.payload as RuntimeMessageMap["bookmark:delete"]).bookmarkId);
    case "queue:accept":
      return acceptQueueItem((message.payload as RuntimeMessageMap["queue:accept"]).queueItemId);
    case "queue:dismiss":
      {
        const item = await getQueueItem((message.payload as RuntimeMessageMap["queue:dismiss"]).queueItemId);
        await removeQueueItem((message.payload as RuntimeMessageMap["queue:dismiss"]).queueItemId);
        if (item) {
          await pushEvent({
            scope: "review",
            status: "skipped",
            message: `Dismissed review result for ${item.bookmarkTitle}.`,
            bookmarkTitle: item.bookmarkTitle,
            bookmarkUrl: item.bookmarkUrl,
            classification: item.snapshot.decision.classification,
            action: item.snapshot.decision.action,
            confidence: item.snapshot.decision.confidence,
            targetFolderPath: item.snapshot.decision.targetFolderPath,
            detail: item.snapshot.decision.reason,
          });
        }
        await bumpDashboardRevision();
      }
      return getDashboardState();
    case "queue:rerun": {
      const item = await getQueueItem((message.payload as RuntimeMessageMap["queue:rerun"]).queueItemId);
      if (!item) {
        throw new Error("Queue item not found");
      }
      await updateQueueStatus(item.id, "pending");
      return processBookmark({ bookmarkId: item.bookmarkId, requestedBy: "review" });
    }
    case "popup:current-tab": {
      const [tab] = await runtimeBrowser.tabs.query({ active: true, currentWindow: true });
      if (!tab?.url) {
        return { bookmark: undefined, tab };
      }
      const structure = await getStructureSnapshot();
      const bookmark = structure.bookmarks.find((entry) => entry.url === tab.url);
      return { bookmark, tab };
    }
    case "options:open":
      await runtimeBrowser.runtime.openOptionsPage();
      return { ok: true };
    default:
      return undefined;
  }
});

runtimeBrowser.runtime.onStartup.addListener(async () => {
  await pushEvent({ scope: "system", status: "info", message: "Background ready." });
});
