---
id: RPT-023
title: migrate svgr skips bare-package SVG imports from a pnpm node_modules as outside the configured sources
type: bug
severity: medium
status: triaged
created: 2026-12-03
triaged: 2026-12-03
task-id: TSK-117
---

## Observed

`svgworm migrate svgr` cannot convert an SVGR import of a package SVG (`import Star from 'iconpkg/icons/star.svg'`) when the package is installed by pnpm (a symlink into `node_modules/.pnpm/...`), even though its folder is in `sources`. The skip reason is wrong: it says the folder is not configured.

## Cause

- `packages/svgworm/src/core/discover.ts:89` records each icon at the path found on disk (`join(directory, name)`), through the `node_modules/iconpkg` symlink.
- `packages/svgworm/src/cli/migrate/project.ts:103,120` index the icons by that path.
- `packages/svgworm/src/cli/migrate/project.ts:252` resolves the import with `createRequire(fromAbsolutePath).resolve(path)`, which returns the real path (`node_modules/.pnpm/iconpkg@1.0.0/node_modules/iconpkg/icons/star.svg`).
- So `icons.get(resolve(target))` at `project.ts:271` misses. Relative imports go through `path.resolve` and still match.

## Reproduction

Project with `node_modules/iconpkg -> .pnpm/iconpkg@1.0.0/node_modules/iconpkg`, config `{"sources":[{"dir":"node_modules/iconpkg/icons"}], ...}`, and `src/a.tsx` importing `Star from 'iconpkg/icons/star.svg'` and rendering `<Star />`:

```
$ svgworm migrate svgr
skip src/a.tsx:1 Star from "iconpkg/icons/star.svg" is outside the configured sources (node_modules/iconpkg/icons); add its folder to "sources"
svgworm: migrate svgr: 0 use(s) in 0 file(s) would be rewritten, 1 import(s) left on SVGR (listed above)
exit 1
```

Same tree with the symlinks dereferenced (`cp -rL`): `<Star /> -> <Icon name="star" />`, exit 0. `svgworm build` names the icon `star` in both trees.

## Expected

The config schema says `dir` may point into `node_modules`, and `discover.ts:97` names the pnpm case explicitly (LRN-042 covers build discovery, not the codemod lookup). Compare real paths on both sides (`realpath` of the indexed icon paths, or of the resolved target), with a test using a symlinked package folder.
