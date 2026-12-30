---
id: RPT-038
title: watch ignores a folder with a dot in its name being moved out, so its icons stay in the sprite
type: bug
severity: low
status: triaged
created: 2026-12-30
triaged: 2026-12-30
task-id: TSK-132
---

## What happens

`mayHoldIcons` (`packages/svgworm/src/core/watch.ts:54-59`) treats any changed name that contains a dot and does not end in `.svg` as a file that cannot matter. A folder called `set.old` or `v1.5` fails that test. When such a folder is moved out of the source folder, its own name is the only event `fs.watch` sends, so there is no rebuild. The removed icons stay in the sprite, the manifest and `IconName` until another change happens.

`cli.md:257` says that `svgworm watch` rebuilds after each change in a source folder. The Vite plugin uses the same `watch`, so `vite dev` should be affected too (not run).

## Reproduction (main 65cf555, after `pnpm build`; Linux, Node 25.8.0)

```sh
S='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M2 2h20v20H2z"/></svg>'
mkdir -p /tmp/repro/icons/set.old /tmp/repro/out && cd /tmp/repro
echo "$S" > icons/a.svg; echo "$S" > icons/set.old/c.svg
timeout 7 node <repo>/packages/svgworm/dist/cli/main.js watch > log.txt 2>&1 &
sleep 2; mv icons/set.old out/; sleep 3
jq -c '.icons | keys' svgworm/manifest.json
node <repo>/packages/svgworm/dist/cli/main.js check
```

Observed: the manifest still has `["a","set-old/c"]` 3 seconds after the move, and `check` reports `output is stale (5 file(s)); icons removed: set-old/c`.

Control: the same steps with a folder called `plain` give `["a"]`, and `check` passes. Moving a dotted folder in, or renaming it inside the source folder, does rebuild on Linux, because the files inside it send their own events.

## Expected

Moving any non-hidden folder out of a source folder triggers a rebuild, whatever its name.
