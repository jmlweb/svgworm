---
id: LRN-078
title: svgo's parser accepts nodes next to the root element; never slice its serialized output
status: active
tags: [core, svg, svgo, validation, security]
task: TSK-123
created: 2026-12-24
---

svgo 4's parser does not enforce a single document element: `<svg>…</svg><g/>` parses without an error, and only text outside the root is rejected. It also keeps processing instructions such as `<?xml-stylesheet …?>` as siblings of the root, and preset-default only removes `<?xml …?>`.

So a check that starts at `getDocumentElement` covers the first element only, and code that cuts `<svg>` and `</svg>` off the serialized string corrupts the sprite. `validateTree` rejects a second element, and the transform sets the document's children to the root's children before svgo serializes, so no string slicing is needed.
