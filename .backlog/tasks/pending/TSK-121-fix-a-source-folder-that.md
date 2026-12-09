---
id: TSK-121
title: Fix: A source folder that cannot be read is reported as not found
status: pending
priority: P4
tags: []
created: 2026-12-09
source: report/RPT-027
depends-on: []
---

# Fix: A source folder that cannot be read is reported as not found

## Description

From RPT-027. `packages/svgworm/src/core/discover.ts:108` turns every `stat` error into "source folder not found", and `isDirectory` in `src/core/config/resolve.ts` does the same for the default `icons/` folder. A folder that exists but cannot be read is then reported as missing. That contradicts the only-ENOENT-is-missing policy in `src/core/fs.ts` (RPT-003).

Scope: core error reporting only. The output contract does not change. Gates: `pnpm verify`, `pnpm determinism:fingerprint`, `pnpm example:check`, `pnpm example:vite:check`, `pnpm site:check`, `pnpm render:check`. The last three are expected to show no diff, because the change touches `src/core`.

## Acceptance Criteria

- [ ] A test reproduces RPT-027: an unreadable source folder (EACCES) is no longer reported as "source folder not found"
- [ ] discoverSvgFiles reports a source folder as not found only for ENOENT, using isMissing from src/core/fs.ts; other stat errors name the folder and the cause
- [ ] The default icons/ folder check in src/core/config/resolve.ts applies the same rule
- [ ] A changeset records the user-facing message change

## Notes

## Learnings

## Progress Log

- [2026-12-09] Created