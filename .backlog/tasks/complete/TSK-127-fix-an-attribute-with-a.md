---
id: TSK-127
title: Fix: An attribute with a custom namespace prefix leaves the sprite not well-formed, so the icons after it render blank
status: complete
priority: P2
tags: []
created: 2026-12-27
source: report/RPT-033
depends-on: []
started: 2026-12-30
completed: 2026-12-30
---

# Fix: An attribute with a custom namespace prefix leaves the sprite not well-formed, so the icons after it render blank

## Description

From RPT-033. `isRootOnly` (`packages/svgworm/src/core/svg/transform.ts:66-71`) drops every `xmlns:*` declaration of the root, but the prefixed attributes and elements inside the icon stay. The sprite then has an unbound prefix and the browser stops at it, so later icons render blank too.

PR #63 (TSK-123) edits the same function in `transform.ts`. Start from a main that contains it.

Gates (src/core): `pnpm verify`, `pnpm determinism:fingerprint`, `pnpm example:check`, `pnpm example:vite:check`, `pnpm site:check`, `pnpm render:check`. Start with a failing test. The change is user-facing, so it needs a changeset.

## Acceptance Criteria

- [x] A failing test first shows an icon with a root xmlns:svgjs declaration and a svgjs:id attribute leaving an unbound prefix in the sprite
- [x] No sprite or stack contains an unbound namespace prefix: foreign-namespace attributes are dropped, on the root and on its descendants
- [x] A prefixed element is normalized when its prefix is bound to the SVG namespace, and otherwise dropped or rejected with a diagnostic; tests cover both cases
- [x] A test checks that a valid icon sorted after the affected icon still parses and renders
- [x] Icons without custom prefixes keep byte-identical output
- [x] A changeset records the fix, and pnpm verify and the other src/core gates pass

## Notes

## Learnings

- LRN-078: svgo's removeXlink leaves xlink attributes on legacy elements and mishandles a rebound prefix
- LRN-079: Run the WebKit render check without sudo by adding the missing libraries to its own folder
## Progress Log

- [2026-12-27] Created
- [2026-12-30] Started
- [2026-12-30] criterion 1 — evidence: pnpm vitest run namespaces.test.ts before the fix → 15 failed, 2 passed; the sprite with a root xmlns:svgjs and svgjs:id did not parse (unbound prefix) (2026-12-30)
- [2026-12-30] criterion 2 — evidence: pnpm vitest run namespaces.test.ts → attributes on the root and on children are dropped, sprite and stack parse with svgo's namespace-aware parser, and xlink leftovers on <filter> are gone (2026-12-30)
- [2026-12-30] criterion 3 — evidence: pnpm vitest run namespaces.test.ts → <s:path> and <s:svg> bound to SVG give the bytes of the plain icon; <f:g> is dropped with its content; a prefixed script is still rejected with svg/forbidden-element (2026-12-30)
- [2026-12-30] criterion 4 — evidence: namespaces.test.ts 'keeps the icons after the affected one parseable' passes, and pnpm render:check with the new fixture namespaces/custom-prefix → chromium, firefox and webkit 59 pass, 0 fail each, including the icons sorted after it (2026-12-30)
- [2026-12-30] criterion 5 — evidence: pnpm determinism:fingerprint before and after the fix, before adding the fixture → identical; old and new transform compared on 7209 local SVGs → 7208 identical results, 1 differs only in the text of an error (2026-12-30)
- [2026-12-30] criterion 6 — evidence: pnpm verify → exit 0, 1013 tests passed; typecheck:ts7, determinism:fingerprint, example:check, example:vite:check, site:check, render:check → exit 0; .changeset/custom-namespace-prefix.md added (2026-12-30)
- [2026-12-30] Completed