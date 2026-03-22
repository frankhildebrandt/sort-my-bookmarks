import type { BookmarkFolderSummary, ExcludedFolderRule, StructureSnapshot, SubfolderDepthMode } from "./types";

export function maxFolderDepth(depthMode: SubfolderDepthMode): number {
  switch (depthMode) {
    case "one_level":
      return 0;
    case "two_levels":
      return 1;
    case "three_levels":
      return 2;
    case "unlimited":
    default:
      return Number.POSITIVE_INFINITY;
  }
}

export function folderMatchesRule(folderPath: string, folderId: string, rules: ExcludedFolderRule[]): boolean {
  return rules.some((rule) => rule.id === folderId || (rule.path && folderPath.startsWith(rule.path)));
}

export function filterCandidateFolders(
  structure: StructureSnapshot,
  excludedFolders: ExcludedFolderRule[],
  depthMode: SubfolderDepthMode,
): BookmarkFolderSummary[] {
  const maxDepth = maxFolderDepth(depthMode);
  return structure.folders.filter((folder) => folder.depth <= maxDepth && !folderMatchesRule(folder.path, folder.id, excludedFolders));
}
