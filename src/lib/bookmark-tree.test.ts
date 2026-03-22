import { describe, expect, it } from "vitest";
import { appendFolderPath, folderDepth, normalizeBookmarkTitle, normalizeFolderTitle } from "./bookmark-tree";
import { classifyBookmarkRoot, matchesBookmarkRootFilter } from "./bookmark-roots";

describe("bookmark tree helpers", () => {
  it("ignores empty root titles instead of turning them into Untitled", () => {
    expect(normalizeFolderTitle("")).toBe("");
    expect(appendFolderPath([], "")).toEqual([]);
    expect(folderDepth(["Lesezeichenleiste"])).toBe(0);
  });

  it("keeps bookmark title fallback behavior", () => {
    expect(normalizeBookmarkTitle("", "https://example.com")).toBe("https://example.com");
  });

  it("classifies bookmark roots for filtering", () => {
    expect(classifyBookmarkRoot("Lesezeichenleiste / Dev")).toBe("bookmarks_bar");
    expect(classifyBookmarkRoot("Andere Lesezeichen / Lesen")).toBe("other_bookmarks");
    expect(matchesBookmarkRootFilter("Lesezeichenleiste / Dev", "bookmarks_bar")).toBe(true);
    expect(matchesBookmarkRootFilter("Andere Lesezeichen / Lesen", "bookmarks_bar")).toBe(false);
  });
});
