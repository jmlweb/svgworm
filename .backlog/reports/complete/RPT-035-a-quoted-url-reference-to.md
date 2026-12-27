---
id: RPT-035
title: A quoted url reference to an id with a space or parenthesis is not renamed, so the paint is lost
type: bug
severity: medium
status: triaged
created: 2026-12-27
triaged: 2026-12-27
task-id: TSK-129
---

## What happens

`url('#My Grad')` is a valid reference to `id="My Grad"`, and browsers render it. svgworm renames the id but not the reference, because its patterns stop at whitespace and parentheses even inside quotes:

- `packages/svgworm/src/core/svg/ids.ts:11` `URL_REFERENCE` uses `[^'")\s]+` for the id, so the reference keeps the old name.
- `packages/svgworm/src/core/svg/validate.ts:119` `INTERNAL_URL` uses the same class, so the `svg/missing-reference` check (TSK-111) skips these references too. `fill="url('#Nope Grad')"` with no such id builds without an error.
- `packages/svgworm/src/core/svg/tree.ts:150-151` `parseUrlId` excludes `)`, so a gradient called `g(1)` is not recognized as a paint server. The icon is then classified mono and its gradient is replaced by `currentColor`.

## Reproduction (main 458d763, after `pnpm build`)

```sh
mkdir -p /tmp/repro/icons && cd /tmp/repro
G='<stop stop-color="red"/><stop offset="1" stop-color="blue"/></linearGradient>'
echo "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><linearGradient id=\"My Grad\">$G<path fill=\"url('#My Grad')\" d=\"M2 2h20v20H2z\"/></svg>" > icons/space.svg
echo "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><linearGradient id=\"g(1)\">$G<path fill=\"url('#g(1)')\" d=\"M2 2h20v20H2z\"/></svg>" > icons/paren.svg
node <repo>/packages/svgworm/dist/cli/main.js --source icons --module-dir src
cat public/icons/*.svg
```

Observed: exit 0, no diagnostic, and

```
<svg id="i-space" viewBox="0 0 24 24"><linearGradient id="i-space_1">…</linearGradient><path fill="url('#My Grad')" d="M2 2h20v20H2z"/></svg>
<symbol id="i-paren" viewBox="0 0 24 24"><linearGradient id="i-paren_1">…</linearGradient><path fill="currentColor" d="M2 2h20v20H2z"/></symbol>
```

Rendered in Chrome at 48x48:

| Icon | Source | Emitted |
|------|--------|---------|
| `space` | 1600 px, red to blue gradient | 0 px |
| `paren` | 1600 px, red to blue gradient | 1600 px, solid black |

## Expected

A quoted reference is read up to its closing quote everywhere: in the missing-reference check, the paint analysis and the rename. The gradient survives, and a reference to an undefined id with a space fails with `svg/missing-reference`.
