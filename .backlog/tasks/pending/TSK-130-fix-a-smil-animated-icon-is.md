---
id: TSK-130
title: Fix: A SMIL-animated icon is frozen on its static frame or blank, because it is delivered through an external use
status: pending
priority: P3
tags: []
created: 2026-12-30
source: report/RPT-036
depends-on: []
---

# Fix: A SMIL-animated icon is frozen on its static frame or blank, because it is delivered through an external use

## Description

From RPT-036. Two causes: `toDelivery` (`packages/svgworm/src/core/svg/references.ts:45`) sends animated icons to the external `<use>` sprite, where Chrome does not run SMIL, and svgo's `removeHiddenElems` (through `preset-default`, `packages/svgworm/src/core/svg/optimize.ts:34`) deletes shapes that start hidden. Fixing only the second one still leaves the icon blank in Chrome.

The stack file animates in Chrome as `<img>` and as a mask, so moving animated icons to the stack is the first option to test. It changes the delivery rule of the output contract, so it needs an ADR.

Gates (src/core): `pnpm verify`, `pnpm determinism:fingerprint`, `pnpm example:check`, `pnpm example:vite:check`, `pnpm site:check`, `pnpm render:check`.

## Acceptance Criteria

- [ ] Failing tests first show an animated icon getting delivery use, and a shape with opacity="0", display="none" or visibility="hidden" being deleted although an animate or set child reveals it
- [ ] A browser check records whether SMIL runs through an external use, the stack as img, the stack as mask and the inject loader in Chromium, Firefox and WebKit
- [ ] An ADR states how animated icons are handled (stack delivery, a warning or an error) and which part of ADR-0013 or ADR-0006 it changes
- [ ] An animated icon either animates in its delivery form or the build reports a diagnostic; it never ships frozen or blank silently
- [ ] No shape that an animation reveals is deleted by the optimizer, and icons without animation keep byte-identical output
- [ ] render:check covers the animation fixtures with a check that fails when the icon does not animate, or the task log states why it cannot
- [ ] The output contract, the site docs and llms.txt match the behaviour, and a changeset records the fix
- [ ] pnpm verify and the other src/core gates pass

## Notes

## Learnings

## Progress Log

- [2026-12-30] Created
- [2026-12-30] Line reference in the description: toDelivery is at references.ts:39-45 on main 65cf555.