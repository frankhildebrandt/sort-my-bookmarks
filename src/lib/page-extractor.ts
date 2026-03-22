import { runtimeBrowser } from "./browser";
import type { AnalysisDepth, PageSnapshot } from "./types";

function stripTags(value: string): string {
  return value
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractMeta(html: string, property: string): string {
  const pattern = new RegExp(`<meta[^>]+(?:name|property)=["']${property}["'][^>]+content=["']([^"']+)["']`, "i");
  return html.match(pattern)?.[1]?.trim() ?? "";
}

function extractTitle(html: string): string {
  return html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? "";
}

function excerpt(text: string, max = 600): string {
  return text.length > max ? `${text.slice(0, max)}...` : text;
}

async function extractFromOpenTab(url: string, includeFullText: boolean): Promise<PageSnapshot | undefined> {
  const tabs = (await runtimeBrowser.tabs.query({ url })) as Array<{ id?: number }>;
  const match = tabs.find((tab: { id?: number }) => typeof tab.id === "number");
  if (!match?.id) {
    return undefined;
  }

  try {
    const response = await runtimeBrowser.tabs.sendMessage(match.id, {
      type: "content:extract",
      payload: { url, includeFullText },
    });
    return response as PageSnapshot;
  } catch {
    return undefined;
  }
}

async function extractFromFetch(url: string, depth: AnalysisDepth): Promise<PageSnapshot> {
  const response = await fetch(url);
  const html = await response.text();
  const text = stripTags(html);
  const fullText = depth === "full_content" ? text : undefined;
  return {
    url,
    title: extractTitle(html),
    description: extractMeta(html, "description") || extractMeta(html, "og:description"),
    excerpt: depth === "metadata_only" ? "" : excerpt(text),
    fullText,
    source: "fetch",
  };
}

export async function extractPageSnapshot(url: string, depth: AnalysisDepth, allowFullText: boolean): Promise<PageSnapshot> {
  const includeFullText = depth === "full_content" && allowFullText;
  const tabSnapshot = await extractFromOpenTab(url, includeFullText);
  if (tabSnapshot) {
    return tabSnapshot;
  }

  return extractFromFetch(url, depth);
}
