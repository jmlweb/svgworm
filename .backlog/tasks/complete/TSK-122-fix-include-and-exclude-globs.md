---
id: TSK-122
title: Fix: include and exclude globs miss a file whose name is NFD on disk, so an excluded icon is still built
status: complete
priority: P3
tags: []
created: 2026-12-18
source: report/RPT-028
depends-on: []
started: 2026-12-21
completed: 2026-12-21
---

# Fix: include and exclude globs miss a file whose name is NFD on disk, so an excluded icon is still built

## Description

`include` and `exclude` (ADR-0020) match the raw on-disk path in `packages/svgworm/src/core/discover.ts:52` and `:85`, while naming (`naming.ts:52`) uses its NFC form. An NFD file name never matches an NFC glob: `include` silently drops the icon and `exclude` silently keeps it. Reproduction and observed output are in RPT-028.

Fix at the narrowest layer: NFC-normalize the path (and each glob) inside `toFilter` in `discover.ts`. This touches `src/core`, so run the core gates from `.claude/rules/agent-workflow.md`.

## Acceptance Criteria

- [x] A failing test first: a source with an NFD-named file (cafe\u0301.svg) and an NFC include glob keeps the icon, and an NFC exclude glob drops it
- [x] discover.ts matches include and exclude against the NFC-normalized relative path, with the globs NFC-normalized too
- [x] The watcher and check select the same files as build for NFD names
- [x] pnpm verify and pnpm determinism:fingerprint pass
- [x] A changeset records the fix

## Notes

## Learnings

- LRN-077: path.matchesGlob compares code units, so NFD file names miss NFC globs
## Progress Log

- [2026-12-18] Created
- [2026-12-21] Started
- [2026-12-21] criterion 1 — evidence: pnpm --filter svgworm exec vitest run src/core/discover.test.ts before the fix → 2 failed (NFD file vs NFC include/exclude, NFC file vs NFD glob); after → 15 passed (2026-12-21)
- [2026-12-21] criterion 2 — evidence: toFilter in discover.ts NFC-normalizes each include/exclude glob once and the relative path per call; discover.test.ts → 15 passed (2026-12-21)
- [2026-12-21] criterion 3 — evidence: check and watch both reach discoverSvgFiles through build/compileFromDisk; new tests in check.test.ts and watch.test.ts failed before the fix and pass after (vitest check/watch/discover → 32 passed) (2026-12-21)
- [2026-12-21] criterion 4 — evidence: pnpm verify → exit 0; pnpm determinism:fingerprint → exit 0; also example:check, example:vite:check, site:check → exit 0; render:check chromium/firefox 57 pass, webkit cannot launch locally (missing system libs), left to CI (2026-12-21)
- [2026-12-21] criterion 5 — evidence: .changeset/discover-nfc-globs.md (svgworm patch) (2026-12-21)
- [2026-12-21] Completed