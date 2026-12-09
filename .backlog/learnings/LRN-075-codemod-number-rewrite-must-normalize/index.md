---
id: LRN-075
title: Codemod number rewrite must normalize leading zeros
status: active
tags: [codemod, migrate, svgr]
task: TSK-118
created: 2026-12-09
---

Rewriting a JSX string attribute to a number from its own text breaks on leading zeros: `width="08"` would become `{08}`, a legacy octal literal that TypeScript strict rejects. Emit `String(Number(value))` instead. The migrate svgr codemod does this for unitless width/height (TSK-118).
