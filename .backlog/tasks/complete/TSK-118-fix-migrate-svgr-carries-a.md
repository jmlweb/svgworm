---
id: TSK-118
title: Fix: migrate svgr carries a unitless width="24" onto Icon, so mask icons render at 0x0 and img icons lose their size
status: complete
priority: P3
tags: []
created: 2026-12-03
source: report/RPT-025
depends-on: []
started: 2026-12-12
completed: 2026-12-12
---

# Fix: migrate svgr carries a unitless width="24" onto Icon, so mask icons render at 0x0 and img icons lose their size

## Description

From RPT-025. `packages/svgworm/src/cli/migrate/svgr.ts` passes `width`/`height` through unchanged, but the React adapter sizes `img` and `mask` icons with inline CSS (`packages/react/src/create-icon.tsx:169,177`), where `"24"` is invalid. `icon.md:23` already says a string needs a unit. See the report for the reproduction.

## Acceptance Criteria

- [x] A failing codemod test first: <Logo width="24" height="24" /> no longer becomes an Icon with unitless string sizes
- [x] A unitless numeric string width or height is rewritten to a number (width={24}) or the import is skipped with a reason
- [x] The migrate-from-svgr docs state how width and height are carried over
- [x] pnpm verify passes and a changeset is recorded

## Notes

## Learnings

- LRN-075: A red main run can be macOS runner cancellations, not the merged change
## Progress Log

- [2026-12-03] Created
- [2026-12-12] Started
- [2026-12-12] criterion 1 — evidence: new svgr.test.ts case applied before the fix; pnpm --filter svgworm exec vitest run src/cli/migrate/svgr.test.ts → 1 failed | 24 passed (2026-12-12)
- [2026-12-12] criterion 2 — evidence: svgr.ts sizeEdits rewrites width="24" to width={24}, '1.5' to {1.5}, "08" to {8}, keeps "1em"/"24px"/{size}; same vitest run → 25 passed (2026-12-12)
- [2026-12-12] criterion 3 — evidence: apps/site/src/content/docs/migrate-from-svgr.md gains a Sizes bullet, llms.txt updated; pnpm site:check → exit 0 (2026-12-12)
- [2026-12-12] criterion 4 — evidence: pnpm verify → exit 0 (975 passed, 6 skipped); .changeset/migrate-svgr-unitless-size.md svgworm patch (2026-12-12)
- [2026-12-12] Completed