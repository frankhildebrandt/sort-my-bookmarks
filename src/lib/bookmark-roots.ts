export type BookmarkRootFilter = "all" | "bookmarks_bar" | "other_bookmarks";

function normalizeSegment(value: string): string {
  return value.trim().toLowerCase();
}

export function classifyBookmarkRoot(path: string): Exclude<BookmarkRootFilter, "all"> | undefined {
  const firstSegment = normalizeSegment(path.split(" / ")[0] ?? "");
  if (!firstSegment) {
    return undefined;
  }

  if (
    /bookmarks bar|bookmark bar|lesezeichenleiste|toolbar|favoritenleiste/.test(firstSegment)
  ) {
    return "bookmarks_bar";
  }

  if (
    /other bookmarks|andere lesezeichen|bookmarks menu|weitere lesezeichen|menu/.test(firstSegment)
  ) {
    return "other_bookmarks";
  }

  return undefined;
}

export function matchesBookmarkRootFilter(path: string, filter: BookmarkRootFilter): boolean {
  if (filter === "all") {
    return true;
  }

  return classifyBookmarkRoot(path) === filter;
}
