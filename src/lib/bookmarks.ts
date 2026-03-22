import { runtimeBrowser } from "./browser";
import { appendFolderPath, folderDepth, normalizeBookmarkTitle, normalizeFolderTitle } from "./bookmark-tree";
import { findFolderNodeByPath, normalizeTargetFolderPath, type BookmarkFolderNode } from "./bookmark-resolver";
import type {
  BookmarkFolderSummary,
  BookmarkSummary,
  FolderCreationMode,
  StructureSnapshot,
  SubfolderDepthMode,
} from "./types";

type BookmarkTreeNode = BookmarkFolderNode;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => globalThis.setTimeout(resolve, ms));
}

function nodePath(parts: string[]): string {
  return parts.filter(Boolean).join(" / ");
}

export async function getStructureSnapshot(): Promise<StructureSnapshot> {
  const tree = await runtimeBrowser.bookmarks.getTree();
  const folders: BookmarkFolderSummary[] = [];
  const bookmarks: BookmarkSummary[] = [];

  const visit = (node: BookmarkTreeNode, pathParts: string[]) => {
    const currentTitle = normalizeFolderTitle(node.title || "");
    const nextPathParts = node.url ? pathParts : appendFolderPath(pathParts, currentTitle);
    const path = nodePath(pathParts);

    if (!node.url && currentTitle) {
      folders.push({
        id: node.id,
        title: currentTitle,
        path: nodePath(nextPathParts),
        depth: folderDepth(nextPathParts),
        childCount: node.children?.length ?? 0,
      });
    } else if (node.url) {
      bookmarks.push({
        id: node.id,
        title: normalizeBookmarkTitle(node.title || "", node.url ?? ""),
        url: node.url,
        parentId: node.parentId,
        parentPath: path,
        index: node.index ?? 0,
      });
    }

    node.children?.forEach((child: BookmarkTreeNode) => visit(child, nextPathParts));
  };

  tree.forEach((node: BookmarkTreeNode) => visit(node, []));
  return { folders, bookmarks };
}

export async function getBookmarkSummaryById(bookmarkId: string): Promise<BookmarkSummary | undefined> {
  const [bookmark] = await runtimeBrowser.bookmarks.get(bookmarkId);
  if (!bookmark.url) {
    return undefined;
  }

  const structure = await getStructureSnapshot();
  return structure.bookmarks.find((entry) => entry.id === bookmarkId);
}

export async function resolveOrCreateFolder(
  targetFolderPath: string[],
  creationMode: FolderCreationMode,
  depthMode: SubfolderDepthMode,
  preferredRootTitle?: string,
): Promise<string | undefined> {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    if (!targetFolderPath.length) {
      return undefined;
    }

    const tree = await runtimeBrowser.bookmarks.getTree();
    const normalizedPath = normalizeTargetFolderPath(targetFolderPath, depthMode, preferredRootTitle, tree);
    if (!normalizedPath.length) {
      return undefined;
    }

    const existingNode = findFolderNodeByPath(tree, normalizedPath);
    if (existingNode) {
      return existingNode.id;
    }

    if (creationMode !== "auto_create") {
      return undefined;
    }

    const rootTitle = normalizedPath[0];
    let currentNode: BookmarkTreeNode | undefined = findFolderNodeByPath(tree, [rootTitle]);
    if (!currentNode) {
      if (attempt < 4) {
        await delay(250);
        continue;
      }
      return undefined;
    }

    for (const title of normalizedPath.slice(1)) {
      const children: BookmarkTreeNode[] = currentNode.children ?? [];
      const match: BookmarkTreeNode | undefined = children.find(
        (child: BookmarkTreeNode) => !child.url && normalizeFolderTitle(child.title || "") === title,
      );
      if (match) {
        currentNode = match;
        continue;
      }

      currentNode = (await runtimeBrowser.bookmarks.create({
        parentId: currentNode.id,
        title,
      })) as BookmarkTreeNode;
    }

    if (currentNode) {
      return currentNode.id;
    }

    if (attempt < 4) {
      await delay(250);
    }
  }

  return undefined;
}
