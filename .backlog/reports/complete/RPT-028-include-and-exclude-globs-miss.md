---
id: RPT-028
title: include and exclude globs miss a file whose name is NFD on disk, so an excluded icon is still built
type: bug
severity: medium
status: triaged
created: 2026-12-18
triaged: 2026-12-18
task-id: TSK-122
---

## What happens

`include` and `exclude` globs are matched against the raw on-disk path, but icon names are derived from the NFC form. A file whose name is stored in NFD (a decomposed accent, as macOS HFS+ writes it or as a file copied from such a disk keeps it) never matches a glob written in NFC, which is how every editor writes `svgworm.config.json`.

- An `include` silently drops the icon (exit 0, no warning).
- An `exclude` silently keeps the icon: an excluded icon lands in the sprite, the manifest and `IconName`.

The same config gives a different icon set depending on how the file system stored the name, which breaks principle 2 (deterministic output across OSes) and principle 5 (no silent change).

## Where

- `packages/svgworm/src/core/discover.ts:52`: `posix.matchesGlob(path, glob)` gets the raw path.
- `packages/svgworm/src/core/discover.ts:85`: `out.keep(entryRelative)` passes the undecoded-form `entryRelative`, never NFC-normalized.
- `packages/svgworm/src/core/naming.ts:52`: naming normalizes the same path to NFC, so the name is `café` while the filter saw `cafe\u0301.svg`.
- `packages/svgworm/src/core/discover.ts:46-47` says the globs match the naming input; ADR-0008 (line 236) and `.claude/rules/architecture.md` require Unicode normalization before deriving anything from a path.

## Reproduction (Linux, main 2783ee5, built CLI)

`icons/` holds `cafe\u0301.svg` (bytes `c a f e 314 201 . s v g`, NFD) and `plain.svg`, both a copy of a valid fixture. `svgworm build --json` with three configs:

```
{"sources":["icons"]}
  exit=0 {"ok":true,"names":["café","plain"],"warnings":[]}
{"sources":[{"dir":"icons","include":["café.svg","plain.svg"]}]}   (NFC café)
  exit=0 {"ok":true,"names":["plain"],"warnings":[]}
{"sources":[{"dir":"icons","exclude":["café.svg"]}]}               (NFC café)
  exit=0 {"ok":true,"names":["café","plain"],"warnings":[]}
```

The control shows naming already folds NFD to NFC; only the filter differs.

## Expected

Normalize the relative path to NFC before glob matching (and the glob too, so an NFD glob also matches), so `include` and `exclude` select the same files as the names they produce.
