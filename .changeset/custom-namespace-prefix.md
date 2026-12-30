---
'svgworm': patch
---

An icon with a custom namespace prefix, such as `svgjs:id` in an SVG.js export, no longer breaks the sprite. Before, the build reported success but the sprite had an unbound prefix, so that icon and every icon after it rendered blank. Now attributes and elements of foreign namespaces are dropped, and a prefixed SVG element (`<s:path>`) is written without its prefix. Icons without custom prefixes keep the same output.
