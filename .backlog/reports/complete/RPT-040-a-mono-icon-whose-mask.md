---
id: RPT-040
title: A mono icon whose mask inherits an explicit fill, stroke or color renders blank
type: bug
severity: medium
status: triaged
created: 2027-01-02
triaged: 2027-01-02
task-id: TSK-134
---

## What happens

ADR-0004 (line 25) says "masks keep their own paint (made explicit first)", and LRN-006 says why: a mask inherits paint from where it is declared, so recoloring an ancestor changes its luminance. The code does this only for the default black fill:

- `packages/svgworm/src/core/svg/color/rewrite.ts:43-45` rewrites every paint site to `currentColor` on the element that declares it, including a root or group that contains the `<mask>`.
- `rewrite.ts:46-49` calls `freezeMaskFills` only when `usesDefaultFill` is true, and only after those sites were rewritten. It never handles `stroke`.
- `rewrite.ts:50` removes an inherited `color`, which a mask can use through `currentColor`.

The mask content becomes `currentColor`. The stack file is loaded as a CSS mask image, where that is black, so the mask luminance is 0 and the icon disappears. The build exits 0 with no warning.

Found before as RPT-030 in PR #62, which was closed for inactivity without merging, so main never had the report. Reproduced again here.

## Reproduction (main 0bbfc7b, after `pnpm build`)

```sh
mkdir -p /tmp/repro/icons && cd /tmp/repro
echo '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#fff"><mask id="m"><path d="M2 2h20v20H2z"/></mask><path mask="url(#m)" d="M0 0h24v12H0z"/></svg>' > icons/masked.svg
echo '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff"><mask id="m"><path stroke-width="12" d="M0 6h24"/></mask><circle cx="12" cy="12" r="10" mask="url(#m)"/></svg>' > icons/masked-stroke.svg
echo '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><mask id="m" fill="#fff"><path d="M2 2h20v20H2z"/></mask><path mask="url(#m)" d="M0 0h24v12H0z"/></svg>' > icons/masked-control.svg
node <repo>/packages/svgworm/bin/svgworm.js build
cat public/icons/icons.stack.*.svg
```

Observed: exit 0 and

```
<svg id="i-masked" viewBox="0 0 24 24" fill="currentColor"><mask id="i-masked_1"><path d="M2 2h20v20H2z"/></mask><path d="M0 0h24v12H0z" mask="url(#i-masked_1)"/></svg>
```

Painted pixels at 96x96 in Chromium 161, source as `<img>` against the stack as a CSS mask:

| Icon | Source | Output |
|------|--------|--------|
| `masked` (fill on the root) | 3200 | 0 |
| `masked-stroke` (stroke on the root) | 583 | 0 |
| fill on a `<g>` around the mask and a circle | 2542 | 0 |
| `color="#fff"` on the root, `fill="currentColor"` in the mask | 2542 | 0 |
| `masked-control` (fill on the mask) | 3200 | 3200 |

A gradient that both a mask and a visible shape use is affected too: its stops are recolored in place, and the masked half disappears (7776 px against 3888 px). Firefox and WebKit were not checked.

## Expected

A mask keeps the paint it had in the source, whatever it inherits, and the icon covers the same pixels as the source.
