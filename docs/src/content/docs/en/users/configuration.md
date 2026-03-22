---
title: Providers and settings
description: Supported providers and the effect of each important setting.
sidebar:
  order: 3
---

## Supported providers

| Provider | Type | Default model | Default URL |
| --- | --- | --- | --- |
| OpenAI | external | `gpt-4.1-mini` | `https://api.openai.com/v1` |
| Anthropic | external | `claude-3-5-haiku-latest` | `https://api.anthropic.com/v1` |
| OpenRouter | external | `openai/gpt-4.1-mini` | `https://openrouter.ai/api/v1` |
| Azure OpenAI | external | `gpt-4.1-mini` | no fixed default endpoint |
| Ollama | local | `llama3.1:8b` | `http://127.0.0.1:11434` |
| LM Studio | local | `local-model` | `http://127.0.0.1:1234/v1` |

## Minimum configuration

- OpenAI, OpenRouter: `apiKey`, `baseUrl`, `model`
- Anthropic: `apiKey`, `baseUrl`, `model`
- Azure OpenAI: `apiKey`, `endpoint`, `deployment`, `apiVersion`
- Ollama, LM Studio: `baseUrl`, `model`

If configuration is incomplete, the extension falls back to a heuristic provider that prefers review outcomes over risky automatic moves.

## Important settings

### `automationEnabled`

Turns automatic processing of newly created bookmarks on or off.

### `defaultActionMode`

- `auto_move`
- `review`

### `analysisDepth`

- `metadata_only`
- `metadata_excerpt`
- `full_content`

### `externalContentOptIn`

Allows rich content to be sent to external providers. Local providers such as Ollama and LM Studio can already use full content locally.

### `folderCreationMode`

- `auto_create`
- `suggest_only`
- `existing_only`

### `subfolderDepthMode`

- `one_level`
- `two_levels`
- `three_levels`
- `unlimited`

### `excludedFolders`

Excluded folders can be matched by path or ID and are removed from both source and destination handling.
