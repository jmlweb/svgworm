---
id: TSK-120
title: Fix: A non-SVG or excluded file with an undecodable name fails the whole build
status: complete
priority: P3
tags: []
created: 2026-12-06
source: report/RPT-026
depends-on: []
started: 2026-12-18
completed: 2026-12-18
---

# Fix: A non-SVG or excluded file with an undecodable name fails the whole build

## Description

From RPT-026. `packages/svgworm/src/core/discover.ts:71-79` rejects any entry with a name that is not valid UTF-8. It does that before the `.svg` extension and `include`/`exclude` filter at `discover.ts:85`, so a stray or excluded non-icon file fails the whole build with `path/invalid-encoding`. That contradicts the comment at `discover.ts:72` and the `exclude` description at `schema.ts:119-122`.

Approach: apply `isSvgName` and `keep` to files using the lossy-decoded name first, and report only the files that remain. Leave undecodable directory names as they are. This changes `src/core`, so run the core gates from `.claude/rules/agent-workflow.md`, starting the work with a failing test.

## Acceptance Criteria

- [x] A non-.svg file with an undecodable name in a source folder no longer fails build, check or watch
- [x] A file matched by a source exclude glob (or not matched by include) is never reported as path/invalid-encoding
- [x] An undecodable .svg name that passes include/exclude still fails with path/invalid-encoding (output contract, ADR-0007)
- [x] discover.test.ts covers the non-SVG and the excluded cases, skipped where the file system rejects invalid names like the existing test
- [x] Changeset recorded for svgworm

## Notes

## Learnings

- LRN-076: Stat an undecodable file name through a Buffer path, not the lossy string
## Progress Log

- [2026-12-06] Created
- [2026-12-18] Started
- [2026-12-18] criterion 1 — evidence: pnpm exec vitest run src/core/discover.test.ts → 'ignores a non-.svg file with a name that is not valid UTF-8' passes (failed before the fix); build and check reach discovery through compileFromDisk (build.ts:82), watch through build (watch.ts:97/134/165) (2026-12-18)
- [2026-12-18] criterion 2 — evidence: pnpm exec vitest run src/core/discover.test.ts → 'ignores an excluded file with a name that is not valid UTF-8' passes for an exclude glob and for a non-matching include (failed before the fix) (2026-12-18)
- [2026-12-18] criterion 3 — evidence: pnpm exec vitest run src/core/discover.test.ts → 'still reports an undecodable .svg name that include and exclude keep' and the existing invalid UTF-8 test pass with path/invalid-encoding (2026-12-18)
- [2026-12-18] criterion 4 — evidence: discover.test.ts has the non-SVG and excluded cases, each calling context.skip() when writeFile rejects the invalid name; 13/13 pass on Linux (2026-12-18)
- [2026-12-18] criterion 5 — evidence: .changeset/discover-undecodable-non-icons.md, svgworm patch (2026-12-18). Gates: pnpm verify → exit 0 (978 passed, 6 skipped); determinism:fingerprint, example:check, example:vite:check, site:check → pass; render:check → chromium and firefox 57 pass 0 fail, webkit cannot launch on this host (missing libevent/libavif), matrix.json unchanged (2026-12-18)
- [2026-12-18] Completed