---
id: TSK-120
title: Fix: A non-SVG or excluded file with an undecodable name fails the whole build
status: pending
priority: P3
tags: []
created: 2026-12-06
source: report/RPT-026
depends-on: []
---

# Fix: A non-SVG or excluded file with an undecodable name fails the whole build

## Description

From RPT-026. `packages/svgworm/src/core/discover.ts:71-79` rejects any entry with a name that is not valid UTF-8. It does that before the `.svg` extension and `include`/`exclude` filter at `discover.ts:85`, so a stray or excluded non-icon file fails the whole build with `path/invalid-encoding`. That contradicts the comment at `discover.ts:72` and the `exclude` description at `schema.ts:119-122`.

Approach: apply `isSvgName` and `keep` to files using the lossy-decoded name first, and report only the files that remain. Leave undecodable directory names as they are. This changes `src/core`, so run the core gates from `.claude/rules/agent-workflow.md`, starting the work with a failing test.

## Acceptance Criteria

- [ ] A non-.svg file with an undecodable name in a source folder no longer fails build, check or watch
- [ ] A file matched by a source exclude glob (or not matched by include) is never reported as path/invalid-encoding
- [ ] An undecodable .svg name that passes include/exclude still fails with path/invalid-encoding (output contract, ADR-0007)
- [ ] discover.test.ts covers the non-SVG and the excluded cases, skipped where the file system rejects invalid names like the existing test
- [ ] Changeset recorded for svgworm

## Notes

## Learnings

## Progress Log

- [2026-12-06] Created