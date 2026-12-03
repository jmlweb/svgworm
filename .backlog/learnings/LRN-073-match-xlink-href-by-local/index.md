---
id: LRN-073
title: Match XLink href by local name, not the xlink: prefix
status: active
tags: [svg, validation, security, xlink]
task: TSK-116
created: 2026-12-03
---

XLink attributes are namespaced: any prefix bound to http://www.w3.org/1999/xlink (e.g. `l:href`) is a link to the browser, and svgo normalizes it to a plain `href` in the output. Validation that runs on the raw tree must match link attributes by local name (`href`), not by the literal `xlink:href` spelling, or external and dangling refs pass and then ship. renameIds runs after svgo, so it only ever sees the normalized `href`. Note: src/core/emit/loader.ts still tests attributeName with /^(xlink:)?href$/ — it only sanitizes already-validated sprites, but keep it in mind.
