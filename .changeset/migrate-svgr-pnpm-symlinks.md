---
'svgworm': patch
---

`svgworm migrate svgr` now converts a bare import of a package SVG, such as `iconpkg/icons/star.svg`, when pnpm links the package into `node_modules`. It compared the symlinked icon path with the real path Node resolves the import to, so it skipped the import as outside the configured sources.
