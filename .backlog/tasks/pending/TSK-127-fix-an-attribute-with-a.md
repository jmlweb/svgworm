---
id: TSK-127
title: Fix: An attribute with a custom namespace prefix leaves the sprite not well-formed, so the icons after it render blank
status: pending
priority: P2
tags: []
created: 2026-12-27
source: report/RPT-033
depends-on: []
---

# Fix: An attribute with a custom namespace prefix leaves the sprite not well-formed, so the icons after it render blank

## Description

From RPT-033. `isRootOnly` (`packages/svgworm/src/core/svg/transform.ts:66-71`) drops every `xmlns:*` declaration of the root, but the prefixed attributes and elements inside the icon stay. The sprite then has an unbound prefix and the browser stops at it, so later icons render blank too.

PR #63 (TSK-123) edits the same function in `transform.ts`. Start from a main that contains it.

Gates (src/core): `pnpm verify`, `pnpm determinism:fingerprint`, `pnpm example:check`, `pnpm example:vite:check`, `pnpm site:check`, `pnpm render:check`. Start with a failing test. The change is user-facing, so it needs a changeset.

## Acceptance Criteria

- [ ] A failing test first shows an icon with a root xmlns:svgjs declaration and a svgjs:id attribute leaving an unbound prefix in the sprite
- [ ] No sprite or stack contains an unbound namespace prefix: foreign-namespace attributes are dropped, on the root and on its descendants
- [ ] A prefixed element is normalized when its prefix is bound to the SVG namespace, and otherwise dropped or rejected with a diagnostic; tests cover both cases
- [ ] A test checks that a valid icon sorted after the affected icon still parses and renders
- [ ] Icons without custom prefixes keep byte-identical output
- [ ] A changeset records the fix, and pnpm verify and the other src/core gates pass

## Notes

## Learnings

## Progress Log

- [2026-12-27] Created