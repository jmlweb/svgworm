---
id: TSK-132
title: Fix: watch ignores a folder with a dot in its name being moved out, so its icons stay in the sprite
status: pending
priority: P4
tags: []
created: 2026-12-30
source: report/RPT-038
depends-on: []
---

# Fix: watch ignores a folder with a dot in its name being moved out, so its icons stay in the sprite

## Description

From RPT-038. `mayHoldIcons` (`packages/svgworm/src/core/watch.ts:54`) ignores every name that has a dot and does not end in `.svg`. A folder moved out sends one event with its own name, so nothing rebuilds. The folder is already gone when the event arrives, so a `stat` cannot tell it from a deleted file.

Use the injected fake watcher in the test, not a real `fs.watch` (LRN-053). The change touches only the watch filter and does not change the output, so `pnpm verify` and `pnpm example:vite:check` are enough.

## Acceptance Criteria

- [ ] A failing test in packages/svgworm/src/core/watch.test.ts first shows that a change event for a folder named set.old does not trigger a rebuild
- [ ] A change event for any non-hidden folder name triggers a rebuild, including a name that no longer exists on disk
- [ ] Hidden names are still ignored, and a rebuild that changes nothing still writes nothing
- [ ] A changeset records the fix, and pnpm verify and pnpm example:vite:check pass

## Notes

## Learnings

## Progress Log

- [2026-12-30] Created