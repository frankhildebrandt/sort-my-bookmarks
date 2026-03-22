import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import { runtimeBrowser } from "../lib/browser";
import "../ui/styles.css";

function PopupApp() {
  const [status, setStatus] = useState("Looking up current tab…");
  const [bookmarkId, setBookmarkId] = useState<string | undefined>();

  useEffect(() => {
    void runtimeBrowser.runtime.sendMessage({ type: "popup:current-tab" }).then((response: { bookmark?: { id: string } }) => {
      if (response.bookmark?.id) {
        setBookmarkId(response.bookmark.id);
        setStatus("This tab is already bookmarked and can be reprocessed.");
        return;
      }

      setStatus("Current tab is not bookmarked yet.");
    });
  }, []);

  return (
    <div className="app-shell" style={{ minWidth: 360, padding: 18 }}>
      <div className="panel content">
        <div className="hero">
          <div className="hero-badge">
            <img src="icons/icon-48.svg" alt="Robot icon" width={36} height={36} />
          </div>
          <div>
            <h2>Sort My Bookmarks</h2>
            <p className="muted tiny">{status}</p>
          </div>
        </div>
        <div className="stack">
          <button
            className="button primary"
            disabled={!bookmarkId}
            onClick={() => {
              if (!bookmarkId) return;
              void runtimeBrowser.runtime.sendMessage({ type: "bookmark:run", payload: { bookmarkId } }).then(() => setStatus("Bookmark submitted to the AI pipeline."));
            }}
          >
            Recheck current bookmark
          </button>
          <button className="button secondary" onClick={() => void runtimeBrowser.runtime.sendMessage({ type: "options:open" })}>
            Open dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <PopupApp />
  </React.StrictMode>,
);
