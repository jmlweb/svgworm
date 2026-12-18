---
id: TSK-122
title: Fix: include and exclude globs miss a file whose name is NFD on disk, so an excluded icon is still built
status: pending
priority: P3
tags: []
created: 2026-12-18
source: report/RPT-028
depends-on: []
---

# Fix: include and exclude globs miss a file whose name is NFD on disk, so an excluded icon is still built

## Description

`include` and `exclude` (ADR-0020) match the raw on-disk path in `packages/svgworm/src/core/discover.ts:52` and `:85`, while naming (`naming.ts:52`) uses its NFC form. An NFD file name never matches an NFC glob: `include` silently drops the icon and `exclude` silently keeps it. Reproduction and observed output are in RPT-028.

Fix at the narrowest layer: NFC-normalize the path (and each glob) inside `toFilter` in `discover.ts`. This touches `src/core`, so run the core gates from `.claude/rules/agent-workflow.md`.

## Acceptance Criteria

- [ ] A failing test first: a source with an NFD-named file (cafe\u0301.svg) and an NFC include glob keeps the icon, and an NFC exclude glob drops it
- [ ] discover.ts matches include and exclude against the NFC-normalized relative path, with the globs NFC-normalized too
- [ ] The watcher and check select the same files as build for NFD names
- [ ] pnpm verify and pnpm determinism:fingerprint pass
- [ ] A changeset records the fix

## Notes

## Learnings

## Progress Log

- [2026-12-18] Created