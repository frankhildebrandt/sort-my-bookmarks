# sort-my-bookmarks Docs

Eigenständiges Astro/Starlight-Workspace für die Projekt-Dokumentation.

## Lokaler Start

```sh
npm --prefix docs run dev
```

## Build

```sh
npm --prefix docs run build
make docs-build
```

## Struktur

- `src/content/docs/` enthält die Seiten in Deutsch und Englisch.
- `src/content/i18n/` ist für UI-Übersetzungen vorbereitet.
- `astro.config.mjs` definiert Titel, Sprachen und Sidebar-Navigation.

## Inhalte

- Benutzerdokumentation für Installation, Einrichtung und tägliche Nutzung
- Entwicklerdokumentation für Architektur, Setup, Erweiterung und Build/Test

## Aktueller Stand

- Dev-Watch für beide Browser ist über `npm run dev:chrome`, `npm run dev:firefox`, `make chrome-dev` und `make firefox-dev` dokumentiert.
- Die Doku beschreibt den aktuellen Dashboard-Stand mit Root-Filtern, Bookmark-Löschen und strukturiertem Event-Log inklusive AI-Details.
- Die Folder-Tiefen sind auf `one_level`, `two_levels`, `three_levels` und `unlimited` abgestimmt.

Die Standard-Sprache ist Deutsch. Die englische Fassung ist unter `/en/` verfügbar.
