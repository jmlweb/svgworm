---
id: RPT-025
title: migrate svgr carries a unitless width="24" onto Icon, so mask icons render at 0x0 and img icons lose their size
type: bug
severity: medium
status: triaged
created: 2026-12-03
triaged: 2026-12-03
task-id: TSK-118
---

## Observed

SVGR code commonly writes `<Logo width="24" height="24" />`, which works on an inline `<svg>`. `migrate svgr` copies those props to `<Icon ... width="24" height="24" />` with no warning and exits 0. For `img` and `mask` delivery the React adapter puts the size into inline CSS, where a unitless string is invalid.

- `packages/svgworm/src/cli/migrate/svgr.ts:74` `BLOCKED_PROPS` does not cover `width`/`height`, and the rewrite passes them through unchecked.
- `packages/react/src/create-icon.tsx:169` (`img`: `style={{ width, height, ...style }}`) and `:177-178` (`mask` span: `width`, `height` in `maskStyle`).
- `apps/site/src/content/docs/icon.md:23`: "A string needs a CSS unit (`"24px"`, not `"24"`)".
- `apps/site/src/content/docs/migrate-from-svgr.md:54`: "`width`, `height` ... carry over", with no caveat.

## Reproduction

Sources with the `mask/knockout` and `gradient/logos-kotlin` fixtures; `src/a.tsx` renders `<Knockout width="24" height="24" /><Kotlin width="24" height="24" />`.

1. `svgworm migrate svgr --write`: both rewritten, no warning, exit 0.
2. `svgworm build --json`: `knockout` has delivery `mask`, `kotlin` has delivery `img`.
3. React render of the migrated code: `style="width:24;height:24"` on the `<img>` and `style="display:inline-block;width:24;height:24;..."` on the mask `<span>`.
4. In Chromium, in a standards-mode page (with `<!doctype html>`, as Next.js and Vite emit), the mask span measures 0x0 (invisible). The img ignores the declared size and takes its intrinsic size. In quirks mode both measure 24x24, so a page without a doctype hides the bug.

## Expected

Converting with the codemod keeps the icon's size. Either rewrite a unitless numeric string to a number (`width="24"` to `width={24}`, which the adapter treats as pixels), or skip it with a reason. Add a codemod test for `width="24"`.
