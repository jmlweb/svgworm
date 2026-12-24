---
id: TSK-123
title: Fix: A second root element in an SVG skips validation and is written into the sprite, which breaks the whole sprite
status: complete
priority: P2
tags: []
created: 2026-12-21
source: report/RPT-029
depends-on: []
started: 2026-12-24
completed: 2026-12-24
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

- LRN-078: svgo's parser accepts nodes next to the root element; never slice its serialized output
## Progress Log

- [2026-12-21] Created
- [2026-12-24] Started
- [2026-12-24] criterion 1 — evidence: pnpm vitest run transform.test.ts build.test.ts before the fix → 7 failed, 36 passed; a second top-level element returned ok: true with unbalanced markup (2026-12-24)
- [2026-12-24] criterion 2 — evidence: build.test.ts 'writes nothing when a file has a second root element' passes, and the RPT-029 reproduction through the CLI → svg/invalid-xml, exit 1, no output folder (2026-12-24)
- [2026-12-24] criterion 3 — evidence: pnpm verify → transform.test.ts cases for a trailing <svg/>, a trailing <g/>, an onload handler and an external href pass (2026-12-24)
- [2026-12-24] criterion 4 — evidence: sliceInner is removed; the children of the root are serialized directly. The transform.test.ts case with an <?xml-stylesheet?> next to the root failed before and passes now, and no output snapshot changed (2026-12-24)
- [2026-12-24] criterion 5 — evidence: .changeset/reject-second-root.md added; no new code, and the svg/invalid-xml row in troubleshooting.md now covers this case (2026-12-24)
- [2026-12-24] criterion 6 — evidence: pnpm verify → exit 0, 990 tests passed; pnpm determinism:fingerprint, example:check, example:vite:check, site:check, typecheck:ts7 → exit 0. Also render:check → chromium and firefox 57 pass, 0 fail; WebKit did not launch on this host (missing system libraries), left to CI (2026-12-24)
- [2026-12-24] Completed