---
'svgworm': patch
---

An SVG file with more than one top-level element, such as `<svg>…</svg><svg/>`, now fails with `svg/invalid-xml` and nothing is written. Before, only the first element was validated, but the later ones could reach the sprite: event handlers and external URLs got past the checks, and the unbalanced tags broke every icon in the sprite. A processing instruction next to the root, such as `<?xml-stylesheet …?>`, no longer corrupts the sprite either.
