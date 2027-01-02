---
id: TSK-123
title: Fix: A second root element in an SVG skips validation and is written into the sprite, which breaks the whole sprite
status: complete
priority: P2
tags: []
created: 2026-12-21
source: report/RPT-029
depends-on: []
started: 2027-01-02
completed: 2027-01-02
---

# Fix: A second root element in an SVG skips validation and is written into the sprite, which breaks the whole sprite

## Description

From RPT-029 (security, high). `validateTree` checks only the first top-level element (`packages/svgworm/src/core/svg/validate.ts:195`, via `getDocumentElement` in `svg/tree.ts:104`), while `sliceInner` (`svg/transform.ts:75`) cuts fixed-length tags off the serialized document. A second root therefore reaches the sprite unvalidated and leaves unbalanced tags, so the sprite is not well-formed and every icon in it breaks. Reproduction and observed output in the report.

Fix at the boundary: reject a document with more than one element child of the root in `validateTree` (or in `parseSvgTree`), before any transform.

## Acceptance Criteria

- [x] A failing test first reproduces the bug: an SVG with a second top-level element builds today
- [x] An SVG whose document has more than one top-level element fails with a diagnostic (svg/invalid-xml or a new documented code) and nothing is written
- [x] Tests cover a trailing <svg/>, a trailing <g/>, and a second root carrying an on* handler or an external href
- [x] sliceInner in packages/svgworm/src/core/svg/transform.ts no longer depends on the document having exactly one root
- [x] A changeset records the fix, and docs listing error codes are updated if a new code is added
- [x] Gates for src/core changes pass: pnpm verify, pnpm determinism:fingerprint, example checks, site check

## Notes

## Learnings

- LRN-078: svgo's parser accepts several root elements, so svgworm must reject them
## Progress Log

- [2026-12-21] Created
- [2027-01-02] Started
- [2027-01-02] criterion 1 — evidence: pnpm exec vitest run transform.test.ts build.test.ts before the fix → 6 new tests failed, transformIcon returned ok: true with unbalanced inner markup (2027-01-02)
- [2027-01-02] criterion 2 — evidence: same tests after the fix → pass; built CLI on the RPT-029 file → exit 1, svg/invalid-xml, no output folder created (2027-01-02)
- [2027-01-02] criterion 3 — evidence: vitest transform.test.ts → trailing <svg/>, trailing <g/>, second root with onload, second root with external href all rejected (2027-01-02)
- [2027-01-02] criterion 4 — evidence: sliceInner removed, unwrapDocumentElement serializes only the children of the first root; vitest tree.test.ts → pass with a second root and a prolog (2027-01-02)
- [2027-01-02] criterion 5 — evidence: .changeset/second-root-element.md added (patch); no new code, svg/invalid-xml row in troubleshooting.md now covers this case (2027-01-02)
- [2027-01-02] criterion 6 — evidence: pnpm verify, determinism:fingerprint, example:check, example:vite:check, site:check → exit 0; fingerprint identical to main (2027-01-02)
- [2027-01-02] pnpm render:check not run locally (Playwright browsers not installed); CI runs it, and the compiled fixture output is byte-identical to main
- [2027-01-02] Completed