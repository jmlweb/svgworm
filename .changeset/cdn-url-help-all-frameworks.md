---
'svgworm': patch
---

`svgworm --help` no longer says `init --cdn-url` is React and Astro only. It works for React, Astro, Vue and Svelte, and writes `SvgwormLoader.astro`, `SvgwormLoader.vue` or `SvgwormLoader.svelte` next to the component, as the CLI docs say.
