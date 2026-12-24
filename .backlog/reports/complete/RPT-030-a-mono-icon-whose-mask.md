---
id: RPT-030
title: A mono icon whose mask inherits an explicit fill renders blank, because the recolor changes the mask paint
type: bug
severity: medium
status: triaged
created: 2026-12-24
triaged: 2026-12-24
task-id: TSK-124
---

## What happens

A mask inherits paint from where it is declared. ADR-0004 says "masks keep their own paint (made explicit first)" and LRN-006 says to make the inherited fill of a mask explicit before recoloring. The code does so only for the SVG default black fill:

- `packages/svgworm/src/core/svg/color/rewrite.ts:43-45` rewrites every paint site to `currentColor` on the element that declares it, including the root or a group that contains the `<mask>`.
- `packages/svgworm/src/core/svg/color/rewrite.ts:46-49` calls `freezeMaskFills` only when `usesDefaultFill` is true, and after those sites were already rewritten.

So when the root or a group has an explicit `fill` (for example `#fff`) and the mask inherits it, the mask content becomes `currentColor`. The icon is delivered as `mask`, a stack file loaded as a CSS image, where `currentColor` is black. Black mask luminance is 0, so the icon disappears.

## Reproduction (main 458d763, after `pnpm build`)

```sh
mkdir -p /tmp/repro/icons && cd /tmp/repro
printf '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#fff"><mask id="m"><path d="M2 2h20v20H2z"/></mask><path mask="url(#m)" d="M0 0h24v12H0z"/></svg>' > icons/masked.svg
node <repo>/packages/svgworm/dist/cli/main.js --source icons --module-dir src
cat public/icons/icons.stack.*.svg
```

Observed: the build succeeds and the stack entry is

```
<svg id="i-masked" viewBox="0 0 24 24" fill="currentColor"><mask id="i-masked_1"><path d="M2 2h20v20H2z"/></mask><path d="M0 0h24v12H0z" mask="url(#i-masked_1)"/></svg>
```

Rendered in Chromium at 96x96: the source paints 3200 px, the emitted markup paints 0 px. Control: the same icon with `fill="#fff"` on the `<mask>` itself paints 3200 px in both. A `<g fill="#fff">` around the mask and the shape gives the same wrong markup.

## Expected

The mask keeps the fill it had in the source (`fill="#fff"` made explicit on the `<mask>`) before any paint site is rewritten, and the icon covers the same pixels as the source. Inherited `stroke` on mask content has the same exposure and should be checked.
