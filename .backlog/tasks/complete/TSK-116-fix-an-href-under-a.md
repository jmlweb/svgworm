---
id: TSK-116
title: Fix: An href under a custom xlink prefix bypasses the external and missing reference checks and ships in the sprite
status: complete
priority: P3
tags: []
created: 2026-11-30
source: report/RPT-022
depends-on: []
started: 2026-12-03
completed: 2026-12-03
---

# Fix: An href under a custom xlink prefix bypasses the external and missing reference checks and ships in the sprite

## Description

From RPT-022. `packages/svgworm/src/core/svg/validate.ts:159`, `:227` and `:263` only recognise `href` and `xlink:href`. Any other prefix bound to the XLink namespace (`l:href`) passes validation, and svgo then rewrites it to `href`, so an external URL or a dangling `#id` ships in the sprite. Reproduction in the report. Breaks `docs/output-contract.md:23` ("Must not contain scripts or external references").

## Acceptance Criteria

- [x] A failing test first: an icon with <image l:href="https://..."> under xmlns:l="http://www.w3.org/1999/xlink" fails with svg/external-reference
- [x] <use l:href="#missing"> fails with svg/missing-reference
- [x] <set> or <animate> with attributeName="l:href" fails with svg/forbidden-attribute
- [x] validate.ts matches link attributes by XLink namespace or local name href, not only the literal xlink:href spelling
- [x] Fixture and LICENSES.md updated if a fixture is added; changeset recorded; pnpm verify passes

## Notes

## Learnings

- LRN-073: Match XLink href by local name, not the xlink: prefix
## Progress Log

- [2026-11-30] Created
- [2026-12-03] Started
- [2026-12-03] criterion 1 — evidence: new tree.test.ts and transform.test.ts cases for <image l:href="https://..."> failed before the fix (5 + 2 failing), pnpm --filter svgworm exec vitest run → 774 passed, error svg/external-reference (2026-12-03)
- [2026-12-03] criterion 2 — evidence: <use l:href="#missing"> in tree.test.ts and transform.test.ts → svg/missing-reference; vitest → pass (2026-12-03)
- [2026-12-03] criterion 3 — evidence: <set> and <animate> with attributeName="l:href" in tree.test.ts → svg/forbidden-attribute; vitest → pass (2026-12-03)
- [2026-12-03] criterion 4 — evidence: validate.ts uses isLinkAttribute (local name href, any prefix) at all three sites; internal l:href="#a" still compiles (transform.test.ts) (2026-12-03)
- [2026-12-03] criterion 5 — evidence: no fixture added (inline test SVGs), so LICENSES.md unchanged; .changeset/custom-xlink-prefix-href.md added; pnpm verify → exit 0; pnpm determinism:fingerprint → runs, fixture output unchanged (2026-12-03)
- [2026-12-03] Completed