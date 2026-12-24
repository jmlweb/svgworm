---
id: TSK-124
title: Fix: A mono icon whose mask inherits an explicit fill renders blank, because the recolor changes the mask paint
status: pending
priority: P3
tags: []
created: 2026-12-24
source: report/RPT-030
depends-on: []
---

# Fix: A mono icon whose mask inherits an explicit fill renders blank, because the recolor changes the mask paint

## Description

From RPT-030. `packages/svgworm/src/core/svg/color/rewrite.ts:43-49` rewrites paint sites first and calls `freezeMaskFills` only for the default black fill, so a mask that inherits an explicit `fill` from the root or a group turns into `currentColor` and the icon renders blank. This breaks the ADR-0004 rule that masks keep their own paint. See LRN-006.

Gates (src/core): `pnpm verify`, `pnpm determinism:fingerprint`, `pnpm example:check`, `pnpm example:vite:check`, `pnpm site:check`, `pnpm render:check`. Output bytes may change for affected icons only, so the fix needs a changeset. Start with a failing test.

## Acceptance Criteria

- [ ] A failing test in packages/svgworm/src/core/svg/color/rewrite.test.ts first shows a mask that inherits fill="#fff" from the root, and one that inherits it from a group, becoming currentColor
- [ ] rewriteToCurrentColor makes the inherited paint of every mask explicit from the source values before it rewrites any paint site, not only when the icon uses the default black fill
- [ ] Inherited stroke on mask content is covered by a test, and fixed if it is affected
- [ ] A fixture with an inherited explicit mask fill is in the render matrix and pnpm render:check passes for it
- [ ] A changeset records the fix, and pnpm verify and the other src/core gates pass

## Notes

## Learnings

## Progress Log

- [2026-12-24] Created