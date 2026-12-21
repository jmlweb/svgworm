---
id: LRN-077
title: path.matchesGlob compares code units, so NFD file names miss NFC globs
status: active
tags: [core, unicode, globs]
task: TSK-122
created: 2026-12-21
---

`posix.matchesGlob` does no Unicode normalization: `cafe\u0301.svg` (NFD, as some file systems or tools store it) never matches the glob `café.svg` (NFC), and the reverse also fails. Any glob matched against an on-disk name must normalize both the path and the glob to NFC first, as naming already does. `toFilter` in `src/core/discover.ts` does this since TSK-122. Linux ext4, APFS and NTFS all preserve the form written, so a test can create an NFD name on every CI OS.
