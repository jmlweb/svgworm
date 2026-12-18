---
'svgworm': patch
---

`svgworm build`, `check` and `watch` no longer fail with `path/invalid-encoding` on a file that could never be an icon: a non-`.svg` file, or a file that the source's `include` or `exclude` globs leave out, with a name that is not valid UTF-8. An undecodable `.svg` name that the globs keep, and an undecodable folder name, still fail.
