---
id: RPT-034
title: An external URL in an unclosed url( or in image-set() passes validation and ships in the sprite
type: security
severity: medium
status: triaged
created: 2026-12-27
triaged: 2026-12-27
task-id: TSK-128
---

## What happens

The output contract says a sprite "must not contain scripts or external references" (`docs/output-contract.md:23`), and the core validation is the primary control for it (ADR-0027). The check looks only for a closed `url(…)`:

- `packages/svgworm/src/core/svg/validate.ts:33` `URL_FUNCTION` needs the closing `)`. CSS closes an open function at the end of the value, so `mask="url(https://host/x.svg#m"` is a valid external reference to the browser and invisible to the check. An unclosed quote (`url('https://host/x.svg#m'`) passes too.
- `packages/svgworm/src/core/svg/validate.ts:103-106` `findExternalUrls` does not know `image-set("https://…" 1x)`, which takes a plain string as a URL.

## Reproduction (main 458d763, after `pnpm build`)

```sh
mkdir -p /tmp/repro/icons && cd /tmp/repro
printf '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path mask="url(http://127.0.0.1:8941/open.svg#m" d="M2 2h20v20H2z"/></svg>' > icons/open.svg
printf '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path style="mask-image:image-set('"'"'http://127.0.0.1:8941/set.png'"'"' 1x)" d="M2 2h20v20H2z"/></svg>' > icons/set.svg
node <repo>/packages/svgworm/dist/cli/main.js --source icons --module-dir src
cat public/icons/icons.*.svg
```

Observed: exit 0, no diagnostic, and both URLs are in the sprite:

```
<path d="M2 2h20v20H2z" mask="url(http://127.0.0.1:8941/open.svg#m"/>
<path d="M2 2h20v20H2z" style="mask-image:image-set(&quot;http://127.0.0.1:8941/set.png&quot;1x)"/>
```

With a page on one origin that renders the two icons through `<use>`, and a server on port 8941 that logs requests, Chrome requested `/open.svg` and `/set.png`. The closed form `mask="url(http://…)"` is rejected with `svg/external-reference`.

## Impact

`sources` may point into `node_modules`, so a third-party icon can make every visitor's browser call a host of its choice. No script runs. In the `crossOrigin: "inject"` mode the loader removes the unclosed `url(` form, but its cleanup has no rule for `image-set()` (`packages/svgworm/src/core/emit/loader.ts`; read from the code, not run).

## Expected

Both forms fail with `svg/external-reference` and nothing is written. Any other CSS function that takes a URL as a string is checked the same way.
