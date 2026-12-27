---
'svgworm': patch
---

A config file that contains JSON `null` now fails with `Invalid configuration` and exit code 2, like any other config that is not an object. Before, svgworm ignored it and built with the defaults. A config that is not an object also reports this error when there is no `icons/` folder, instead of saying that the config sets no sources.
