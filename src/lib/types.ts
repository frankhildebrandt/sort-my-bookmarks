export type BrowserTarget = "chrome" | "firefox";

export type ProviderKind =
  | "openai"
  | "anthropic"
  | "openrouter"
  | "azure"
  | "ollama"
  | "lmstudio";

export type ActionMode = "auto_move" | "review";
export type AnalysisDepth = "metadata_only" | "metadata_excerpt" | "full_content";
export type FolderCreationMode = "auto_create" | "suggest_only" | "existing_only";
export type SubfolderDepthMode = "one_level" | "two_levels" | "three_levels" | "unlimited";

export interface ProviderConfig {
  apiKey?: string;
  baseUrl?: string;
  endpoint?: string;
  model?: string;
  deployment?: string;
  apiVersion?: string;
  headers?: Record<string, string>;
}

export interface ExcludedFolderRule {
  id?: string;
  path?: string;
}

export interface BookmarkSorterSettings {
  automationEnabled: boolean;
  defaultActionMode: ActionMode;
  analysisDepth: AnalysisDepth;
  externalContentOptIn: boolean;
  folderCreationMode: FolderCreationMode;
  subfolderDepthMode: SubfolderDepthMode;
  excludedFolders: ExcludedFolderRule[];
  activeProvider: ProviderKind;
  promptTemplate: string;
  providers: Record<ProviderKind, ProviderConfig>;
}

export interface PageSnapshot {
  url: string;
  title: string;
  description: string;
  excerpt: string;
  fullText?: string;
  source: "tab" | "fetch" | "bookmark";
}

export interface BookmarkFolderSummary {
  id: string;
  title: string;
  path: string;
  depth: number;
  childCount: number;
}

export interface BookmarkSummary {
  id: string;
  title: string;
  url: string;
  parentId?: string;
  parentPath: string;
  index: number;
}

export interface StructureSnapshot {
  folders: BookmarkFolderSummary[];
  bookmarks: BookmarkSummary[];
}

export interface AgentDecision {
  classification: string;
  action: "move" | "create_and_move" | "review";
  targetFolderPath?: string[];
  reason: string;
  confidence: number;
}

export interface QueueAnalysisSnapshot {
  page: PageSnapshot;
  structure: StructureSnapshot;
  decision: AgentDecision;
}

export interface ReviewQueueItem {
  id: string;
  bookmarkId: string;
  bookmarkTitle: string;
  bookmarkUrl: string;
  requestedAt: string;
  status: "pending" | "accepted" | "dismissed" | "error";
  reason: string;
  snapshot: QueueAnalysisSnapshot;
}

export interface ProviderDescriptor {
  id: ProviderKind;
  label: string;
  local: boolean;
  defaultModel: string;
  defaultBaseUrl?: string;
}

export interface EventLogEntry {
  id: string;
  createdAt: string;
  scope: "system" | "settings" | "automation" | "manual" | "review";
  status: "info" | "success" | "queued" | "skipped" | "error";
  message: string;
  bookmarkTitle?: string;
  bookmarkUrl?: string;
  provider?: ProviderKind;
  classification?: string;
  action?: AgentDecision["action"];
  confidence?: number;
  targetFolderPath?: string[];
  detail?: string;
  aiRequest?: string;
  aiResponse?: string;
}

export interface DashboardState {
  settings: BookmarkSorterSettings;
  reviewQueue: ReviewQueueItem[];
  structure: StructureSnapshot;
  recentEvents: EventLogEntry[];
}

export interface ProcessBookmarkOptions {
  bookmarkId: string;
  requestedBy: "automation" | "manual" | "review";
}

export interface ProcessBookmarkResult {
  outcome: "moved" | "queued" | "skipped" | "failed";
  message: string;
  queueItemId?: string;
}

export interface AgentRequest {
  bookmark: BookmarkSummary;
  page: PageSnapshot;
  structure: StructureSnapshot;
  settings: BookmarkSorterSettings;
}

export interface AgentProvider {
  classify(request: AgentRequest): Promise<AgentDecision>;
}

export interface RuntimeMessageMap {
  "dashboard:get": undefined;
  "settings:update": { settings: BookmarkSorterSettings };
  "bookmark:run": { bookmarkId: string };
  "bookmark:delete": { bookmarkId: string };
  "queue:accept": { queueItemId: string };
  "queue:dismiss": { queueItemId: string };
  "queue:rerun": { queueItemId: string };
  "popup:current-tab": undefined;
  "options:open": undefined;
  "content:extract": { url: string; includeFullText: boolean };
}
