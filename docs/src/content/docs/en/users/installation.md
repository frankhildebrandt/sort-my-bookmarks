---
title: Installation and startup
description: Build and load the extension in Chrome or Firefox.
sidebar:
  order: 2
---

## Requirements

- Node.js and `npm`
- A Chromium-based browser or Firefox
- Optional access to an AI provider or a local model

## Build the extension

Run all commands from the repository root.

```sh
npm install
make chrome
make firefox
```

Outputs are written to:

- `dist/chrome`
- `dist/firefox`

## Downloads

- [Chrome extension (ZIP)](https://github.com/frankhildebrandt/sort-my-bookmarks/releases/latest/download/sort-my-bookmarks-chrome.zip)
- [Firefox extension (XPI)](https://github.com/frankhildebrandt/sort-my-bookmarks/releases/latest/download/sort-my-bookmarks-firefox.xpi)

## Load in Chrome

1. Open `chrome://extensions/`
2. Enable developer mode
3. Choose `Load unpacked`
4. Select `dist/chrome`

Alternatively, download the ZIP file from the latest GitHub release and unpack it locally.

## Load in Firefox

For local testing you can load the extension temporarily:

1. Open `about:debugging#/runtime/this-firefox`
2. Choose `Load Temporary Add-on`
3. Open `dist/firefox/manifest.json`

For release builds, you can download the XPI file from the latest GitHub release instead.

## Watch mode for development

```sh
npm run dev
```

This runs `vite build --watch --mode chrome`.
