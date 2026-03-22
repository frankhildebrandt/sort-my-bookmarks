import { describe, expect, it } from "vitest";
import { filterCandidateFolders, folderMatchesRule, maxFolderDepth } from "./bookmark-utils";
import { findFolderNodeByPath, normalizeTargetFolderPath } from "./bookmark-resolver";

describe("bookmark helpers", () => {
  it("matches excluded folders by id or path", () => {
    expect(folderMatchesRule("Bookmarks Bar / Archive", "42", [{ path: "Bookmarks Bar / Archive" }])).toBe(true);
    expect(folderMatchesRule("Bookmarks Bar / Archive", "42", [{ id: "42" }])).toBe(true);
    expect(folderMatchesRule("Bookmarks Bar / Archive", "42", [{ path: "Bookmarks Bar / Dev" }])).toBe(false);
  });

  it("filters folders by depth and exclusion rules", () => {
    const result = filterCandidateFolders(
      {
        folders: [
          { id: "1", title: "Bookmarks Bar", path: "Bookmarks Bar", depth: 0, childCount: 3 },
          { id: "2", title: "Dev", path: "Bookmarks Bar / Dev", depth: 1, childCount: 2 },
          { id: "3", title: "Deep", path: "Bookmarks Bar / Dev / APIs", depth: 2, childCount: 1 },
        ],
        bookmarks: [],
      },
      [{ path: "Bookmarks Bar / Dev" }],
      "two_levels",
    );

    expect(result).toEqual([{ id: "1", title: "Bookmarks Bar", path: "Bookmarks Bar", depth: 0, childCount: 3 }]);
  });

  it("resolves folder paths through empty browser root nodes", () => {
    const folder = findFolderNodeByPath(
      [
        {
          id: "root",
          title: "",
          children: [
            {
              id: "toolbar",
              title: "Lesezeichenleiste",
              children: [{ id: "dev", title: "Dev", children: [] }],
            },
          ],
        },
      ],
      ["Lesezeichenleiste", "Dev"],
    );

    expect(folder?.id).toBe("dev");
  });

  it("prepends the preferred root for relative target paths", () => {
    const normalized = normalizeTargetFolderPath(
      ["Dev", "AI"],
      "three_levels",
      "Lesezeichenleiste",
      [
        {
          id: "root",
          title: "",
          children: [{ id: "toolbar", title: "Lesezeichenleiste", children: [] }],
        },
      ],
    );

    expect(normalized).toEqual(["Lesezeichenleiste", "Dev", "AI"]);
  });

  it("supports one, two and three visible folder levels", () => {
    expect(maxFolderDepth("one_level")).toBe(0);
    expect(maxFolderDepth("two_levels")).toBe(1);
    expect(maxFolderDepth("three_levels")).toBe(2);
  });
});
