# svgworm - Task Index

## Stats

| Status | Count |
|--------|-------|
| Pending | 17 |
| Active | 3 |
| Blocked | 3 |
| Complete | 109 |

## Active Tasks

- TSK-019: Launch outreach for svgworm v0.1 (P2)
- TSK-030: Target repo list and direct migration PRs (P2)
- TSK-053: Newsletter submissions: This Week in React, React Status, JavaScript Weekly, Bytes (P2)
- TSK-113: Fix: img-delivery icons render at 1x1 px by default because width="1em" is not a valid img dimension (P2) [BLOCKED: criterion 6: pnpm render:check cannot finish locally because Playwright WebKit is missing system libraries (libevent-2.1-7t64, libavif16); Chromium and Firefox pass 57/0/4, the script renders its own markup so the matrix is unaffected, CI must confirm. All other gates pass.]

## Pending Tasks

| ID | Title | Priority | Tags | Created |
|----|-------|----------|------|---------|
| TSK-020 | Kill-criteria review: launch + 12 weeks | P3 | measure, adr | 2026-10-07 |
| TSK-034 | Move repo toolchain to TypeScript 7 at 7.1 | P3 | tooling, typescript | 2026-10-11 |
| TSK-107 | Fix: An absolute --config path is reported as not found although the file exists | P4 |  | 2026-11-06 |
| TSK-108 | Fix: A config file saved with a UTF-8 BOM is rejected as not valid JSON | P4 |  | 2026-11-06 |
| TSK-112 | Fix: check reports a directory or symlink with a sprite-like name as stale, but build never removes it, so check can never pass | P4 |  | 2026-11-21 |
| TSK-114 | Fix: Folder overlap checks miss a child folder whose name starts with two dots, so moduleDir is written into the served outDir | P4 |  | 2026-11-27 |
| TSK-115 | Fix: A color rule that matches no icon is silently ignored, for example a file-style brand/*.svg glob | P4 |  | 2026-11-27 |
| TSK-119 | Fix: migrate svgr rewrites a file that also has unconvertible imports, although the docs and ADR-0035 say that file is not touched | P4 |  | 2026-12-03 |
| TSK-121 | Fix: A source folder that cannot be read is reported as not found | P4 |  | 2026-12-09 |
| TSK-123 | Fix: A second root element in an SVG skips validation and is written into the sprite, which breaks the whole sprite | P2 |  | 2026-12-21 |
| TSK-127 | Fix: An attribute with a custom namespace prefix leaves the sprite not well-formed, so the icons after it render blank | P2 |  | 2026-12-27 |
| TSK-128 | Fix: An external URL in an unclosed url( or in image-set() passes validation and ships in the sprite | P3 |  | 2026-12-27 |
| TSK-129 | Fix: A quoted url reference to an id with a space or parenthesis is not renamed, so the paint is lost | P3 |  | 2026-12-27 |
| TSK-130 | Fix: A SMIL-animated icon is frozen on its static frame or blank, because it is delivered through an external use | P3 |  | 2026-12-30 |
| TSK-131 | Fix: CSS custom properties set on the root svg are dropped, so var() paints lose their color | P3 |  | 2026-12-30 |
| TSK-132 | Fix: watch ignores a folder with a dot in its name being moved out, so its icons stay in the sprite | P4 |  | 2026-12-30 |
| TSK-133 | Fix: A transform on the root svg moves the icon out of its box, so it renders blank or misplaced | P3 |  | 2027-01-02 |
| TSK-134 | Fix: A mono icon whose mask inherits an explicit fill, stroke or color renders blank | P3 |  | 2027-01-02 |
| TSK-135 | Fix: A mono icon painted with a translucent color loses its alpha and renders fully opaque | P3 |  | 2027-01-02 |

## Recently Completed

| ID | Title | Completed |
|----|-------|-----------|
| TSK-106 | Fix: A config file containing JSON null is accepted as an empty config | 2026-12-27 |
| TSK-122 | Fix: include and exclude globs miss a file whose name is NFD on disk, so an excluded icon is still built | 2026-12-21 |
| TSK-120 | Fix: A non-SVG or excluded file with an undecodable name fails the whole build | 2026-12-18 |
| TSK-118 | Fix: migrate svgr carries a unitless width="24" onto Icon, so mask icons render at 0x0 and img icons lose their size | 2026-12-12 |
| TSK-117 | Fix: migrate svgr skips bare-package SVG imports from a pnpm node_modules as outside the configured sources | 2026-12-06 |
| TSK-116 | Fix: An href under a custom xlink prefix bypasses the external and missing reference checks and ships in the sprite | 2026-12-03 |
| TSK-105 | Fix: CLI help still says --cdn-url is React and Astro only after TSK-099 | 2026-11-30 |
| TSK-111 | Fix: An internal reference to an id the icon does not define builds silently and the icon renders blank | 2026-11-24 |
| TSK-110 | Fix: Config paths resolve against cwd, not the config file, though docs say relative to the config | 2026-11-21 |
| TSK-103 | Fix: Generated Icon.vue renders nothing instead of throwing on an unknown name under NODE_ENV=production | 2026-11-18 |
