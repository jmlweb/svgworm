---
'svgworm': patch
---

Reject an `href` under any prefix bound to the XLink namespace, not only `xlink:href`. An icon with `<image l:href="https://…">` under `xmlns:l="http://www.w3.org/1999/xlink"` now fails with `svg/external-reference`, a dangling `<use l:href="#missing">` with `svg/missing-reference`, and `<set>` or `<animate>` with `attributeName="l:href"` with `svg/forbidden-attribute`. Before, they passed validation and svgo shipped them in the sprite as a plain `href`.
