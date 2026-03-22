---
title: Architektur und Datenfluss
description: Reale Laufzeitstruktur der Extension mit Nachrichten- und Verarbeitungsfluss.
sidebar:
  order: 3
---

## Laufzeit-Komponenten

### Background

`src/background/index.ts` ist die Koordinationsstelle:

- initialisiert Default-Einstellungen bei Installation
- reagiert auf `bookmarks.onCreated`
- reagiert auch auf `onRemoved`, `onChanged` und `onMoved`, um das Dashboard aktuell zu halten
- verarbeitet Runtime-Messages aus Popup, Dashboard und Content Script
- akzeptiert Queue-Einträge und löst Re-Runs aus
- entfernt angenommene oder verworfene Queue-Einträge statt sie nur umzusetzen

### Content Script

`src/content/index.ts` extrahiert:

- `document.title`
- Meta-Description
- Textauszug
- optional den vollständigen Text

Wenn kein passender offener Tab verfügbar ist, fällt die Pipeline auf serverseitiges `fetch()` der URL zurück.

### UI

- `popup`: Status des aktuellen Tabs plus Recheck-Trigger
- `options`: vollständiges Dashboard
- `ui/app.tsx`: modale Settings-Editoren, Bookmark-Root-Filter, Delete-Aktionen, Review-Queue und paginiertes Event-Log mit AI-Details

## Pipeline-Ablauf

Die Verarbeitung eines Lesezeichens erfolgt in `src/lib/pipeline.ts`.

1. Einstellungen laden
2. Lesezeichen-Summary auflösen
3. Bookmark-Struktur lesen
4. ausgeschlossene Quell- und Zielordner berücksichtigen
5. bevorzugten Root-Ordner aus dem aktuellen Pfad ableiten
6. Seitensnapshot extrahieren
7. Provider-Entscheidung einholen
8. Entscheidung anwenden oder Queue-Eintrag erzeugen

## Ergebnisformen

Die Pipeline liefert vier Outcomes:

- `moved`
- `queued`
- `skipped`
- `failed`

## Runtime-Messages

Die zentrale Message-Map ist in `src/lib/types.ts` definiert:

| Message | Zweck |
| --- | --- |
| `dashboard:get` | kompletten Dashboard-Zustand laden |
| `settings:update` | Einstellungen speichern und neuen Zustand zurückgeben |
| `bookmark:run` | einzelnes Lesezeichen manuell verarbeiten |
| `bookmark:delete` | einzelnes Lesezeichen löschen |
| `queue:accept` | Queue-Vorschlag anwenden |
| `queue:dismiss` | Queue-Eintrag verwerfen |
| `queue:rerun` | Queue-Eintrag erneut analysieren |
| `popup:current-tab` | Bookmark-Status des aktiven Tabs abfragen |
| `options:open` | Dashboard-Seite öffnen |
| `content:extract` | Seitendaten aus offenem Tab extrahieren |

## Speicherung

`src/lib/storage.ts` verwendet `runtimeBrowser.storage.local` mit vier relevanten Schlüsseln:

- `bookmark-sorter-settings`
- `bookmark-sorter-review-queue`
- `bookmark-sorter-event-log`
- `bookmark-sorter-dashboard-revision`

## Event-Log

Das Event-Log speichert strukturierte Objekte statt einfacher Strings. Neben Status und Scope können auch Provider, Klassifikation, Zielpfad sowie `aiRequest` und `aiResponse` abgelegt werden.
