---
'svgworm': patch
---

`svgworm migrate svgr` now rewrites a unitless numeric string size, such as `width="24"`, to a number (`width={24}`). It copied the string as written, so `img` and `mask` icons, which the `Icon` sizes with inline CSS, lost their size or rendered at 0x0.
