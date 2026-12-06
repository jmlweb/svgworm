---
id: LRN-074
title: createRequire().resolve returns real paths; compare symlinked paths through realpath
status: active
tags: [migrate, pnpm, symlinks, codemod]
task: TSK-117
created: 2026-12-06
---

Node's `createRequire(from).resolve(specifier)` follows symlinks and returns the real path (for pnpm, `node_modules/.pnpm/<pkg>@<v>/node_modules/<pkg>/...`), while `discoverSvgFiles` records files at the path found on disk, through the `node_modules/<pkg>` link. Any map keyed by one and queried by the other misses. In `migrate svgr` both sides now go through `realpathSync` (falling back to `path.resolve` when the file does not exist). Test symlinked folders with the `'junction'` type: it needs no privileges on Windows and is ignored elsewhere.
