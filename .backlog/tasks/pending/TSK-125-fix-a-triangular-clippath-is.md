---
id: TSK-125
title: Fix: A triangular clipPath is treated as a full-viewBox rectangle and removed, so the icon renders unclipped
status: pending
priority: P3
tags: []
created: 2026-12-24
source: report/RPT-031
depends-on: []
---

# Fix: A triangular clipPath is treated as a full-viewBox rectangle and removed, so the icon renders unclipped

## Description

From RPT-031. `pathBox` (`packages/svgworm/src/core/svg/references.ts:98`) checks only that a path has two distinct x and two distinct y values, so a right triangle with its corners on the viewBox passes as a rectangle and `dropNoopClips` removes the clip.

Gates (src/core): `pnpm verify`, `pnpm determinism:fingerprint`, `pnpm example:check`, `pnpm example:vite:check`, `pnpm site:check`, `pnpm render:check`. Output bytes may change for affected icons only, so the fix needs a changeset. Start with a failing test.

## Acceptance Criteria

- [ ] A failing test in packages/svgworm/src/core/svg/references.test.ts first shows the clip path M0 0H24V24Z being dropped
- [ ] pathBox in packages/svgworm/src/core/svg/references.ts accepts only a path that visits the four corners of a rectangle with axis-aligned edges, including the edge closed by Z
- [ ] Full-viewBox rectangle clips are still dropped: the existing Figma fixture tests pass unchanged
- [ ] A test covers a polygon clip through transformIcon, where svgo converts it to a path
- [ ] A changeset records the fix, and pnpm verify and the other src/core gates pass

## Notes

## Learnings

## Progress Log

- [2026-12-24] Created