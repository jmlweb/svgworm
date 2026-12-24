---
id: RPT-031
title: A triangular clipPath is treated as a full-viewBox rectangle and removed, so the icon renders unclipped
type: bug
severity: medium
status: triaged
created: 2026-12-24
triaged: 2026-12-24
task-id: TSK-125
---

## What happens

`dropNoopClips` removes a `clipPath` that covers the whole viewBox. For a `<path>` clip, `pathBox` decides whether the path is a rectangle, but it only checks the bounding values, not the corners:

- `packages/svgworm/src/core/svg/references.ts:136` pushes the start point again for `Z`, so a three-corner path reaches the `points.length < 4` minimum.
- `packages/svgworm/src/core/svg/references.ts:148-151` then accepts any path with exactly two distinct x and two distinct y values.

`M0 0H24V24Z` is a right triangle over half the viewBox, yet it passes as a 24x24 rectangle. The implicit diagonal of `Z` is never checked, although a diagonal `L` is rejected. svgo converts `<polygon points="0,0 24,0 24,24"/>` to such a path, so authors do not need to write it that way.

## Reproduction (main 458d763, after `pnpm build`)

```sh
mkdir -p /tmp/repro/icons && cd /tmp/repro
printf '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><clipPath id="c"><polygon points="0,0 24,0 24,24"/></clipPath><path clip-path="url(#c)" fill="#f00" d="M2 2h20v20H2z"/></svg>' > icons/corner.svg
node <repo>/packages/svgworm/dist/cli/main.js --source icons --module-dir src
cat public/icons/icons.*.svg
```

Observed: exit 0, no warning, and the clip is gone:

```
<symbol id="i-corner" viewBox="0 0 24 24"><path fill="currentColor" d="M2 2h20v20H2z"/></symbol>
```

Rendered in Chromium at 96x96: the source paints 3240 px (a triangle), the emitted markup paints 6400 px (the full square).

## Expected

Only a path that visits all four corners of the rectangle, with axis-aligned edges including the closing one, counts as a full-viewBox clip. The triangle keeps its `clipPath` and the icon goes to the stack.
