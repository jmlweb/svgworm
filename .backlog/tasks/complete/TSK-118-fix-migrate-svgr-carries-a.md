---
id: TSK-118
title: Fix: migrate svgr carries a unitless width="24" onto Icon, so mask icons render at 0x0 and img icons lose their size
status: complete
priority: P3
tags: []
created: 2026-12-03
source: report/RPT-025
depends-on: []
started: 2026-12-09
completed: 2026-12-09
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

- LRN-075: Codemod number rewrite must normalize leading zeros
## Progress Log

- [2026-12-03] Created
- [2026-12-09] Started
- [2026-12-09] criterion 1 — evidence: new svgr.test.ts case "rewrites a unitless numeric string width or height to a number" failed first (output kept width="24") (2026-12-09)
- [2026-12-09] criterion 2 — evidence: pnpm exec vitest run src/cli/migrate/ → 38 passed; width="24" → width={24}, "08" → {8}, "1em"/{size} kept (2026-12-09)
- [2026-12-09] criterion 3 — evidence: migrate-from-svgr.md gains a Sizes bullet, llms.txt updated; pnpm site:check → exit 0 (2026-12-09)
- [2026-12-09] criterion 4 — evidence: pnpm verify → exit 0 (975 tests passed); .changeset/migrate-svgr-unitless-size.md (svgworm patch) (2026-12-09)
- [2026-12-09] Completed