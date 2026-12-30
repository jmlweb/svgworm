---
id: RPT-036
title: A SMIL-animated icon is frozen on its static frame or blank, because it is delivered through an external use
type: bug
severity: medium
status: triaged
created: 2026-12-30
triaged: 2026-12-30
task-id: TSK-130
---

## What happens

svgworm accepts SMIL animations (ADR-0013, `fixtures/animation`), but the icon it ships does not animate in Chrome. There are two causes, and each one alone is enough to break an icon:

1. **Delivery.** `toDelivery` (`packages/svgworm/src/core/svg/references.ts:39-45`) looks only at `url(#…)` references, so an animated icon gets `delivery: "use"`. Chrome does not run SMIL inside an external `<use>`: the icon stays on its static attribute values. The same markup in the stack file does animate, as `<img>` and as a CSS mask.
2. **Optimizer.** `preset-default` (`packages/svgworm/src/core/svg/optimize.ts:34`) runs svgo's `removeHiddenElems`, which deletes a shape with `opacity="0"`, `display="none"` or `visibility="hidden"` even when an `<animate>` or `<set>` child reveals it. The symbol ends up empty.

The build exits 0 with no warning. The render matrix does not catch it: `scripts/render-check.mjs:46` skips both animation fixtures. ADR-0013 checked `animation/spin` with resvg, which only compares a static frame.

`migrate-from-svgr.md:76` tells SVGR users to keep SVGR for animated icons, but nothing in the build says so.

## Reproduction (main 65cf555, after `pnpm build`)

```sh
mkdir -p /tmp/repro/icons && cd /tmp/repro
echo '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" opacity="0"><animate attributeName="opacity" values="1;1" dur="1s" repeatCount="indefinite"/></circle></svg>' > icons/pulse.svg
echo '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="1"><animate attributeName="r" values="10;10" dur="1s" repeatCount="indefinite"/></circle></svg>' > icons/grow.svg
node <repo>/packages/svgworm/dist/cli/main.js
cat public/icons/*.svg
```

Observed for `pulse`: exit 0 and an empty symbol, `<symbol id="i-pulse" viewBox="0 0 24 24"/>`. In Chrome the source paints 4146 px at 96x96 and the sprite icon 0 px. The `display="none"` and `visibility="hidden"` variants with a `<set>` child also give an empty symbol.

Dark pixels for the `grow` markup at 96x96, placed by hand in each delivery form (Chrome 156, the same after 0.5 s and 3 s):

| Form | Pixels |
|------|--------|
| Source as `<img>` | 4997 |
| Inline `<svg>` | 4997 |
| External `<use>` | 52 (the static `r="1"`) |
| Stack file as `<img>` | 4997 |
| Stack file as CSS mask | 4997 |

Firefox and WebKit were not checked: their Playwright builds are not installed on this machine. `crossOrigin: "inject"` was not checked either.

## Expected

An animated icon animates, or the build says that it will not (principle 5). A shape that an animation reveals is never deleted.
