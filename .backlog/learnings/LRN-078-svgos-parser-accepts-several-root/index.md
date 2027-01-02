---
id: LRN-078
title: svgo's parser accepts several root elements, so svgworm must reject them
status: active
tags: [core, svg, svgo, validation, security]
task: TSK-123
created: 2027-01-02
---

svgo 4 parses `<svg>…</svg><g/>` without an error, although it is not well-formed XML (it does reject text outside the root). Its tree then has several element children, while `getDocumentElement` returns only the first, so any check that starts there misses the rest. `validateTree` rejects extra roots before anything else reads the tree.

To get the inner markup of an element out of svgo, lift its children to the document (`unwrapDocumentElement`) and serialize that. Do not slice tags off the serialized string: it breaks on anything else at the top level.
