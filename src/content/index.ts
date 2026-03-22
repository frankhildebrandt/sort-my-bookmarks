import { runtimeBrowser } from "../lib/browser";
import type { PageSnapshot } from "../lib/types";

function excerpt(text: string, max = 600): string {
  return text.length > max ? `${text.slice(0, max)}...` : text;
}

function extractDocument(includeFullText: boolean): PageSnapshot {
  const description =
    document.querySelector('meta[name="description"]')?.getAttribute("content") ??
    document.querySelector('meta[property="og:description"]')?.getAttribute("content") ??
    "";
  const fullText = document.body?.innerText?.replace(/\s+/g, " ").trim() ?? "";

  return {
    url: location.href,
    title: document.title,
    description,
    excerpt: excerpt(fullText),
    fullText: includeFullText ? fullText : undefined,
    source: "tab",
  };
}

runtimeBrowser.runtime.onMessage.addListener((message: { type?: string; payload?: { includeFullText?: boolean } }) => {
  if (message.type !== "content:extract") {
    return undefined;
  }

  return Promise.resolve(extractDocument(Boolean(message.payload?.includeFullText)));
});
