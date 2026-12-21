---
id: TSK-123
title: Fix: A second root element in an SVG skips validation and is written into the sprite, which breaks the whole sprite
status: pending
priority: P2
tags: []
created: 2026-12-21
source: report/RPT-029
depends-on: []
---

# Fix: A second root element in an SVG skips validation and is written into the sprite, which breaks the whole sprite

## Description

From RPT-029 (security, high). `validateTree` checks only the first top-level element (`packages/svgworm/src/core/svg/validate.ts:195`, via `getDocumentElement` in `svg/tree.ts:104`), while `sliceInner` (`svg/transform.ts:75`) cuts fixed-length tags off the serialized document. A second root therefore reaches the sprite unvalidated and leaves unbalanced tags, so the sprite is not well-formed and every icon in it breaks. Reproduction and observed output in the report.

Fix at the boundary: reject a document with more than one element child of the root in `validateTree` (or in `parseSvgTree`), before any transform.

## Acceptance Criteria

- [ ] A failing test first reproduces the bug: an SVG with a second top-level element builds today
- [ ] An SVG whose document has more than one top-level element fails with a diagnostic (svg/invalid-xml or a new documented code) and nothing is written
- [ ] Tests cover a trailing <svg/>, a trailing <g/>, and a second root carrying an on* handler or an external href
- [ ] sliceInner in packages/svgworm/src/core/svg/transform.ts no longer depends on the document having exactly one root
- [ ] A changeset records the fix, and docs listing error codes are updated if a new code is added
- [ ] Gates for src/core changes pass: pnpm verify, pnpm determinism:fingerprint, example checks, site check

## Notes

## Learnings

## Progress Log

- [2026-12-21] Created