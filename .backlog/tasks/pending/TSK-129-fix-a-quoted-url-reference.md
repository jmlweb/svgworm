---
id: TSK-129
title: Fix: A quoted url reference to an id with a space or parenthesis is not renamed, so the paint is lost
status: pending
priority: P3
tags: []
created: 2026-12-27
source: report/RPT-035
depends-on: []
---

# Fix: A quoted url reference to an id with a space or parenthesis is not renamed, so the paint is lost

## Description

From RPT-035. Three patterns stop at whitespace or a parenthesis even inside quotes: `packages/svgworm/src/core/svg/ids.ts:11`, `packages/svgworm/src/core/svg/validate.ts:119` and `packages/svgworm/src/core/svg/tree.ts:150-151`. The id is renamed and its reference is not, or the gradient is not recognized at all.

Gates (src/core): `pnpm verify`, `pnpm determinism:fingerprint`, `pnpm example:check`, `pnpm example:vite:check`, `pnpm site:check`, `pnpm render:check`. Start with a failing test. The change is user-facing, so it needs a changeset.

## Acceptance Criteria

- [ ] Failing tests first show fill="url('#My Grad')" keeping its old id after renameIds, and a gradient with id g(1) being classified mono
- [ ] A quoted reference is read up to its closing quote in renameIds, findMissingReferences and parseUrlId, preferably through one shared pattern
- [ ] Both reproduction icons keep their gradient and are delivered through the stack
- [ ] A quoted reference to an undefined id that contains a space fails with svg/missing-reference
- [ ] Icons whose ids have no space or parenthesis keep byte-identical output
- [ ] A changeset records the fix, and pnpm verify and the other src/core gates pass

## Notes

## Learnings

## Progress Log

- [2026-12-27] Created