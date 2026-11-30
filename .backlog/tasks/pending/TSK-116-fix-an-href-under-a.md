---
id: TSK-116
title: Fix: An href under a custom xlink prefix bypasses the external and missing reference checks and ships in the sprite
status: pending
priority: P3
tags: []
created: 2026-11-30
source: report/RPT-022
depends-on: []
---

# Fix: An href under a custom xlink prefix bypasses the external and missing reference checks and ships in the sprite

## Description

From RPT-022. `packages/svgworm/src/core/svg/validate.ts:159`, `:227` and `:263` only recognise `href` and `xlink:href`. Any other prefix bound to the XLink namespace (`l:href`) passes validation, and svgo then rewrites it to `href`, so an external URL or a dangling `#id` ships in the sprite. Reproduction in the report. Breaks `docs/output-contract.md:23` ("Must not contain scripts or external references").

## Acceptance Criteria

- [ ] A failing test first: an icon with <image l:href="https://..."> under xmlns:l="http://www.w3.org/1999/xlink" fails with svg/external-reference
- [ ] <use l:href="#missing"> fails with svg/missing-reference
- [ ] <set> or <animate> with attributeName="l:href" fails with svg/forbidden-attribute
- [ ] validate.ts matches link attributes by XLink namespace or local name href, not only the literal xlink:href spelling
- [ ] Fixture and LICENSES.md updated if a fixture is added; changeset recorded; pnpm verify passes

## Notes

## Learnings

## Progress Log

- [2026-11-30] Created