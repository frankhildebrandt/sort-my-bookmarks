import { normalizeFolderTitle } from "./bookmark-tree";
import { maxFolderDepth } from "./bookmark-utils";
import type { SubfolderDepthMode } from "./types";

export type BookmarkFolderNode = {
  id: string;
  title?: string;
  url?: string;
  parentId?: string;
  index?: number;
  children?: BookmarkFolderNode[];
};

function folderTitle(node: BookmarkFolderNode): string {
  return normalizeFolderTitle(node.title || "");
}

export function findFolderNodeByPath(tree: BookmarkFolderNode[], targetFolderPath: string[]): BookmarkFolderNode | undefined {
  const normalizedPath = targetFolderPath.map((segment) => normalizeFolderTitle(segment)).filter(Boolean);
  if (!normalizedPath.length) {
    return undefined;
  }

  const visit = (nodes: BookmarkFolderNode[], depth: number): BookmarkFolderNode | undefined => {
    for (const node of nodes) {
      if (node.url) {
        continue;
      }

      const title = folderTitle(node);
      if (!title) {
        const nested = visit(node.children ?? [], depth);
        if (nested) {
          return nested;
        }
        continue;
      }

      if (title !== normalizedPath[depth]) {
        continue;
      }

      if (depth === normalizedPath.length - 1) {
        return node;
      }

      const nested = visit(node.children ?? [], depth + 1);
      if (nested) {
        return nested;
      }
    }

    return undefined;
  };

  return visit(tree, 0);
}

export function normalizeTargetFolderPath(
  targetFolderPath: string[],
  depthMode: SubfolderDepthMode,
  preferredRootTitle?: string,
  tree?: BookmarkFolderNode[],
): string[] {
  const maxSegments = Number.isFinite(maxFolderDepth(depthMode)) ? maxFolderDepth(depthMode) + 1 : targetFolderPath.length;
  const normalized = targetFolderPath.map((segment) => normalizeFolderTitle(segment)).filter(Boolean).slice(0, maxSegments);
  if (!normalized.length) {
    return normalized;
  }

  const normalizedPreferredRoot = normalizeFolderTitle(preferredRootTitle || "");
  if (!normalizedPreferredRoot || !tree) {
    return normalized;
  }

  const firstSegmentResolvable = Boolean(findFolderNodeByPath(tree, [normalized[0]]));
  if (firstSegmentResolvable || normalized[0] === normalizedPreferredRoot) {
    return normalized;
  }

  return [normalizedPreferredRoot, ...normalized].slice(0, maxSegments);
}
