---
id: RPT-041
title: A mono icon painted with a translucent color loses its alpha and renders fully opaque
type: bug
severity: medium
status: triaged
created: 2027-01-02
triaged: 2027-01-02
task-id: TSK-135
---

## What happens

A color with its own alpha (`#ff000080`, `rgb(0 0 0 / 40%)`) counts as one ordinary color, so an icon that uses only it is mono. The rewrite then replaces the whole value with `currentColor`, alpha included:

- `packages/svgworm/src/core/svg/color/colors.ts`: `normalizeColor` returns such a value unchanged, as a plain literal.
- `packages/svgworm/src/core/svg/color/classify.ts:36-43` counts it as one color.
- `packages/svgworm/src/core/svg/color/rewrite.ts:43-45` overwrites it.

`fill-opacity` is kept, so the same design gives a different result depending on how the alpha is written. ADR-0004 (line 27) says the only error classification can make is the safe one. This one changes how the icon looks, with exit 0 and no warning.

Found before as RPT-032 in PR #62, which was closed for inactivity without merging, so main never had the report. Reproduced again here.

## Reproduction (main 0bbfc7b, after `pnpm build`)

```sh
mkdir -p /tmp/repro/icons && cd /tmp/repro
echo '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#ff000080" d="M2 2h20v20H2z"/></svg>' > icons/ghost.svg
echo '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="rgb(0 0 0 / 40%)" stroke-width="4" d="M2 12h20"/></svg>' > icons/ghost-stroke.svg
echo '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="red" fill-opacity=".5" d="M2 2h20v20H2z"/></svg>' > icons/ghost-control.svg
node <repo>/packages/svgworm/bin/svgworm.js build
cat public/icons/icons.*.svg
```

Observed: exit 0, no warnings, and

```
<symbol id="i-ghost" viewBox="0 0 24 24"><path fill="currentColor" d="M2 2h20v20H2z"/></symbol>
<symbol id="i-ghost-control" viewBox="0 0 24 24"><path fill="currentColor" fill-opacity=".5" d="M2 2h20v20H2z"/></symbol>
<symbol id="i-ghost-stroke" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="4" d="M2 12h20"/></symbol>
```

Center pixel in Chromium 161 on a green (`#0f0`) background, with the output drawn in black:

| Icon | Source | Output | Meaning |
|------|--------|--------|---------|
| `ghost` | 128,127,0 | 0,0,0 | half transparent, then opaque |
| `ghost-stroke` | 0,153,0 | 0,0,0 | 40%, then opaque |
| `ghost-control` | 128,127,0 | 0,127,0 | recolored, still half transparent |

Firefox and WebKit were not checked.

## Expected

The icon keeps its opacity: the alpha moves to the matching `*-opacity` attribute, or the icon stays multicolor, which ADR-0004 calls the safe error.
