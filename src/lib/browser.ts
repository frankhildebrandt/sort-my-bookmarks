import browser from "webextension-polyfill";
import type { BrowserTarget } from "./types";

declare const __BROWSER_TARGET__: BrowserTarget;

export const runtimeBrowser = browser;
export const browserTarget = __BROWSER_TARGET__;
