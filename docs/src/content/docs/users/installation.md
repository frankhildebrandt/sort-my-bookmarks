---
title: Installation und Start
description: So baust und lädst du die Erweiterung in Chrome oder Firefox.
sidebar:
  order: 2
---

## Voraussetzungen

- Node.js und `npm`
- Ein Chromium-basierter Browser oder Firefox
- Optional ein AI-Provider-Zugang oder ein lokal laufendes Modell

## Extension bauen

Alle Befehle werden im Projektwurzelverzeichnis ausgeführt.

```sh
npm install
make chrome
make firefox
```

Die Build-Ausgaben landen in:

- `dist/chrome`
- `dist/firefox`

## Downloads

- [Chrome Extension (ZIP)](https://github.com/frankhildebrandt/sort-my-bookmarks/releases/latest/download/sort-my-bookmarks-chrome.zip)
- [Firefox Extension (XPI)](https://github.com/frankhildebrandt/sort-my-bookmarks/releases/latest/download/sort-my-bookmarks-firefox.xpi)

## In Chrome laden

1. Öffne `chrome://extensions/`
2. Aktiviere den Entwicklermodus
3. Wähle `Entpackte Erweiterung laden`
4. Lade den Ordner `dist/chrome`

Alternativ kannst du die ZIP-Datei aus dem aktuellen GitHub-Release herunterladen und lokal entpacken.

## In Firefox laden

Für lokale Tests kannst du die Erweiterung temporär laden:

1. Öffne `about:debugging#/runtime/this-firefox`
2. Wähle `Temporäres Add-on laden`
3. Öffne die Datei `dist/firefox/manifest.json`

Für signierte Release-Builds kannst du stattdessen die XPI-Datei aus dem aktuellen GitHub-Release herunterladen.

## Entwicklung mit Watch-Build

Für Chrome ist bereits ein Watch-Modus vorhanden:

```sh
npm run dev
```

Der Befehl führt `vite build --watch --mode chrome` aus und aktualisiert den Chrome-Build im Ausgabeverzeichnis.

## Dashboard öffnen

Nach dem Laden der Erweiterung gibt es zwei Einstiege:

- Popup der Erweiterung über das Browser-Toolbar-Symbol
- Options-Seite bzw. Dashboard über den Button `Open dashboard` im Popup
