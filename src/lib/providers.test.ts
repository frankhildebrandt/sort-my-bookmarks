import { describe, expect, it } from "vitest";
import { createSafeProvider } from "./providers";
import { DEFAULT_SETTINGS } from "./default-settings";

describe("provider fallback", () => {
  it("returns a heuristic review decision when no exact folder match exists", async () => {
    const provider = createSafeProvider({
      ...DEFAULT_SETTINGS,
      activeProvider: "openai",
      providers: {
        ...DEFAULT_SETTINGS.providers,
        openai: { model: "", baseUrl: "" },
      },
    });

    const decision = await provider.classify({
      bookmark: {
        id: "1",
        title: "Some interesting article",
        url: "https://example.com",
        parentId: "root",
        parentPath: "Bookmarks Bar",
        index: 0,
      },
      page: {
        url: "https://example.com",
        title: "Example article",
        description: "",
        excerpt: "",
        source: "bookmark",
      },
      structure: {
        folders: [{ id: "f1", title: "Development", path: "Bookmarks Bar / Development", depth: 2, childCount: 4 }],
        bookmarks: [],
      },
      settings: DEFAULT_SETTINGS,
    });

    expect(decision.action).toBe("review");
  });
});
