---
id: TSK-128
title: Fix: An external URL in an unclosed url( or in image-set() passes validation and ships in the sprite
status: pending
priority: P3
tags: []
created: 2026-12-27
source: report/RPT-034
depends-on: []
---

# Fix: An external URL in an unclosed url( or in image-set() passes validation and ships in the sprite

## Description

From RPT-034. `URL_FUNCTION` (`packages/svgworm/src/core/svg/validate.ts:33`) matches only a closed `url(…)`, and `findExternalUrls` (`validate.ts:103`) does not know `image-set()`. Chrome requests the URL in both cases, which breaks the "no external references" rule of the output contract.

Gates (src/core): `pnpm verify`, `pnpm determinism:fingerprint`, `pnpm example:check`, `pnpm example:vite:check`, `pnpm site:check`, `pnpm render:check`. Start with a failing test. The change is user-facing, so it needs a changeset.

## Acceptance Criteria

- [ ] Failing tests first show mask="url(https://host/x.svg#m", the same with an unclosed quote, and image-set("https://host/x.png" 1x) passing validateTree
- [ ] Each of those fails with svg/external-reference and nothing is written, in an attribute and in a style declaration
- [ ] Internal references and raster data: URLs in the same forms are still accepted
- [ ] The inject loader cleanup in packages/svgworm/src/core/emit/loader.ts handles image-set() with an external string, or the task log states why it does not need to
- [ ] A changeset records the fix, and pnpm verify and the other src/core gates pass

## Notes

## Learnings

## Progress Log

- [2026-12-27] Created