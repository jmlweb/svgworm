---
id: TSK-117
title: Fix: migrate svgr skips bare-package SVG imports from a pnpm node_modules as outside the configured sources
status: complete
priority: P3
tags: []
created: 2026-12-03
source: report/RPT-023
depends-on: []
started: 2026-12-06
completed: 2026-12-06
---

# Fix: migrate svgr skips bare-package SVG imports from a pnpm node_modules as outside the configured sources

## Description

From RPT-023. `createRequire().resolve()` in `packages/svgworm/src/cli/migrate/project.ts:252` returns the real path, while icons are indexed by the symlinked path from `discover.ts:89`, so the lookup at `project.ts:271` misses and reports a wrong skip reason. See the report for the reproduction.

## Acceptance Criteria

- [x] A failing test first: a source folder reached through a symlinked package (pnpm layout) and a bare import like iconpkg/icons/star.svg is converted to <Icon name="star" /> — evidence: vitest run src/cli/migrate.test.ts → new pnpm-link test failed before fix, passes after (2026-12-06)
- [x] The codemod compares real paths on both sides, so the indexed icon path and the resolved import match — evidence: toRealPath keys indexIcons and the createLookup target; new test passes (2026-12-06)
- [x] Relative and aliased imports still convert as before — evidence: vitest run src/cli → 271 passed, relative and alias snapshots unchanged (2026-12-06)
- [x] pnpm verify passes and a changeset is recorded — evidence: pnpm verify → exit 0; .changeset/migrate-svgr-pnpm-symlinks.md (2026-12-06)

## Notes

## Learnings

- LRN-074: createRequire().resolve returns real paths; compare symlinked paths through realpath
## Progress Log

- [2026-12-03] Created
- [2026-12-06] Started
- [2026-12-06] criterion 1 — evidence: new test 'converts a bare import of a package that pnpm links into node_modules' in src/cli/migrate.test.ts failed before the fix (skip ... is outside the configured sources) and passes after: vitest run src/cli → 271 passed (2026-12-06)
- [2026-12-06] criterion 2 — evidence: project.ts toRealPath (realpathSync, resolve fallback for missing paths) keys indexIcons and resolves the lookup target in createLookup; same new test passes (2026-12-06)
- [2026-12-06] criterion 3 — evidence: existing migrate.test.ts relative and @/ alias cases and snapshots unchanged: vitest run src/cli → 271 passed (2026-12-06)
- [2026-12-06] criterion 4 — evidence: pnpm verify → exit 0 (974 tests passed); changeset .changeset/migrate-svgr-pnpm-symlinks.md (svgworm patch) (2026-12-06)
- [2026-12-06] Completed