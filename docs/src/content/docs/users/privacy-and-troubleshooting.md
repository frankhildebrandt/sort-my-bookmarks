---
title: Datenschutz und Fehlerbehebung
description: Hinweise zu Datenweitergabe sowie Lösungen für häufige Probleme.
sidebar:
  order: 5
---

## Datenschutz und Sicherheitsmodell

Die Erweiterung speichert Einstellungen, Review-Queue und ein strukturiertes Ereignislog lokal im Browser über `storage.local`.

Welche Daten einen Provider erreichen, hängt von zwei Faktoren ab:

- gewählter Provider
- `analysisDepth` und `externalContentOptIn`

### Lokale Provider

Bei Ollama und LM Studio bleiben Anfragen innerhalb der lokal konfigurierten Endpunkte. Das ist die datensparsamste Option, wenn die Modelle ebenfalls lokal betrieben werden.

### Externe Provider

Bei OpenAI, Anthropic, OpenRouter und Azure OpenAI werden Anfragen an externe Dienste gesendet. Ohne Freigabe `externalContentOptIn` wird unnötig reichhaltiger Inhalt vermieden.

## Häufige Probleme

### Ein Lesezeichen wird nicht verschoben

Prüfe:

- ob `defaultActionMode` auf `review` steht
- ob der Vorschlag in der Review-Queue gelandet ist
- ob das Ziel in `excludedFolders` liegt
- ob `folderCreationMode` neue Ordner überhaupt zulässt

### Eintrag landet immer in der Review-Queue

Typische Ursachen:

- unvollständige Provider-Konfiguration
- zu wenig Kontext durch `metadata_only`
- restriktive Ordnerregeln oder geringe Strukturtreffer

### Ich möchte nachvollziehen, was an den Provider gesendet wurde

Öffne im Dashboard den Bereich `Recent events` und dann `Open AI Details`. Dort sind pro Lauf Request- und Response-Daten hinterlegt, sofern der Lauf die Provider-Pipeline durchlaufen hat.

### Externer Provider nutzt keinen vollen Seiteninhalt

Aktiviere `externalContentOptIn` und stelle sicher, dass `analysisDepth` auf `full_content` steht.

### Popup findet das aktuelle Lesezeichen nicht

Das Popup kann nur bereits gespeicherte Tabs erneut prüfen. Wenn der aktuelle Tab noch nicht als Lesezeichen existiert, erscheint nur ein Hinweisstatus.

### Ordner werden nicht angelegt

Prüfe `folderCreationMode`. Bei `suggest_only` und `existing_only` wird kein neuer Ordner erstellt.
