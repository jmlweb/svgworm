---
'svgworm': patch
---

A source's `include` and `exclude` globs now match a file whose name is stored in NFD on disk, such as `café.svg` created on some file systems. The globs and the file path are both compared in NFC, like icon names. Before, an `include` glob silently dropped such a file and an `exclude` glob silently kept it, in `build`, `check` and `watch`.
