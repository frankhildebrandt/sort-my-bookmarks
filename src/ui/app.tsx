import { useEffect, useMemo, useState, type ReactNode } from "react";
import { matchesBookmarkRootFilter, type BookmarkRootFilter } from "../lib/bookmark-roots";
import { PROVIDERS } from "../lib/default-settings";
import { runtimeBrowser } from "../lib/browser";
import type { BookmarkSorterSettings, DashboardState, ExcludedFolderRule, ProviderKind, ReviewQueueItem } from "../lib/types";
import "./styles.css";

async function requestState(): Promise<DashboardState> {
  return runtimeBrowser.runtime.sendMessage({ type: "dashboard:get" });
}

function Toggle({ active, onToggle }: { active: boolean; onToggle: () => void }) {
  return <div className={`toggle ${active ? "active" : ""}`} onClick={onToggle} role="button" tabIndex={0} />;
}

function Modal({
  title,
  open,
  onClose,
  children,
}: {
  title: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  if (!open) {
    return null;
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel panel" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header row between">
          <h2>{title}</h2>
          <button className="button ghost" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

function SettingsPanel({
  settings,
  onChange,
  onSave,
  onOpenModal,
}: {
  settings: BookmarkSorterSettings;
  onChange: (next: BookmarkSorterSettings) => void;
  onSave: () => Promise<void>;
  onOpenModal: (modal: "provider" | "behavior" | "prompt" | "excluded") => void;
}) {
  return (
    <div className="panel sidebar">
      <div className="hero">
        <div className="hero-badge">
          <img src="icons/icon-48.svg" alt="Robot icon" width={36} height={36} />
        </div>
        <div>
          <h1>Sort My Bookmarks</h1>
        </div>
      </div>

      <div className="section">
        <h3>Automation</h3>
        <div className="row between">
          <span>Automatic sorting</span>
          <Toggle
            active={settings.automationEnabled}
            onToggle={() => onChange({ ...settings, automationEnabled: !settings.automationEnabled })}
          />
        </div>
      </div>

      <div className="section stack">
        <h3>Configuration</h3>
        <button className="button ghost sidebar-button" onClick={() => onOpenModal("provider")}>
          Edit Provider
        </button>
        <button className="button ghost sidebar-button" onClick={() => onOpenModal("behavior")}>
          Edit Behavior
        </button>
        <button className="button ghost sidebar-button" onClick={() => onOpenModal("prompt")}>
          Edit Prompt Template
        </button>
        <button className="button ghost sidebar-button" onClick={() => onOpenModal("excluded")}>
          Edit Excluded Folders
        </button>
      </div>

      <button className="button primary" onClick={() => void onSave()}>
        Save settings
      </button>
    </div>
  );
}

function ProviderEditor({
  settings,
  onChange,
}: {
  settings: BookmarkSorterSettings;
  onChange: (next: BookmarkSorterSettings) => void;
}) {
  const activeProvider = settings.providers[settings.activeProvider];

  return (
    <div className="stack">
      <select
        className="select"
        value={settings.activeProvider}
        onChange={(event) => onChange({ ...settings, activeProvider: event.target.value as ProviderKind })}
      >
        {PROVIDERS.map((provider) => (
          <option key={provider.id} value={provider.id}>
            {provider.label}
          </option>
        ))}
      </select>
      <input
        className="input"
        placeholder="Model"
        value={activeProvider.model ?? ""}
        onChange={(event) =>
          onChange({
            ...settings,
            providers: {
              ...settings.providers,
              [settings.activeProvider]: { ...activeProvider, model: event.target.value },
            },
          })
        }
      />
      <input
        className="input"
        placeholder="Base URL / endpoint"
        value={activeProvider.baseUrl ?? activeProvider.endpoint ?? ""}
        onChange={(event) =>
          onChange({
            ...settings,
            providers: {
              ...settings.providers,
              [settings.activeProvider]: {
                ...activeProvider,
                baseUrl: event.target.value,
                endpoint: event.target.value,
              },
            },
          })
        }
      />
      <input
        className="input"
        placeholder="API key"
        type="password"
        value={activeProvider.apiKey ?? ""}
        onChange={(event) =>
          onChange({
            ...settings,
            providers: {
              ...settings.providers,
              [settings.activeProvider]: { ...activeProvider, apiKey: event.target.value },
            },
          })
        }
      />
    </div>
  );
}

function BehaviorEditor({
  settings,
  onChange,
}: {
  settings: BookmarkSorterSettings;
  onChange: (next: BookmarkSorterSettings) => void;
}) {
  return (
    <div className="stack">
      <label className="tiny muted">Default action</label>
      <select
        className="select"
        value={settings.defaultActionMode}
        onChange={(event) => onChange({ ...settings, defaultActionMode: event.target.value as BookmarkSorterSettings["defaultActionMode"] })}
      >
        <option value="auto_move">Auto move</option>
        <option value="review">Review queue only</option>
      </select>

      <label className="tiny muted">Analysis depth</label>
      <select
        className="select"
        value={settings.analysisDepth}
        onChange={(event) => onChange({ ...settings, analysisDepth: event.target.value as BookmarkSorterSettings["analysisDepth"] })}
      >
        <option value="metadata_only">Metadata only</option>
        <option value="metadata_excerpt">Metadata + excerpt</option>
        <option value="full_content">Full content</option>
      </select>

      <label className="tiny muted">Folder creation</label>
      <select
        className="select"
        value={settings.folderCreationMode}
        onChange={(event) => onChange({ ...settings, folderCreationMode: event.target.value as BookmarkSorterSettings["folderCreationMode"] })}
      >
        <option value="auto_create">Create folders automatically</option>
        <option value="suggest_only">Suggest folders in review</option>
        <option value="existing_only">Use existing folders only</option>
      </select>

      <label className="tiny muted">Subfolder depth</label>
      <select
        className="select"
        value={settings.subfolderDepthMode}
        onChange={(event) => onChange({ ...settings, subfolderDepthMode: event.target.value as BookmarkSorterSettings["subfolderDepthMode"] })}
      >
        <option value="one_level">1 level</option>
        <option value="two_levels">2 levels</option>
        <option value="three_levels">3 levels</option>
        <option value="unlimited">Unlimited</option>
      </select>

      <div className="row between">
        <span>Allow rich content for external providers</span>
        <Toggle
          active={settings.externalContentOptIn}
          onToggle={() => onChange({ ...settings, externalContentOptIn: !settings.externalContentOptIn })}
        />
      </div>
    </div>
  );
}

function ExcludedFoldersEditor({
  rules,
  onChange,
}: {
  rules: ExcludedFolderRule[];
  onChange: (next: ExcludedFolderRule[]) => void;
}) {
  const [draft, setDraft] = useState("");

  return (
    <div className="stack">
      <div className="section row between">
        <div><h2>Excluded folders</h2></div>
      </div>
      <div className="stack">
        <div className="row">
          <input className="input" placeholder="Folder path, e.g. Bookmarks Bar / Archive" value={draft} onChange={(event) => setDraft(event.target.value)} />
          <button
            className="button secondary"
            onClick={() => {
              if (!draft.trim()) return;
              onChange([...rules, { path: draft.trim() }]);
              setDraft("");
            }}
          >
            Add
          </button>
        </div>
        <div className="card-list modal-scroll">
          {rules.length === 0 ? <p className="muted tiny">No exclusions configured.</p> : null}
          {rules.map((rule, index) => (
            <div className="card row between" key={`${rule.path ?? rule.id ?? index}`}>
              <div><h4>{rule.path ?? rule.id}</h4></div>
              <button className="button ghost" onClick={() => onChange(rules.filter((_, itemIndex) => itemIndex !== index))}>
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PromptEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="stack">
      <div className="section">
        <h2>Prompt template</h2>
      </div>
      <textarea className="textarea" value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}

function BookmarkTable({
  state,
  onRun,
  onDelete,
}: {
  state: DashboardState;
  onRun: (bookmarkId: string) => Promise<void>;
  onDelete: (bookmarkId: string) => Promise<void>;
}) {
  const [filter, setFilter] = useState("");
  const [rootFilter, setRootFilter] = useState<BookmarkRootFilter>("all");
  const bookmarks = useMemo(
    () =>
      state.structure.bookmarks.filter((bookmark) =>
        matchesBookmarkRootFilter(bookmark.parentPath, rootFilter) &&
        `${bookmark.title} ${bookmark.url} ${bookmark.parentPath}`.toLowerCase().includes(filter.toLowerCase()),
      ),
    [filter, rootFilter, state.structure.bookmarks],
  );

  return (
    <div className="panel content panel-flex bookmark-tree">
      <div className="section row between">
        <div><h2>Bookmarks</h2></div>
        <span className="pill">{bookmarks.length} items</span>
      </div>
      <div className="row wrap">
        <button className={`button ${rootFilter === "all" ? "primary" : "ghost"}`} onClick={() => setRootFilter("all")}>
          Alle
        </button>
        <button className={`button ${rootFilter === "bookmarks_bar" ? "primary" : "ghost"}`} onClick={() => setRootFilter("bookmarks_bar")}>
          Lesezeichenleiste
        </button>
        <button className={`button ${rootFilter === "other_bookmarks" ? "primary" : "ghost"}`} onClick={() => setRootFilter("other_bookmarks")}>
          Andere Lesezeichen
        </button>
      </div>
      <input className="input" placeholder="Filter by title, URL or folder" value={filter} onChange={(event) => setFilter(event.target.value)} />
      <div className="panel-scroll table-scroll">
      <table className="table">
        <thead>
          <tr>
            <th>Bookmark</th>
            <th>Folder</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {bookmarks.slice(0, 250).map((bookmark) => (
            <tr key={bookmark.id}>
              <td>
                <strong>{bookmark.title}</strong>
                <div className="muted tiny">{bookmark.url}</div>
              </td>
              <td>{bookmark.parentPath || "Root"}</td>
              <td>
                <div className="row action-row">
                  <button className="button ghost" onClick={() => void onRun(bookmark.id)}>
                    Recheck
                  </button>
                  <button
                    className="button danger"
                    type="button"
                    onClick={() => {
                      if (!globalThis.confirm(`Delete bookmark "${bookmark.title}"?`)) {
                        return;
                      }
                      void onDelete(bookmark.id);
                    }}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}

function ReviewQueue({
  items,
  onAccept,
  onDismiss,
  onRerun,
}: {
  items: ReviewQueueItem[];
  onAccept: (queueItemId: string) => Promise<void>;
  onDismiss: (queueItemId: string) => Promise<void>;
  onRerun: (queueItemId: string) => Promise<void>;
}) {
  const pendingItems = items.filter((item) => item.status === "pending");
  return (
    <div className="panel content panel-flex">
      <div className="section row between">
        <div><h2>Review queue</h2></div>
        <span className="pill">{pendingItems.length} pending</span>
      </div>
      <div className="card-list panel-scroll">
        {items.length === 0 ? <p className="muted tiny">No queued items.</p> : null}
        {items.map((item) => (
          <div className="card" key={item.id}>
            <div className="row between wrap">
              <div>
                <h4>{item.bookmarkTitle}</h4>
              </div>
              <span className="pill">{item.status}</span>
            </div>
            <p className="tiny muted">
              Suggested target: {item.snapshot.decision.targetFolderPath?.join(" / ") || "none"} | confidence {Math.round(item.snapshot.decision.confidence * 100)}%
            </p>
            <p>{item.reason}</p>
            <div className="row wrap">
              <button
                className="button primary"
                type="button"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  void onAccept(item.id);
                }}
              >
                Accept
              </button>
              <button
                className="button secondary"
                type="button"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  void onRerun(item.id);
                }}
              >
                Re-run
              </button>
              <button
                className="button ghost"
                type="button"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  void onDismiss(item.id);
                }}
              >
                Dismiss
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EventLog({ recentEvents }: { recentEvents: DashboardState["recentEvents"] }) {
  const [page, setPage] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState<DashboardState["recentEvents"][number] | null>(null);
  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(recentEvents.length / pageSize));
  const currentPage = Math.min(page, totalPages - 1);
  const pageEntries = recentEvents.slice(currentPage * pageSize, currentPage * pageSize + pageSize);

  return (
    <div className="panel content panel-flex">
      <div className="section row between">
        <h2>Recent events</h2>
        <span className="pill">{recentEvents.length} total</span>
      </div>
      <div className="card-list panel-scroll">
        {recentEvents.length === 0 ? <p className="muted tiny">No events recorded yet.</p> : null}
        {pageEntries.map((entry) => (
          <div className="card" key={entry.id}>
            <div className="row between wrap">
              <h4>{entry.message}</h4>
              <span className="pill">{entry.status}</span>
            </div>
            <div className="tiny muted">
              {new Date(entry.createdAt).toLocaleString()} | {entry.scope}
              {entry.provider ? ` | ${entry.provider}` : ""}
              {entry.classification ? ` | ${entry.classification}` : ""}
              {typeof entry.confidence === "number" ? ` | ${Math.round(entry.confidence * 100)}%` : ""}
            </div>
            {entry.bookmarkTitle ? <div className="tiny">{entry.bookmarkTitle}</div> : null}
            {entry.targetFolderPath?.length ? <div className="tiny">Target: {entry.targetFolderPath.join(" / ")}</div> : null}
            {entry.detail ? <div className="tiny muted">{entry.detail}</div> : null}
            {(entry.aiRequest || entry.aiResponse) ? (
              <div className="row">
                <button className="button ghost" type="button" onClick={() => setSelectedEvent(entry)}>
                  Open AI Details
                </button>
              </div>
            ) : null}
          </div>
        ))}
      </div>
      <div className="row between">
        <button className="button ghost" disabled={currentPage === 0} onClick={() => setPage((value) => Math.max(0, value - 1))}>
          Prev
        </button>
        <span className="tiny muted">
          Page {currentPage + 1} / {totalPages}
        </span>
        <button className="button ghost" disabled={currentPage >= totalPages - 1} onClick={() => setPage((value) => Math.min(totalPages - 1, value + 1))}>
          Next
        </button>
      </div>
      <Modal title="AI Event Details" open={Boolean(selectedEvent)} onClose={() => setSelectedEvent(null)}>
        <div className="stack">
          <div className="event-detail-block">
            <h3>Sent To Provider</h3>
            <pre className="code-scroll">{selectedEvent?.aiRequest ?? "No request captured."}</pre>
          </div>
          <div className="event-detail-block">
            <h3>Returned By Provider</h3>
            <pre className="code-scroll">{selectedEvent?.aiResponse ?? "No response captured."}</pre>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export function DashboardApp() {
  const [state, setState] = useState<DashboardState | null>(null);
  const [settingsDraft, setSettingsDraft] = useState<BookmarkSorterSettings | null>(null);
  const [openModal, setOpenModal] = useState<"provider" | "behavior" | "prompt" | "excluded" | null>(null);

  const refresh = async () => {
    const next = await requestState();
    setState(next);
    setSettingsDraft(next.settings);
  };

  useEffect(() => {
    void refresh();

    const handleStorageChange = (changes: Record<string, unknown>, areaName: string) => {
      if (areaName !== "local" || Object.keys(changes).length === 0) {
        return;
      }

      void refresh();
    };

    runtimeBrowser.storage.onChanged.addListener(handleStorageChange as Parameters<typeof runtimeBrowser.storage.onChanged.addListener>[0]);

    return () => {
      runtimeBrowser.storage.onChanged.removeListener(handleStorageChange as Parameters<typeof runtimeBrowser.storage.onChanged.addListener>[0]);
    };
  }, []);

  if (!state || !settingsDraft) {
    return <div className="app-shell">Loading…</div>;
  }

  return (
    <div className="app-shell">
      <div className="dashboard-grid">
        <SettingsPanel
          settings={settingsDraft}
          onChange={setSettingsDraft}
          onOpenModal={setOpenModal}
          onSave={async () => {
            const next = (await runtimeBrowser.runtime.sendMessage({
              type: "settings:update",
              payload: { settings: settingsDraft },
            })) as DashboardState;
            setState(next);
            setSettingsDraft(next.settings);
          }}
        />
        <div className="content-column">
          <div className="content-grid">
          <BookmarkTable
            state={state}
            onRun={async (bookmarkId) => {
              await runtimeBrowser.runtime.sendMessage({ type: "bookmark:run", payload: { bookmarkId } });
              await refresh();
            }}
            onDelete={async (bookmarkId) => {
              await runtimeBrowser.runtime.sendMessage({ type: "bookmark:delete", payload: { bookmarkId } });
              await refresh();
            }}
          />
          <div className="split">
            <ReviewQueue
              items={state.reviewQueue}
              onAccept={async (queueItemId) => {
                await runtimeBrowser.runtime.sendMessage({ type: "queue:accept", payload: { queueItemId } });
                await refresh();
              }}
              onDismiss={async (queueItemId) => {
                await runtimeBrowser.runtime.sendMessage({ type: "queue:dismiss", payload: { queueItemId } });
                await refresh();
              }}
              onRerun={async (queueItemId) => {
                await runtimeBrowser.runtime.sendMessage({ type: "queue:rerun", payload: { queueItemId } });
                await refresh();
              }}
            />
            <EventLog recentEvents={state.recentEvents} />
          </div>
          </div>
        </div>
      </div>
      <Modal title="Provider" open={openModal === "provider"} onClose={() => setOpenModal(null)}>
        <ProviderEditor settings={settingsDraft} onChange={setSettingsDraft} />
      </Modal>
      <Modal title="Behavior" open={openModal === "behavior"} onClose={() => setOpenModal(null)}>
        <BehaviorEditor settings={settingsDraft} onChange={setSettingsDraft} />
      </Modal>
      <Modal title="Prompt template" open={openModal === "prompt"} onClose={() => setOpenModal(null)}>
        <PromptEditor value={settingsDraft.promptTemplate} onChange={(promptTemplate) => setSettingsDraft({ ...settingsDraft, promptTemplate })} />
      </Modal>
      <Modal title="Excluded folders" open={openModal === "excluded"} onClose={() => setOpenModal(null)}>
        <ExcludedFoldersEditor
          rules={settingsDraft.excludedFolders}
          onChange={(excludedFolders) => setSettingsDraft({ ...settingsDraft, excludedFolders })}
        />
      </Modal>
    </div>
  );
}
