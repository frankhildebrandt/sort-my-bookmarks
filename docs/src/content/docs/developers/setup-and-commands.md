---
title: Setup und Kommandos
description: Lokales Setup, Builds, Tests und Dokumentations-Workflow.
sidebar:
  order: 2
---

## Voraussetzungen

- Node.js
- `npm`
- Ein Browser zum Laden der entpackten Erweiterung

## Installation

```sh
npm install
npm --prefix docs install
```

Das zweite Kommando ist nur nötig, wenn die Doku-Abhängigkeiten noch nicht installiert sind.

## Relevante Root-Kommandos

```sh
npm run dev
npm run dev:chrome
npm run dev:firefox
npm run build:chrome
npm run build:firefox
npm run build
npm test
make chrome
make firefox
make chrome-dev
make firefox-dev
make docs-build
```

## Bedeutung der wichtigsten Kommandos

- `npm run dev`: Watch-Build für Chrome
- `npm run dev:chrome` und `npm run dev:firefox`: gezielte Watch-Builds pro Browser
- `npm run build`: baut Chrome und Firefox
- `npm test`: führt die Vitest-Suite aus
- `make chrome` und `make firefox`: bauen mit versionsbezogenen Umgebungsvariablen
- `make chrome-dev` und `make firefox-dev`: Watch-Builds mit browser-spezifischen Ladehinweisen
- `make docs-build`: baut das Astro/Starlight-Workspace unter `docs/`

## Dokumentation lokal starten

```sh
npm --prefix docs run dev
```

## Build-Ausgaben

- Extension: `dist/chrome` und `dist/firefox`
- Dev-Watch: `dist/dev/chrome` und `dist/dev/firefox`
- Docs: `docs/dist`
