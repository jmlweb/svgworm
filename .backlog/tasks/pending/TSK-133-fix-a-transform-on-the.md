---
id: TSK-133
title: Fix: A transform on the root svg moves the icon out of its box, so it renders blank or misplaced
status: pending
priority: P3
tags: []
created: 2027-01-02
source: report/RPT-039
depends-on: []
---

# Fix: A transform on the root svg moves the icon out of its box, so it renders blank or misplaced

## Description

From RPT-039. `isRootOnly` (`packages/svgworm/src/core/svg/transform.ts:67-71`) keeps a root `transform`, so it lands on the `<symbol>` or nested `<svg>`. The default origin there is 0,0, not the center of the box as on a standalone `<svg>`, so the icon leaves the viewBox.

Moving the transform to a `<g>` around the children, with its origin at the center of the viewBox, is the first option to test. `dropNoopClips` runs on the same tree and treats a transformed ancestor differently, so check the order.

Open PR #69 (TSK-127) edits `transform.ts` too. Start from a main that contains it if it has merged.

Gates (src/core): `pnpm verify`, `pnpm determinism:fingerprint`, `pnpm example:check`, `pnpm example:vite:check`, `pnpm site:check`, `pnpm render:check`.

## Acceptance Criteria

- [ ] Failing tests first show a root transform copied unchanged to the symbol, and to the nested svg of the stack for an icon with a gradient
- [ ] An icon with rotate(180), rotate(45) or a mirroring matrix on the root renders like its source in both files, or the build reports the root transform with a diagnostic and writes nothing
- [ ] The handling of a viewBox that does not start at 0,0 and of a root transform-origin is covered by tests, or rejected with a diagnostic
- [ ] A root transform fixture is in the render matrix, and pnpm render:check passes for it in Chromium, Firefox and WebKit
- [ ] Icons with no transform on the root keep byte-identical output
- [ ] The output contract says how a root transform is handled, a changeset records the fix, and pnpm verify and the other src/core gates pass

## Notes

## Learnings

## Progress Log

- [2027-01-02] Created