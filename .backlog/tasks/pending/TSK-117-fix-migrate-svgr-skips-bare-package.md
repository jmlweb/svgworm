---
id: TSK-117
title: Fix: migrate svgr skips bare-package SVG imports from a pnpm node_modules as outside the configured sources
status: pending
priority: P3
tags: []
created: 2026-12-03
source: report/RPT-023
depends-on: []
---

# Fix: migrate svgr skips bare-package SVG imports from a pnpm node_modules as outside the configured sources

## Description

From RPT-023. `createRequire().resolve()` in `packages/svgworm/src/cli/migrate/project.ts:252` returns the real path, while icons are indexed by the symlinked path from `discover.ts:89`, so the lookup at `project.ts:271` misses and reports a wrong skip reason. See the report for the reproduction.

## Acceptance Criteria

- [ ] A failing test first: a source folder reached through a symlinked package (pnpm layout) and a bare import like iconpkg/icons/star.svg is converted to <Icon name="star" />
- [ ] The codemod compares real paths on both sides, so the indexed icon path and the resolved import match
- [ ] Relative and aliased imports still convert as before
- [ ] pnpm verify passes and a changeset is recorded

## Notes

## Learnings

## Progress Log

- [2026-12-03] Created