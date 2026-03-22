---
title: Workflows
description: Automatic sorting, manual rechecks, and review queue handling.
sidebar:
  order: 4
---

## Automatic sorting

When a bookmark with a URL is created, the background script reacts to the bookmark event. If `automationEnabled` is true, processing starts immediately.

Processing is skipped when:

- the node is not a URL bookmark
- the bookmark is inside an excluded source folder
- the bookmark can no longer be resolved

## Manual rechecks

There are two manual entry points:

- `Recheck current bookmark` in the popup
- `Recheck` per bookmark row in the dashboard
- root filters for all bookmarks, bookmark bar, and other bookmarks in the dashboard

Use this after changing the prompt, provider, or folder rules.

## Review queue

The review queue stores low-confidence decisions and failures.

Each item contains:

- bookmark title and URL
- suggested target folder
- reason text
- confidence value
- an internal queue status, usually `pending` in everyday use

## Available queue actions

- `Accept`
- `Re-run`
- `Dismiss`

`Accept` and `Dismiss` remove the queue item after handling it.

## Deleting bookmarks

Bookmarks can also be deleted directly from the dashboard table. This sends `bookmark:delete` to the background script and writes a manual event log entry.

## Recent events

The dashboard exposes a structured event log from `storage.local`. For provider-backed runs, the `Open AI Details` action shows the captured request and response payloads.
