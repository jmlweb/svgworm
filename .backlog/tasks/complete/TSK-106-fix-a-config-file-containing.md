---
id: TSK-106
title: Fix: A config file containing JSON null is accepted as an empty config
status: complete
priority: P4
tags: []
created: 2026-11-03
source: report/RPT-012
depends-on: []
started: 2026-12-27
completed: 2026-12-27
---

# Fix: A config file containing JSON null is accepted as an empty config

## Description

`loadConfig` (`packages/svgworm/src/core/config/resolve.ts:240-243`) uses `fromFile ?? { ...overrides }`, so a file containing `null` skips zod and the build runs on defaults (exit 0), while `42` or `[]` exit 2. Distinguish "file missing" (`undefined`) from "file is null" so null reaches `configSchema`. Core config change: write the failing test first. See RPT-012.

## Acceptance Criteria

- [x] A test in resolve.test.ts loads a config file containing null and expects a ConfigError
- [x] svgworm build with a null svgworm.config.json exits 2 with Invalid configuration
- [x] Non-object configs (42, [], false) still exit 2 and object configs behave as before
- [x] A changeset records the fix

## Notes

## Learnings

## Progress Log

- [2026-11-03] Created
- [2026-12-27] Started
- [2026-12-27] criterion 1 — evidence: pnpm verify → resolve.test.ts 'with a config file containing null' passes (failed before the fix) (2026-12-27)
- [2026-12-27] criterion 2 — evidence: node packages/svgworm/dist/cli/main.js build with a null config → 'Invalid configuration', exit 2; same case in run.test.ts (2026-12-27)
- [2026-12-27] criterion 3 — evidence: built CLI with 42, [], false → exit 2, {} → exit 0; pnpm verify → 1001 passed, 6 skipped, existing object-config tests unchanged (2026-12-27)
- [2026-12-27] criterion 4 — evidence: .changeset/config-null-file.md → patch for svgworm (2026-12-27)
- [2026-12-27] Completed