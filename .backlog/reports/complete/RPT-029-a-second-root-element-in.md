---
id: RPT-029
title: A second root element in an SVG skips validation and is written into the sprite, which breaks the whole sprite
type: security
severity: high
status: triaged
created: 2026-12-21
triaged: 2026-12-21
task-id: TSK-123
---

## What happens

An SVG file with more than one top-level element (not well-formed XML, but accepted by svgo's parser) is built without an error. Only the first element is validated, but the serialized text of every top-level element reaches the sprite:

- `packages/svgworm/src/core/svg/tree.ts:104-105` `getDocumentElement` returns only the first element child of the document.
- `packages/svgworm/src/core/svg/validate.ts:195` `validateTree` checks only that element, so forbidden attributes (`on*`), external `href` and forbidden elements in any later top-level element are never checked.
- `packages/svgworm/src/core/svg/transform.ts:75-79` `sliceInner` assumes the serialized document is exactly `<svg>…</svg>` and cuts a fixed number of characters from both ends. With a second root, the cut keeps the first root's closing `</svg>` and the second root's content, so the symbol body holds unbalanced tags.

Result: the sprite is not well-formed XML, so every icon in it stops rendering (external `<use>` needs a parsed sprite), and markup the validator would reject (event handlers, external URLs) is written into a served, same-origin file. The core validation is the primary control per ADR-0027, and `sources` may point into `node_modules`, so a third-party icon package can trigger it. Principle 5 (fail loudly) is broken too: a trailing `<g/>` is dropped silently.

## Reproduction (main 3c1d5bb, after `pnpm build`)

```sh
mkdir -p /tmp/repro/icons && cd /tmp/repro
printf '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M0 0h24v24H0z"/></svg><svg><svg onload="alert(1)"/><image href="https://evil.example/x.png" width="24" height="24"/></svg>' > icons/evil.svg
node <repo>/packages/svgworm/dist/cli/main.js --source icons --module-dir src
cat public/icons/*.svg
```

Observed: exit 0, `write public/icons/icons.72e35982.svg (240 B)`, and the sprite is

```
<svg xmlns="http://www.w3.org/2000/svg"><symbol id="i-evil" viewBox="0 0 24 24" fill="currentColor"><path d="M0 0h24v24H0z"/></svg><svg><svg onload="alert(1)"/><image width="24" height="24" href="https://evil.example/x.png"/></symbol></svg>
```

The same `onload` inside the first root fails with `[svg/forbidden-attribute]`, and `<script>` inside it with `[svg/forbidden-element] <script> is not allowed`.

Variants: a trailing `<svg/>` gives `…<path …/></svg></symbol></svg>` (malformed); a trailing `<g/>` is dropped with no diagnostic. Trailing text already fails with `[svg/invalid-xml] Text data outside of root node.`

## Expected

A file whose document has more than one top-level element fails with `svg/invalid-xml` (or a dedicated code), nothing is written, and a test covers the `<svg/>`, `<g/>` and handler cases. `sliceInner` should not rely on the document having one root.
