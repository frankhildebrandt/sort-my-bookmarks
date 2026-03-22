import { loadReviewQueue, saveReviewQueue } from "./storage";
import type { QueueAnalysisSnapshot, ReviewQueueItem } from "./types";

function queueId(): string {
  return `queue-${crypto.randomUUID()}`;
}

export async function enqueueReview(input: {
  bookmarkId: string;
  bookmarkTitle: string;
  bookmarkUrl: string;
  reason: string;
  snapshot: QueueAnalysisSnapshot;
}): Promise<ReviewQueueItem> {
  const queue = await loadReviewQueue();
  const item: ReviewQueueItem = {
    id: queueId(),
    bookmarkId: input.bookmarkId,
    bookmarkTitle: input.bookmarkTitle,
    bookmarkUrl: input.bookmarkUrl,
    requestedAt: new Date().toISOString(),
    status: "pending",
    reason: input.reason,
    snapshot: input.snapshot,
  };
  await saveReviewQueue([item, ...queue]);
  return item;
}

export async function updateQueueStatus(queueItemId: string, status: ReviewQueueItem["status"]): Promise<ReviewQueueItem | undefined> {
  const queue = await loadReviewQueue();
  let updated: ReviewQueueItem | undefined;
  const next = queue.map((item) => {
    if (item.id !== queueItemId) {
      return item;
    }

    updated = { ...item, status };
    return updated;
  });
  await saveReviewQueue(next);
  return updated;
}

export async function removeQueueItem(queueItemId: string): Promise<ReviewQueueItem | undefined> {
  const queue = await loadReviewQueue();
  const removed = queue.find((item) => item.id === queueItemId);
  if (!removed) {
    return undefined;
  }

  await saveReviewQueue(queue.filter((item) => item.id !== queueItemId));
  return removed;
}

export async function getQueueItem(queueItemId: string): Promise<ReviewQueueItem | undefined> {
  const queue = await loadReviewQueue();
  return queue.find((item) => item.id === queueItemId);
}
