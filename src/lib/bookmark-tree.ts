export function normalizeFolderTitle(title: string): string {
  return title.trim();
}

export function normalizeBookmarkTitle(title: string, fallback: string): string {
  return title.trim() || fallback;
}

export function appendFolderPath(pathParts: string[], folderTitle: string): string[] {
  const normalizedTitle = normalizeFolderTitle(folderTitle);
  return normalizedTitle ? [...pathParts, normalizedTitle] : pathParts;
}

export function folderDepth(pathParts: string[]): number {
  return Math.max(0, pathParts.length - 1);
}
