---
id: RPT-027
title: A source folder that cannot be read is reported as not found
type: bug
severity: low
status: triaged
created: 2026-12-09
triaged: 2026-12-09
task-id: TSK-121
---

## Observed

`packages/svgworm/src/core/discover.ts:108` checks each source folder with `stat(directory).catch(() => undefined)`. Every error becomes `undefined`, so a folder that exists but cannot be read (EACCES) gives `source folder not found`. That error also exits 2 as a config error.

This goes against the policy in `packages/svgworm/src/core/fs.ts:12-14`: only ENOENT means "missing", and a permission or type error is reported, not hidden (RPT-003).

`isDirectory` in `packages/svgworm/src/core/config/resolve.ts` swallows errors the same way for the default `icons/` folder. That path then reports "no default icons/ folder".

## Reproduction

Run on main a0b044f, as a non-root user:

```sh
mkdir -p /tmp/probe/p/icons
cd /tmp/probe
printf '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M0 0h24v24H0z"/></svg>' > p/icons/home.svg
chmod 000 p
node <repo>/packages/svgworm/bin/svgworm.js --source p/icons
# svgworm: source folder not found: p/icons
# exit 2
chmod 755 p
```

## Expected

Report the folder as missing only for ENOENT (`isMissing` from `src/core/fs.ts`). Report other errors with their cause, for example "cannot read source folder p/icons: permission denied". The user then fixes permissions instead of checking the path.
