---
id: TSK-135
title: Fix: A mono icon painted with a translucent color loses its alpha and renders fully opaque
status: pending
priority: P3
tags: []
created: 2027-01-02
source: report/RPT-041
depends-on: []
---

# Fix: A mono icon painted with a translucent color loses its alpha and renders fully opaque

## Description

From RPT-041. `normalizeColor` (`packages/svgworm/src/core/svg/color/colors.ts`) returns a color with alpha as an ordinary literal, so the icon is classified mono, and `rewriteToCurrentColor` (`packages/svgworm/src/core/svg/color/rewrite.ts:43-45`) replaces the value, alpha included.

Two fixes are possible. Moving the alpha to `fill-opacity`, `stroke-opacity`, `stop-opacity` or `flood-opacity` keeps the icon themeable. Keeping the icon multicolor is smaller and is the safe error in ADR-0004.

Gates (src/core): `pnpm verify`, `pnpm determinism:fingerprint`, `pnpm example:check`, `pnpm example:vite:check`, `pnpm site:check`, `pnpm render:check`.

## Acceptance Criteria

- [ ] Failing tests first show #ff000080, rgba(0,0,0,.4) and rgb(0 0 0 / 40%) becoming an opaque currentColor, for fill and for stroke
- [ ] An icon painted with a translucent color keeps its rendered opacity: the alpha moves to the matching opacity attribute, multiplied with an existing one, or the icon stays multicolor
- [ ] The same holds for a translucent stop-color and flood-color, covered by tests
- [ ] An opaque alpha form (#rrggbbff, rgba with alpha 1) is still mono
- [ ] Icons with no translucent color keep byte-identical output
- [ ] If the fix changes a rule of ADR-0004, a new ADR records it
- [ ] A changeset records the fix, the site docs are updated if they describe the color rules involved, and pnpm verify and the other src/core gates pass

## Notes

## Learnings

## Progress Log

- [2027-01-02] Created