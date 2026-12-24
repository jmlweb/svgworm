---
id: TSK-126
title: Fix: A mono icon painted with a translucent color loses its alpha and renders fully opaque
status: pending
priority: P3
tags: []
created: 2026-12-24
source: report/RPT-032
depends-on: []
---

# Fix: A mono icon painted with a translucent color loses its alpha and renders fully opaque

## Description

From RPT-032. A color with its own alpha counts as one ordinary literal (`packages/svgworm/src/core/svg/color/colors.ts:178`), so the icon is mono and `rewriteToCurrentColor` (`packages/svgworm/src/core/svg/color/rewrite.ts:43-45`) replaces the value, alpha included.

Two fixes are possible. Moving the alpha to `fill-opacity`, `stroke-opacity`, `stop-opacity` or `flood-opacity` keeps the icon themeable. Keeping the icon multicolor is smaller and is the safe error in ADR-0004. If the first one changes a rule of that ADR, record it in a new ADR.

Gates (src/core): `pnpm verify`, `pnpm determinism:fingerprint`, `pnpm example:check`, `pnpm example:vite:check`, `pnpm site:check`, `pnpm render:check`. Output bytes may change for affected icons only, so the fix needs a changeset. Start with a failing test.

## Acceptance Criteria

- [ ] Failing tests first show #ff000080, rgba(0,0,0,.4) and rgb(0 0 0 / 40%) becoming an opaque currentColor for fill and stroke
- [ ] An icon painted with a translucent color keeps its rendered opacity: the alpha moves to the matching opacity attribute (multiplied with an existing one), or the icon stays multicolor
- [ ] A paint with alpha 0, such as #0000, counts as no paint and is never recolored
- [ ] An opaque alpha form (#rrggbbff, rgba with alpha 1) is still mono, as today
- [ ] A changeset records the fix, the site docs are updated if they describe the color rules involved, and pnpm verify and the other src/core gates pass

## Notes

## Learnings

## Progress Log

- [2026-12-24] Created