---
id: RPT-024
title: migrate svgr rewrites a file that also has unconvertible imports, although the docs and ADR-0035 say that file is not touched
type: finding
severity: low
status: triaged
created: 2026-12-03
triaged: 2026-12-03
task-id: TSK-119
---

## Observed

When a file has one SVGR import that converts and one that is skipped, `migrate svgr --write` rewrites the convertible one and leaves the other, so the file is partly migrated.

- Code: `packages/svgworm/src/cli/migrate/svgr.ts:594` returns the file unchanged only when nothing in it converts (`if (converting.length === 0) return unchanged();`).
- Test: `packages/svgworm/src/cli/migrate/svgr.test.ts:262` ("lists an svg outside the sources and converts the rest") asserts the partial rewrite.
- Docs: `apps/site/src/content/docs/migrate-from-svgr.md:63`: "An import it cannot convert safely is listed with `file:line` and a reason. **That file is not touched**, and the command exits 1".
- Accepted ADR: `docs/adr/0035-svgr-codemod-parses-with-an-optional-typescript-peer.md:30`: "Exit 1 means some imports were left on SVGR: each one is listed with `file:line` and a reason, and its file is not touched."

## Reproduction

`src/a.tsx` imports `Logo` and `Star` from `../icons/` and renders `<Logo /><Star fill="red" />`:

```
$ svgworm migrate svgr --write
migrate src/a.tsx:3 <Logo /> -> <Icon name="logo" />
skip src/a.tsx:3 Star from "../icons/star.svg" sets fill, which SVGR applies to the inline paths; ...
exit 1
```

`src/a.tsx` now contains `import { Icon } ...`, `import Star ...` and `<Icon name="logo" /><Star fill="red" />`.

## Expected

Code and contract agree. Either leave a file with any skipped import untouched (matches the docs and ADR), or keep the partial rewrite and change the docs plus write a superseding ADR, since ADR-0035 is accepted. The maintainer picks which.
