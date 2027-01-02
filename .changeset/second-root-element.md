---
'svgworm': patch
---

An SVG file with more than one root element now fails with `svg/invalid-xml`, and nothing is written. Before, svgworm validated only the first root: a second one could put unchecked markup (event handlers, external URLs) into the sprite and break every icon in it, or be dropped without an error.
