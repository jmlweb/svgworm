---
id: LRN-076
title: Stat an undecodable file name through a Buffer path, not the lossy string
status: active
tags: [core, discovery, unicode, fs]
task: TSK-120
created: 2026-12-18
---

A directory entry whose name is not valid UTF-8 must be lstat-ed with a Buffer path (directory bytes + sep + raw name bytes). The lossy-decoded string replaces bad bytes with U+FFFD, so a string path built from it points to a file that does not exist and lstat throws ENOENT. discover.ts does this to tell undecodable folders and .svg files (reported) from other entries (skipped).
