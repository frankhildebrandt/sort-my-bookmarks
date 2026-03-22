---
title: Arbeitsabläufe
description: Automatische Sortierung, manuelle Rechecks und Review-Queue im praktischen Einsatz.
sidebar:
  order: 4
---

## Automatische Sortierung

Sobald ein neues Lesezeichen mit URL angelegt wird, reagiert der Background-Prozess auf das Browser-Bookmark-Event. Wenn `automationEnabled` aktiv ist, startet die Pipeline automatisch.

Ein Eintrag wird nicht automatisch verarbeitet, wenn:

- es sich nicht um ein URL-Lesezeichen handelt
- der Ursprung in einem ausgeschlossenen Ordner liegt
- kein gültiges Lesezeichen zum Event aufgelöst werden kann

## Manuelle Rechecks

Es gibt zwei Wege für eine manuelle erneute Auswertung:

- im Popup über `Recheck current bookmark`
- im Dashboard pro Tabellenzeile über `Recheck`
- im Dashboard mit zusätzlicher Root-Filterung für `Alle`, `Lesezeichenleiste` und `Andere Lesezeichen`

Das ist nützlich nach Änderungen an Prompt, Provider oder Ordnerregeln.

## Review-Queue

Die Review-Queue sammelt Fälle mit geringer Sicherheit oder Fehlern.

Jeder Eintrag enthält:

- Titel und URL des Lesezeichens
- vorgeschlagenes Ziel
- Begründung
- Konfidenzwert
- einen internen Queue-Status, in der Praxis meist `pending`

## Aktionen in der Review-Queue

- `Accept`: verschiebt das Lesezeichen in den vorgeschlagenen Zielordner
- `Re-run`: stößt die Analyse mit dem aktuellen Stand der Einstellungen erneut an
- `Dismiss`: entfernt den Eintrag aus der Queue

## Löschen aus dem Dashboard

Lesezeichen können direkt aus der Tabelle gelöscht werden. Die Aktion sendet `bookmark:delete` an den Background-Prozess und schreibt einen manuellen Event-Log-Eintrag.

## Ereignisprotokoll

Das Dashboard zeigt die letzten strukturierten Hintergrundereignisse aus `storage.local`. Neben Status, Scope, Provider und Konfidenz lassen sich bei Provider-Läufen auch die gesendeten und empfangenen AI-Daten über `Open AI Details` einsehen.
