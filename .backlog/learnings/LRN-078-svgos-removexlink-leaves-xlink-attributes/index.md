---
id: LRN-078
title: svgo's removeXlink leaves xlink attributes on legacy elements and mishandles a rebound prefix
status: active
tags: [svg, svgo, xlink, namespaces]
task: TSK-127
created: 2026-12-30
---

svgo 4.1 `removeXlink` keeps `xlink:href` (and the root declaration) on `cursor`, `filter`, `font-face-uri`, `glyphRef` and `tref`. svgworm drops the root's declarations, so the prefix ends up unbound in the sprite. Also, once a child rebinds the xlink prefix to another namespace, the plugin stops converting `xlink:href` on every later element.

So `svg/namespaces.ts` removes foreign attributes and declarations before svgo runs (no rebinding left), and `dropPrefixedAttributes` sweeps what svgo leaves after it. To test for an unbound prefix, parse the sprite with `parseSvgTree`: svgo's parser is namespace-aware and rejects it like a browser.
