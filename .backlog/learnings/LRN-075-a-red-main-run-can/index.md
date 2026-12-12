---
id: LRN-075
title: A red main run can be macOS runner cancellations, not the merged change
status: active
tags: [ci, macos, flaky]
task: TSK-118
created: 2026-12-12
---

#52 (TSK-118) was reverted in #53 because main's CI went red. The only non-success jobs were macOS ones "cancelled" after about 15 minutes with no failed step; the revert's own main run was cancelled the same way. Before reverting, check `gh run view <id> --json jobs` for failed (not cancelled) jobs, and rerun cancelled macOS jobs first.
