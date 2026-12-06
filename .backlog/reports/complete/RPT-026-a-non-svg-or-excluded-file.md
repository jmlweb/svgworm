---
id: RPT-026
title: A non-SVG or excluded file with an undecodable name fails the whole build
type: bug
severity: medium
status: triaged
created: 2026-12-06
triaged: 2026-12-06
task-id: TSK-120
---

## What happens

`discoverSvgFiles` rejects every directory entry whose name is not valid UTF-8 before it checks the `.svg` extension or the source's `include`/`exclude` globs. So a stray non-icon file with a Latin-1 name, or a file the config explicitly excludes, fails `build`, `check` and `watch` with `path/invalid-encoding`.

## Where

- `packages/svgworm/src/core/discover.ts:71-79`: `if (!isValid)` pushes the error and `continue`s for any entry.
- `packages/svgworm/src/core/discover.ts:85`: the `isSvgName(name) && out.keep(entryRelative)` filter runs only after that, so it never gets the chance to skip the file.
- The code contradicts its own comment at `discover.ts:72`: "Report only names that could have been icons or folders of icons."
- `packages/svgworm/src/core/config/schema.ts:119-122` documents `exclude` as "Files to leave out", but an excluded file still fails the build.
- `schema.ts:110` says a source `dir` may point into `node_modules`, where the user cannot rename files, and no config option skips the file.

## Reproduction (Linux, main c14336d, `pnpm build` first)

```sh
mkdir -p /tmp/t/icons && cd /tmp/t
printf '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M0 0h24v24z"/></svg>' > icons/x.svg
touch "icons/notes-$(printf '\xff').txt"
node <repo>/packages/svgworm/dist/cli/main.js build --source icons --out-dir public/icons --module-dir src/icons
```

Observed (exit 1):

```
svgworm: reading 2 SVG file(s)
error [path/invalid-encoding] icons/notes-�.txt: file name is not valid Unicode (undecodable bytes)
svgworm: build failed with 1 error(s), nothing was written
```

The same failure happens with an excluded file. Use `icons/caf\xe9.png` and `svgworm.config.json` set to `{"sources":[{"dir":"icons","exclude":["*.png"]}]}`:

```
error [path/invalid-encoding] icons/caf�.png: file name is not valid Unicode (undecodable bytes)
svgworm: build failed with 1 error(s), nothing was written
```

## Expected

Only an entry that could be an icon is an error: an undecodable `.svg` name that passes `include`/`exclude`. That matches the comment and output contract §147 ("A path that isn't valid Unicode is an error"). Non-SVG files and excluded files are skipped, as they are with valid names.

## Fix direction

The lossy decode keeps the ASCII `.svg` extension and the rest of the path. So `isSvgName` and `keep` can run on the lossy name before the validity check, for files. Undecodable **directory** names are out of scope here, because the comment covers "folders of icons" on purpose. The existing test `discover.test.ts:134` covers only an undecodable `.svg` name.
