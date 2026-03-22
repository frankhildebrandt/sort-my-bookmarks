---
title: Provider und Einstellungen
description: Einrichtung der unterstützten AI-Provider und Erklärung aller relevanten Optionen.
sidebar:
  order: 3
---

## Unterstützte Provider

| Provider | Typ | Standard-Modell | Standard-URL |
| --- | --- | --- | --- |
| OpenAI | extern | `gpt-4.1-mini` | `https://api.openai.com/v1` |
| Anthropic | extern | `claude-3-5-haiku-latest` | `https://api.anthropic.com/v1` |
| OpenRouter | extern | `openai/gpt-4.1-mini` | `https://openrouter.ai/api/v1` |
| Azure OpenAI | extern | `gpt-4.1-mini` | keine feste Standard-Endpoint-URL |
| Ollama | lokal | `llama3.1:8b` | `http://127.0.0.1:11434` |
| LM Studio | lokal | `local-model` | `http://127.0.0.1:1234/v1` |

## Minimale Provider-Konfiguration

- OpenAI, OpenRouter: `apiKey`, `baseUrl`, `model`
- Anthropic: `apiKey`, `baseUrl`, `model`
- Azure OpenAI: `apiKey`, `endpoint`, `deployment`, `apiVersion`
- Ollama, LM Studio: `baseUrl`, `model`

Wenn die aktive Provider-Konfiguration unvollständig ist, fällt die Erweiterung automatisch auf einen heuristischen Fallback zurück. In diesem Modus werden eher Review-Entscheidungen erzeugt als riskante Verschiebungen.

## Zentrale Einstellungen

### `automationEnabled`

Schaltet die automatische Verarbeitung neu angelegter Lesezeichen ein oder aus.

### `defaultActionMode`

- `auto_move`: passende Entscheidungen werden direkt angewendet
- `review`: Ergebnisse werden grundsätzlich in die Review-Queue gestellt

### `analysisDepth`

- `metadata_only`: nur Titel und Metadaten
- `metadata_excerpt`: Metadaten plus kurzer Seitenauszug
- `full_content`: vollständiger Seiteninhalt, falls erlaubt

### `externalContentOptIn`

Erlaubt die Übermittlung reichhaltiger Inhalte an externe Provider. Für lokale Provider wie Ollama und LM Studio ist voller Inhalt auch ohne diese Freigabe zulässig.

### `folderCreationMode`

- `auto_create`: fehlende Unterordner werden bei Bedarf angelegt
- `suggest_only`: neue Ordner werden nur vorgeschlagen
- `existing_only`: nur bestehende Ordner werden genutzt

### `subfolderDepthMode`

- `one_level`: nur Root-Ebene
- `two_levels`: Root plus eine Unterordner-Ebene
- `three_levels`: Root plus zwei Unterordner-Ebenen
- `unlimited`

Die Einstellung begrenzt sowohl die Kandidatenliste als auch die maximal tatsächlich aufgelöste Zieltiefe.

### `excludedFolders`

Ordner können per Pfad oder ID ausgeschlossen werden. Ausgeschlossene Ordner dienen weder als Quelle noch als Ziel.

### `promptTemplate`

Das Dashboard erlaubt das Bearbeiten des benutzerseitigen Prompts. Systemregeln der Erweiterung werden zusätzlich angehängt.
