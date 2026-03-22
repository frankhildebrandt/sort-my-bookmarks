---
title: Überblick
description: Was die Erweiterung macht und wie sie im Alltag eingesetzt wird.
sidebar:
  order: 1
---

`sort-my-bookmarks` ist eine Browser-Erweiterung, die neue oder bestehende Lesezeichen analysiert und in passende Ordner verschiebt oder zur Prüfung in eine Review-Queue stellt.

## Kernfunktionen

- Automatische Verarbeitung neuer Lesezeichen über den Background-Prozess
- Manuelle Prüfung einzelner Einträge aus Popup oder Dashboard
- Konfigurierbare AI-Provider für Cloud- und lokale Modelle
- Steuerung von Analyse-Tiefe, Ordner-Erstellung und zulässiger Unterordner-Tiefe
- Review-Queue für unsichere Entscheidungen oder Fehlerfälle
- Filter für `Alle`, `Lesezeichenleiste` und `Andere Lesezeichen`
- Löschen einzelner Lesezeichen direkt aus dem Dashboard
- Strukturiertes Ereignisprotokoll mit AI-Request-/Response-Details

## Wie die Erweiterung arbeitet

1. Ein neues Lesezeichen wird erstellt oder manuell erneut geprüft.
2. Die Erweiterung lädt die aktuelle Ordnerstruktur und filtert ausgeschlossene Ziele heraus.
3. Aus Tab-Inhalt oder Seiten-HTML wird ein Seitenschnappschuss erzeugt.
4. Ein Provider entscheidet, ob das Lesezeichen verschoben, ein Ordner vorgeschlagen oder eine manuelle Prüfung nötig ist.
5. Das Ergebnis ist entweder `moved`, `queued`, `skipped` oder `failed`.

## Oberfläche

- `Popup`: prüft, ob der aktuelle Tab bereits als Lesezeichen existiert, und startet bei Bedarf eine erneute Analyse
- `Options/Dashboard`: zentrale Oberfläche für Einstellungen, Prompt, ausgeschlossene Ordner, Bookmark-Filter, Review-Queue und Ereignisprotokoll

## Für wen die Erweiterung gedacht ist

- Anwender mit vielen unsortierten Lesezeichen
- Nutzer lokaler LLMs wie Ollama oder LM Studio
- Teams oder Einzelpersonen, die AI-gestützte Sortierung wollen, aber riskante Entscheidungen über die Review-Queue kontrollieren möchten
