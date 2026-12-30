---
id: TSK-131
title: Fix: CSS custom properties set on the root svg are dropped, so var() paints lose their color
status: pending
priority: P3
tags: []
created: 2026-12-30
source: report/RPT-037
depends-on: []
---

# Fix: CSS custom properties set on the root svg are dropped, so var() paints lose their color

## Description

From RPT-037. `ROOT_ONLY_ATTRIBUTES` (`packages/svgworm/src/core/svg/transform.ts:53`) contains `style`, so custom properties that `convertStyleToAttrs` leaves on the root are filtered out of the symbol. The same definition on a `<g>` survives.

Open PR #63 (TSK-123) and TSK-127 edit the same file. Start from a main that contains #63 if it has merged.

Gates (src/core): `pnpm verify`, `pnpm determinism:fingerprint`, `pnpm example:check`, `pnpm example:vite:check`, `pnpm site:check`, `pnpm render:check`.

## Acceptance Criteria

- [ ] Failing tests first show --brand set in the root style attribute, and in a style rule for svg, missing from the output while fill="var(--brand)" stays
- [ ] Custom properties declared on the root reach the symbol and the stack entry, or the build reports a diagnostic that names them
- [ ] A browser check shows the reproduction icon painting red through use, and the task log says which engines were checked
- [ ] Other leftover root style declarations are still dropped, or the task log states why that changed
- [ ] Icons with no custom property on the root keep byte-identical output
- [ ] A changeset records the fix, and pnpm verify and the other src/core gates pass

## Notes

## Learnings

## Progress Log

- [2026-12-30] Created
- [2026-12-30] Line reference in the description: ROOT_ONLY_ATTRIBUTES is at transform.ts:54-65 on main 65cf555.