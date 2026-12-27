---
id: RPT-033
title: An attribute with a custom namespace prefix leaves the sprite not well-formed, so the icons after it render blank
type: bug
severity: high
status: triaged
created: 2026-12-27
triaged: 2026-12-27
task-id: TSK-127
---

## What happens

An icon that declares a namespace on its root and uses the prefix inside builds without an error, but the declaration is dropped while the prefixed attributes and elements stay:

- `packages/svgworm/src/core/svg/transform.ts:66-71` `isRootOnly` filters every `xmlns:*` attribute out of the root attributes that the symbol keeps.
- `packages/svgworm/src/core/assemble/sprite.ts:1` `SVG_OPEN` declares only the default SVG namespace, so nothing binds the prefix again.

svgo removes the namespaces of the editors it knows (checked: Inkscape, Serif/Affinity, Boxy SVG, Figma), so those files are fine. Any other prefix survives, for example `svgjs:` from SVG.js exports. The sprite then has an unbound prefix, which is a namespace well-formedness error. One such icon damages other icons in the same file, and the build reports success (principle 5).

## Reproduction (main 458d763, after `pnpm build`)

```sh
mkdir -p /tmp/repro/icons && cd /tmp/repro
printf '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M2 2h20v20H2z"/></svg>' | tee icons/home.svg > icons/zebra.svg
printf '<svg xmlns="http://www.w3.org/2000/svg" xmlns:svgjs="http://svgjs.dev/svgjs" viewBox="0 0 24 24"><path svgjs:id="x" d="M2 2h20v20H2z"/></svg>' > icons/other.svg
node <repo>/packages/svgworm/dist/cli/main.js --source icons --module-dir src
cat public/icons/icons.*.svg
```

Observed: exit 0, no warning, and the sprite contains

```
<symbol id="i-other" viewBox="0 0 24 24" fill="currentColor"><path svgjs:id="x" d="M2 2h20v20H2z"/></symbol>
```

with no `xmlns:svgjs` anywhere. In Chrome, `DOMParser` on the sprite reports `Attribute svgjs:id prefix is unbound`. Rendered at 48x48 through `<use href="sprite.svg#id">`:

| Icon | Painted pixels |
|------|----------------|
| `home` (before the bad symbol) | 1600 |
| `other` (the bad symbol) | 0 |
| `zebra` (valid, after the bad symbol) | 0 |

Chrome keeps what it parsed before the error. Firefox and WebKit were not run: no working build was available on this machine.

The same happens with a prefixed attribute on the root (`foo:bar="1"` is copied to the symbol) and with a prefixed element (`<s:path xmlns:s="http://www.w3.org/2000/svg">` declared on the root).

## Expected

The sprite and the stack are always well-formed. Foreign-namespace attributes carry nothing an icon needs, so they can be dropped. A prefixed element is either normalized (when its prefix is bound to the SVG namespace), dropped, or rejected with a diagnostic. One icon never breaks another.
