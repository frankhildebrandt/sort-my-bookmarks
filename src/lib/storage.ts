import { runtimeBrowser } from "./browser";
import { DEFAULT_SETTINGS } from "./default-settings";
import type { BookmarkSorterSettings, EventLogEntry, ReviewQueueItem } from "./types";

const SETTINGS_KEY = "bookmark-sorter-settings";
const REVIEW_QUEUE_KEY = "bookmark-sorter-review-queue";
const EVENT_LOG_KEY = "bookmark-sorter-event-log";
const DASHBOARD_REVISION_KEY = "bookmark-sorter-dashboard-revision";

export async function loadSettings(): Promise<BookmarkSorterSettings> {
  const result = await runtimeBrowser.storage.local.get(SETTINGS_KEY);
  return { ...DEFAULT_SETTINGS, ...(result[SETTINGS_KEY] ?? {}) };
}

export async function saveSettings(settings: BookmarkSorterSettings): Promise<void> {
  await runtimeBrowser.storage.local.set({ [SETTINGS_KEY]: settings });
}

export async function loadReviewQueue(): Promise<ReviewQueueItem[]> {
  const result = await runtimeBrowser.storage.local.get(REVIEW_QUEUE_KEY);
  return result[REVIEW_QUEUE_KEY] ?? [];
}

export async function saveReviewQueue(items: ReviewQueueItem[]): Promise<void> {
  await runtimeBrowser.storage.local.set({ [REVIEW_QUEUE_KEY]: items });
}

export async function pushEvent(entry: Omit<EventLogEntry, "id" | "createdAt">): Promise<void> {
  const result = await runtimeBrowser.storage.local.get(EVENT_LOG_KEY);
  const events: EventLogEntry[] = result[EVENT_LOG_KEY] ?? [];
  const next = [
    {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      ...entry,
    },
    ...events,
  ].slice(0, 100);
  await runtimeBrowser.storage.local.set({ [EVENT_LOG_KEY]: next });
}

export async function loadEventLog(): Promise<EventLogEntry[]> {
  const result = await runtimeBrowser.storage.local.get(EVENT_LOG_KEY);
  return result[EVENT_LOG_KEY] ?? [];
}

export async function bumpDashboardRevision(): Promise<void> {
  await runtimeBrowser.storage.local.set({ [DASHBOARD_REVISION_KEY]: Date.now() });
}
