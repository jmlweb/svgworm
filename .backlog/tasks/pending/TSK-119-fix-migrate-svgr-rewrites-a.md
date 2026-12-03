---
id: TSK-119
title: Fix: migrate svgr rewrites a file that also has unconvertible imports, although the docs and ADR-0035 say that file is not touched
status: pending
priority: P4
tags: []
created: 2026-12-03
source: report/RPT-024
depends-on: []
---

# Fix: migrate svgr rewrites a file that also has unconvertible imports, although the docs and ADR-0035 say that file is not touched

## Description

From RPT-024. `packages/svgworm/src/cli/migrate/svgr.ts:594` only skips a file when nothing converts; `migrate-from-svgr.md:63` and accepted ADR-0035 say a file with a skipped import is not touched. See the report for the reproduction.

## Acceptance Criteria

- [ ] The maintainer decides: leave a file with any skipped import untouched, or keep the partial rewrite
- [ ] If untouched: svgr.ts returns the file unchanged when any import in it is skipped, and the test at svgr.test.ts:262 is updated first
- [ ] If partial rewrite is kept: a superseding ADR replaces ADR-0035 contract wording and migrate-from-svgr.md is corrected
- [ ] pnpm verify passes; a changeset is recorded if behaviour changes

## Notes

## Learnings

## Progress Log

- [2026-12-03] Created