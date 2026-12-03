---
id: TSK-118
title: Fix: migrate svgr carries a unitless width="24" onto Icon, so mask icons render at 0x0 and img icons lose their size
status: pending
priority: P3
tags: []
created: 2026-12-03
source: report/RPT-025
depends-on: []
---

# Fix: migrate svgr carries a unitless width="24" onto Icon, so mask icons render at 0x0 and img icons lose their size

## Description

From RPT-025. `packages/svgworm/src/cli/migrate/svgr.ts` passes `width`/`height` through unchanged, but the React adapter sizes `img` and `mask` icons with inline CSS (`packages/react/src/create-icon.tsx:169,177`), where `"24"` is invalid. `icon.md:23` already says a string needs a unit. See the report for the reproduction.

## Acceptance Criteria

- [ ] A failing codemod test first: <Logo width="24" height="24" /> no longer becomes an Icon with unitless string sizes
- [ ] A unitless numeric string width or height is rewritten to a number (width={24}) or the import is skipped with a reason
- [ ] The migrate-from-svgr docs state how width and height are carried over
- [ ] pnpm verify passes and a changeset is recorded

## Notes

## Learnings

## Progress Log

- [2026-12-03] Created