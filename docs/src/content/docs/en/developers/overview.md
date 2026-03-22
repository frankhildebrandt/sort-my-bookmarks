---
title: Overview
description: Project layout, stack, and high-level developer orientation.
sidebar:
  order: 1
---

## Stack

- TypeScript
- React 18
- Vite 6
- Vitest
- `webextension-polyfill`

## Main entry points

- `src/background/index.ts`
- `src/content/index.ts`
- `src/popup/main.tsx`
- `src/options/main.tsx`
- `src/ui/app.tsx`
- `src/lib/`
- `src/lib/bookmark-tree.ts`, `src/lib/bookmark-resolver.ts`, `src/lib/bookmark-roots.ts`

## Project goal

The extension automates bookmark sorting while keeping uncertain AI decisions reviewable instead of applying them blindly.
