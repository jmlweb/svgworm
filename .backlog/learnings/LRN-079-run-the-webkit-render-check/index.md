---
id: LRN-079
title: Run the WebKit render check without sudo by adding the missing libraries to its own folder
status: active
tags: [testing, webkit, playwright, tooling]
task: TSK-127
created: 2026-12-30
---

On a host without WebKit's system libraries, `pnpm render:check` stops at WebKit and never rewrites `matrix.json`. `LD_LIBRARY_PATH` alone only passes Playwright's host check, because WebKit's `MiniBrowser` launcher overwrites the variable.

What works without root: install the browsers with `PLAYWRIGHT_BROWSERS_PATH` set to a temporary folder, `apt-get download` the missing packages (2026-12: libevent-2.1-7t64, libavif16, libgav1-1, libyuv0), unpack them with `dpkg-deb -x`, copy the `.so` files into `webkit-*/minibrowser-wpe/sys/lib`, and also set `LD_LIBRARY_PATH` to them for the host check.
