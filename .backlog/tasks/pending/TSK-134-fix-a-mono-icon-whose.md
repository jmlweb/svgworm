---
id: TSK-134
title: Fix: A mono icon whose mask inherits an explicit fill, stroke or color renders blank
status: pending
priority: P3
tags: []
created: 2027-01-02
source: report/RPT-040
depends-on: []
---

# Fix: A mono icon whose mask inherits an explicit fill, stroke or color renders blank

## Description

From RPT-040. `rewriteToCurrentColor` (`packages/svgworm/src/core/svg/color/rewrite.ts:36-51`) rewrites the paint sites first and calls `freezeMaskFills` only for the default black fill. A mask that inherits an explicit paint turns into `currentColor`, which is black in the stack file, and the icon disappears. This breaks the ADR-0004 rule that masks keep their own paint. See LRN-006.

Gates (src/core): `pnpm verify`, `pnpm determinism:fingerprint`, `pnpm example:check`, `pnpm example:vite:check`, `pnpm site:check`, `pnpm render:check`.

## Acceptance Criteria

- [ ] Failing tests in packages/svgworm/src/core/svg/color/rewrite.test.ts first show a mask that inherits fill="#fff" from the root, and one that inherits it from a group, becoming currentColor
- [ ] Every mask gets its inherited fill and stroke made explicit from the source values before any paint site is rewritten, not only when the icon uses the default black fill
- [ ] A mask that uses currentColor with an inherited color attribute keeps its source luminance, covered by a test
- [ ] A gradient used by both a mask and a visible shape keeps its colors for the mask, or the icon stays multicolor, covered by a test
- [ ] A fixture with an inherited explicit mask fill is in the render matrix and pnpm render:check passes for it
- [ ] Icons without a mask keep byte-identical output
- [ ] A changeset records the fix, and pnpm verify and the other src/core gates pass

## Notes

## Learnings

## Progress Log

- [2027-01-02] Created