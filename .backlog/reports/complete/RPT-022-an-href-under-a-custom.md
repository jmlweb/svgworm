---
id: RPT-022
title: An href under a custom xlink prefix bypasses the external and missing reference checks and ships in the sprite
type: security
severity: medium
status: triaged
created: 2026-11-30
triaged: 2026-11-30
task-id: TSK-116
---

## Observed

`validateTree` only recognises the link attribute when it is spelled exactly `href` or `xlink:href`
(`packages/svgworm/src/core/svg/validate.ts:227` for external references, `:159` for missing ids,
and the `<set>`/`<animate>` guard at `:263` matches `^(?:xlink:)?href$`). XML allows any prefix
bound to `http://www.w3.org/1999/xlink`, and browsers treat `l:href` exactly like `xlink:href`.
The svgo pass after validation then rewrites it to a plain `href`, so the sprite carries a working
external URL. This breaks the output contract rule "Must not contain scripts or external references"
(`docs/output-contract.md:23`) and the TSK-111 missing-reference check.

## Reproduction

Against the built core on main d327a4f (`pnpm build`), with
`compile([{ path, relativePath, content }], { flatten: false, publicPath: '/icons', color: [] })`:

1. `<svg xmlns="http://www.w3.org/2000/svg" xmlns:l="http://www.w3.org/1999/xlink" viewBox="0 0 24 24"><image l:href="https://example.com/a.png" width="24" height="24"/><path d="M0 0h24v24H0z"/></svg>`
   gives `ok: true` and the sprite
   `<symbol id="i-prefixedhref" viewBox="0 0 24 24"><image width="24" height="24" href="https://example.com/a.png"/>…</symbol>`.
   The same file with `href=` fails with `svg/external-reference: <image> href="https://example.com/a.png" points outside the file`.
2. `<use l:href="#nope"/>` (no element with id `nope`) gives `ok: true` and `<use href="#nope"/>` in the sprite, unscoped by `renameIds`.
   With `xlink:href` it fails with `svg/missing-reference`.
3. `<set attributeName="l:href" to="https://example.com/" begin="0s"/>` is accepted.

## Expected

Every attribute whose namespace is the XLink namespace (resolved through the `xmlns:*` declarations
in scope, or simply local name `href` on any prefix) is checked like `xlink:href`: external targets
fail with `svg/external-reference`, missing ids with `svg/missing-reference`, and `<set>`/`<animate>`
targeting it fail with `svg/forbidden-attribute`.

## Impact

A third-party icon set can make every page that shows the icon fetch a remote URL (tracking pixel,
mixed content), which svgworm promises to refuse. Fixed by matching on the resolved namespace or
the local name in `validate.ts`, with fixtures for each of the three cases above.
