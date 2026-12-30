---
id: RPT-037
title: CSS custom properties set on the root svg are dropped, so var() paints lose their color
type: bug
severity: medium
status: triaged
created: 2026-12-30
triaged: 2026-12-30
task-id: TSK-131
---

## What happens

An SVG can define its palette on the root, `<svg style="--brand:#f00">` or `<style>svg{--brand:#f00}</style>`, and paint with `fill="var(--brand)"`. svgworm keeps the `var()` paint (ADR-0013) but drops the definition:

- `convertStyleToAttrs` leaves custom properties in the `style` attribute, because they are not presentation attributes.
- `ROOT_ONLY_ATTRIBUTES` (`packages/svgworm/src/core/svg/transform.ts:54-65`) contains `style`, so `finish` filters the root's leftover style out of the symbol.

The variable is then undefined in the sprite. `var(--brand)` becomes invalid and paints black, and `var(--brand, #00f)` paints its fallback instead of the file's own color. The build exits 0 with no warning.

The same definition on a `<g>` survives, so only the root is affected.

## Reproduction (main 65cf555, after `pnpm build`)

```sh
mkdir -p /tmp/repro/icons && cd /tmp/repro
echo '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" style="--brand:#f00"><path fill="var(--brand)" d="M2 2h20v20H2z"/></svg>' > icons/brand.svg
echo '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g style="--brand:#f00"><path fill="var(--brand)" d="M2 2h20v20H2z"/><path fill="var(--brand)" d="M0 0h1v1z"/></g></svg>' > icons/brand-control.svg
node <repo>/packages/svgworm/dist/cli/main.js
cat public/icons/*.svg
```

Observed: exit 0 and

```
<symbol id="i-brand" viewBox="0 0 24 24"><path fill="var(--brand)" d="M2 2h20v20H2z"/></symbol>
<symbol id="i-brand-control" viewBox="0 0 24 24"><g fill="var(--brand)" style="--brand:#f00">…</g></symbol>
```

Center pixel in Chrome 156:

| Icon | Source as `<img>` | Sprite through `<use>` |
|------|-------------------|------------------------|
| `brand` | 255,0,0 | 0,0,0 |
| `brand-control` | 255,0,0 | 255,0,0 |

The `<style>svg{…}</style>` form gives the same markup without the definition. Firefox and WebKit were not checked.

## Expected

Custom properties declared on the root reach the symbol, or the build reports that they were dropped.
