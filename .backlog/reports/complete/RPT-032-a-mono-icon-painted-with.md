---
id: RPT-032
title: A mono icon painted with a translucent color loses its alpha and renders fully opaque
type: bug
severity: medium
status: triaged
created: 2026-12-24
triaged: 2026-12-24
task-id: TSK-126
---

## What happens

A color that carries its own alpha (`#ff000080`, `rgba(0,0,0,.4)`, `rgb(0 0 0 / 40%)`) is one distinct color, so an icon that uses only it is classified mono. The rewrite then replaces the whole value with `currentColor` and the alpha is lost, with no warning:

- `packages/svgworm/src/core/svg/color/colors.ts:178` returns such a value unchanged, as an ordinary literal.
- `packages/svgworm/src/core/svg/color/classify.ts:36-38` counts it as one color, so the kind is mono.
- `packages/svgworm/src/core/svg/color/rewrite.ts:43-45` overwrites it with `currentColor`.

`fill-opacity` and `opacity` are kept, so the same design gives different results depending on how the alpha is written. ADR-0004 states that the only error classification can make is the safe one; this one changes how the icon looks. A fully transparent paint is affected too: `isNone` (`colors.ts:181-182`) knows `transparent` but not `#0000`, so an invisible `<path fill="#0000" d="M0 0h24v24H0z"/>` becomes a solid square.

## Reproduction (main 458d763, after `pnpm build`)

```sh
mkdir -p /tmp/repro/icons && cd /tmp/repro
printf '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#ff000080" d="M2 2h20v20H2z"/></svg>' > icons/ghost.svg
node <repo>/packages/svgworm/dist/cli/main.js --source icons --module-dir src
cat public/icons/icons.*.svg
```

Observed: exit 0, no warning, and

```
<symbol id="i-ghost" viewBox="0 0 24 24"><path fill="currentColor" d="M2 2h20v20H2z"/></symbol>
```

Rendered in Chromium: maximum alpha is 128 in the source and 255 in the emitted markup. `stroke="rgb(0 0 0 / 40%)"` also becomes `stroke="currentColor"`.

## Expected

The icon keeps its opacity: either the alpha moves to the matching `*-opacity` attribute (multiplied with an existing one), or the icon stays multicolor, which ADR-0004 calls the safe error. A paint with alpha 0 counts as no paint.
