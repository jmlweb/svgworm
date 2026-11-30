---
id: TSK-105
title: Fix: CLI help still says --cdn-url is React and Astro only after TSK-099
status: complete
priority: P4
tags: []
created: 2026-11-03
source: report/RPT-011
depends-on: []
started: 2026-11-30
completed: 2026-11-30
---

# Fix: CLI help still says --cdn-url is React and Astro only after TSK-099

## Description

`packages/svgworm/src/cli/help.ts:45-46` still says `--cdn-url` is "React and Astro only", but TSK-099 / ADR-0036 made `init --cdn-url` write `SvgwormLoader.vue` and `SvgwormLoader.svelte`. Update the help line; `src/cli` only, so gate with `pnpm verify`. See RPT-011 for the reproduction.

## Acceptance Criteria

- [x] svgworm --help describes --cdn-url as working for React, Astro, Vue and Svelte, matching apps/site/src/content/docs/cli.md
- [x] A help test or snapshot fails if the line says React and Astro only again
- [x] A changeset records the help text change

## Notes

## Learnings

## Progress Log

- [2026-11-03] Created
- [2026-11-30] Started
- [2026-11-30] criterion 1 — evidence: node packages/svgworm/dist/cli/main.js --help → '--cdn-url ... React, Astro, Vue and Svelte (writes the loader wiring)', matching apps/site/src/content/docs/cli.md (2026-11-30)
- [2026-11-30] criterion 2 — evidence: pnpm exec vitest run src/cli/run.test.ts -t TSK-105 → failed before the help.ts change, passes after; pnpm verify → 965 passed (2026-11-30)
- [2026-11-30] criterion 3 — evidence: .changeset/cdn-url-help-all-frameworks.md (svgworm patch) (2026-11-30)
- [2026-11-30] Completed