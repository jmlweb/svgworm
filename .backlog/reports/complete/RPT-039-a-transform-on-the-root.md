---
id: RPT-039
title: A transform on the root svg moves the icon out of its box, so it renders blank or misplaced
type: bug
severity: medium
status: triaged
created: 2027-01-02
triaged: 2027-01-02
task-id: TSK-133
---

## What happens

A root `<svg transform="rotate(180)">` is valid SVG 2. In a standalone file the browser applies it around the center of the box, because the default `transform-origin` of an outermost `<svg>` is 50% 50%.

svgworm copies the attribute unchanged to the `<symbol>` or to the nested `<svg>` of the stack, where the origin is 0,0. The icon then turns around its top left corner and leaves the viewBox:

- `packages/svgworm/src/core/svg/transform.ts:54-71`: `transform` is not in `ROOT_ONLY_ATTRIBUTES`, so `isRootOnly` keeps it.
- `packages/svgworm/src/core/assemble/sprite.ts`: `startTagAttributes` writes the kept attributes on the `<symbol>` or `<svg>`.

The build exits 0 with no warning.

## Reproduction (main 0bbfc7b, after `pnpm build`)

```sh
mkdir -p /tmp/repro/icons && cd /tmp/repro
echo '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" transform="rotate(180)"><path d="M2 2h20v4H2z"/></svg>' > icons/rotated.svg
echo '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g transform="rotate(180 12 12)"><path d="M2 2h20v4H2z"/></g></svg>' > icons/rotated-group.svg
node <repo>/packages/svgworm/bin/svgworm.js build
cat public/icons/icons.*.svg
```

Observed: exit 0 and

```
<symbol id="i-rotated" viewBox="0 0 24 24" transform="rotate(180)" fill="currentColor"><path d="M2 2h20v4H2z"/></symbol>
```

Painted pixels at 96x96 in Chromium 161, source as `<img>` against the generated file in its delivery form:

| Root transform | Delivery | Source | Output |
|----------------|----------|--------|--------|
| `rotate(180)` | use | 1280 | 0 |
| `rotate(90)` (2 px high bar) | use | 640 | 0 |
| `rotate(45)` (centered bar) | use | 592 | 275 |
| `matrix(-1,0,0,1,0,0)` (left bar) | use | 1920 | 0 |
| `rotate(180)` with a gradient (2 px high bar) | img | 640 | 0 |
| control: `rotated-group` | use | 1280 | 1280 |

Firefox and WebKit were not checked.

## Expected

The icon renders as the source does, for example with the transform moved to a wrapper around the children and its origin at the center of the viewBox, or the build reports the root transform with a diagnostic. It never ships blank silently.
