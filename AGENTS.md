# AGENTS.md

Source of truth for any AI agent or human working on svgworm. Read this first.

## What svgworm is

A CLI that turns a folder of SVG files into **type-safe, cacheable SVG sprites** plus thin framework adapters. React comes first, and its component must work in Server Components with zero client JS. Published as an open-source npm package.

## Current phase: released, adoption window

`svgworm` and `@svgworm/react` have been on npm as 0.x since 2026-10-13 ([docs/release.md](docs/release.md), versions in the package changelogs). Until the kill-criteria review on 2027-01-05 ([ADR-0005](docs/adr/0005-build-standalone-with-kill-criteria.md), `node scripts/traction-snapshot.mjs --review`) the work is adoption ([docs/traction.md](docs/traction.md), `docs/outreach/`) plus fixes; every user-facing change needs a changeset, and the output contract may still change in a minor before 1.0 with an ADR.

- **The stack is decided** in [ADR-0008](docs/adr/0008-tech-stack-and-package-layout.md): Node `^22.20 || >=24.11`, TypeScript 6 strict ESM, `tsc`, Vitest, svgo 4, `node:util.parseArgs`, @clack/prompts, and a JSON config validated with zod. It is a pnpm workspace with `svgworm` (core + CLI) and `@svgworm/react` in `packages/` (published), the Next.js example in `examples/` (documented usage), and the conformance tests of the generated Vue and Svelte components in `tests/conformance` (private), the landing page and docs in `apps/site` (deployed; Astro on Cloudflare Workers static assets, [ADR-0016](docs/adr/0016-project-site-astro-on-cloudflare-workers.md), docs in [ADR-0018](docs/adr/0018-user-docs-on-the-site-rendered-from-docs.md)). Lint and format are Oxlint and Oxfmt on the shared `@jmlweb/*` configs, which supersede ADR-0008's ESLint + Prettier row ([ADR-0011](docs/adr/0011-oxc-lint-format-and-shared-tooling-configs.md)). Release and license are in [ADR-0009](docs/adr/0009-license-versioning-and-release.md).
- **What exists.** `svgworm` compiles a folder of SVGs into a hashed sprite, a stack file, a manifest module, and types, through `src/core` (pure `compile`, plus `build` for the file system) and a thin CLI in `src/cli` (`build`, `check`, `watch`, `init`, and the `migrate svgr` codemod; plain, `--json`, and clack reporters; exit codes 0, 1, 2). The codemod parses code with TypeScript 5 or 6, an optional peer ([ADR-0035](docs/adr/0035-svgr-codemod-parses-with-an-optional-typescript-peer.md)). An optional Vite plugin in `src/vite` is exported as `svgworm/vite` ([ADR-0033](docs/adr/0033-optional-vite-plugin-as-a-svgworm-vite-subpath.md)). `@svgworm/react` exports `createIcon(manifest)`. For Astro, `init` writes a dependency-free `Icon.astro` ([ADR-0017](docs/adr/0017-astro-support-via-generated-icon-astro.md)), and for Vue and Svelte an `Icon.vue` or `Icon.svelte` ([ADR-0034](docs/adr/0034-vue-and-svelte-support-through-init-generated-components.md)); the private `tests/conformance` workspace checks that the Vue and Svelte templates render the same markup as `createIcon` and type-check. `examples/next-app-router` is the documented Next.js 16 path with a zero-client-JS check; `examples/vite-react` is the Vite + React path, through the plugin (`pnpm example:vite:check`); `apps/site` is the Astro one. Spikes may produce throwaway prototypes under `spikes/<task-id>-<slug>/`: evidence, not product code.
- **No new tool, library, or runtime choices without an ADR** in `docs/adr/` (see `.claude/rules/decisions.md`). Runtime dependencies are capped by ADR-0008's budget.
- The old prototype on the `prototype` branch (formerly `main`) is reference material only. Port *ideas*, not code. `main` is the default and release branch.

## Product principles (non-negotiable unless an ADR changes them)

1. **Zero-JS by default.** The default delivery is an external sprite file referenced via `<use href>`. There is no inline sprite mode ([ADR-0024](docs/adr/0024-no-inline-sprite-output.md)). The one opt-in exception is `crossOrigin: "inject"` for sprites on another origin, which needs a small loader script ([ADR-0027](docs/adr/0027-opt-in-cross-origin-sprites-through-an-injecting-loader.md)). This binds what svgworm *generates* (sprites, manifest, types, adapter components): they must never need client JS to render an icon. It does not bind the project's own surfaces: the website (`apps/site`), the examples and tooling may use client-side JS freely.
2. **Deterministic output.** The same input gives byte-identical output on every OS and every run. No dependence on crawl order, timestamps, or locale.
3. **Agnostic core, thin adapters.** The core knows nothing about React or any other framework. Adapters only consume the output contract.
4. **Types are the product.** Icon names must be checked at compile time, and an invalid name must be a type error.
5. **Fail loudly and early.** Name collisions, invalid SVGs, and unsupported features produce clear errors, never silent renames.
6. **Per-icon correctness.** Color handling (mono, stroke, multicolor) is decided per icon, not globally.
7. **CLI UX is a feature, not polish.** Animations, progress, interactive prompts, and end-of-run stats (icons, sprites, sizes, savings, timing) are required. The UX lives in the CLI shell, never in the core, and degrades to plain, stable output when not a TTY (CI, pipes, `--json`).
8. **Modern baseline only.** Target current, maintained versions of runtimes, browsers, and tools. No polyfills or workarounds for legacy versions. The exact range is set in the stack ADR.
9. **Test-first by habit.** Write or sketch the test before the code: a failing test, a snapshot, or a type test. Not dogmatic: spikes and exploratory prototypes may skip it, but product code lands with tests. See `.claude/rules/testing.md`.
10. **Findable by humans and AI agents.** README, package metadata, docs, and CLI help are written to be discovered and understood by search engines and AI agents: clear keywords, `llms.txt`, copy-pasteable examples, a JSON Schema for the config, and full non-interactive use (flags, `--json`, stable exit codes).

Any decision here, in an ADR, or in the docs may be questioned. If you think one is wrong, say so explicitly and propose a change (a superseding ADR for accepted ones). Never silently work around it.

## Commands

Requires Node `^22.20 || >=24.11` and pnpm (pinned by `packageManager`; use Corepack or the pnpm action).

| Command | What it does |
|---------|--------------|
| `pnpm install` | Install the workspace |
| `pnpm build` | `tsc` build of both packages into `dist/` |
| `pnpm test` / `pnpm test:watch` | Vitest: unit and snapshot tests (`*.test.ts`) and type tests (`*.test-d.ts`); once / watch mode |
| `pnpm typecheck` / `pnpm typecheck:ts7` | `tsc --noEmit` per package with TypeScript 6 / with TypeScript 7 via `pnpm dlx` |
| `pnpm lint` / `pnpm lint:fix` | Oxlint (type-aware), including the `src/core` and `@svgworm/react` boundary rules |
| `pnpm format` / `pnpm format:check` | Oxfmt write / check (Markdown is excluded) |
| `pnpm commitlint` | Check a commit message (stdin or `--from`/`--to`); a husky `commit-msg` hook runs it on every commit |
| `pnpm check:packages` | publint and Are the Types Wrong on each package (run `pnpm build` first) |
| `pnpm determinism:fingerprint` | Fingerprint `fixtures/**/*.svg` with the built core (run `pnpm build` first). CI requires identical output on Linux and Windows; `pnpm check:macos` compares macOS |
| `pnpm check:macos` | On a Mac: build, tests on the current Node, and the fingerprint compared with the Linux one from CI for the same commit (needs `gh`, a clean tree and a CI run; exits 1 when it cannot compare). CI has no macOS jobs, so run it before a release and after changes to paths, file watching or Unicode names |
| `pnpm example:build` / `pnpm example:check` | Build the Next.js 16 example in `examples/next-app-router` with Turbopack, or check it: committed svgworm output current, then build, then no icon code in client chunks (run `pnpm build` first) |
| `pnpm example:vite:build` / `pnpm example:vite:check` | Build the Vite + React example in `examples/vite-react`, or check it: committed svgworm output current, then build, then the bundle references the hashed sprite, also under a `base` (run `pnpm build` first) |
| `pnpm site:build` / `pnpm site:check` | Build the landing page in `apps/site` with Astro, or check it: committed svgworm output current, then build, then every icon from the hashed sprite (run `pnpm build` first) |
| `pnpm render:check` | Render every icon of the compiled fixture set in its manifest delivery form (`use`, `img`, `mask`, and `use` after the `crossOrigin: "inject"` loader) in Chromium, Firefox, and WebKit, compare each with the original fixture, and rewrite `tests/render/matrix.json` (pass/fail/skipped only). Needs Playwright browsers (`pnpm exec playwright install chromium firefox webkit`) and `pnpm build` first. Not in `pnpm verify`; CI runs it on Linux and fails when the matrix changes |
| `pnpm schema:generate` | Regenerate `packages/svgworm/svgworm.schema.json` from the zod config schema (run `pnpm build` first; a test fails when it is stale) |
| `pnpm verify` | build, lint, format check, typecheck, tests and package checks. Not TS 7, determinism, the examples, the site or the render matrix |
| `pnpm changeset` | Record a changeset for a user-facing change |

CI (`.github/workflows/ci.yml`) runs on every PR: quality checks, tests on Linux and Windows with Node 22, 24, and 26 (macOS runs locally, `pnpm check:macos`), a TypeScript 7 typecheck, the cross-OS determinism comparison, the Next.js example (Turbopack build and zero-client-JS check), the Vite example, the site check, the browser rendering matrix on Linux (Playwright; `git diff --exit-code tests/render/matrix.json`), commit messages checked with commitlint over the PR range, and a changeset reminder. `.github/workflows/site.yml` deploys `apps/site`: production from `main`, a preview per same-repo PR.

### Shared tooling (jmlweb/tooling)

Lint, format, tsconfig, Vitest defaults and commit rules come from the `@jmlweb/*` packages of [jmlweb/tooling](https://github.com/jmlweb/tooling) ([docs](https://jmlweb.github.io/tooling/), [agent context](https://jmlweb.github.io/tooling/llms-full.txt)), chosen in [ADR-0011](docs/adr/0011-oxc-lint-format-and-shared-tooling-configs.md).

- Versions are pinned exactly. When new versions are published, bump them together, then run `pnpm install`, `pnpm verify` and `pnpm typecheck:ts7`.
- The tooling repo belongs to the project owner. If a shared config needs a local workaround, report it upstream and remove the workaround after the fix is published, instead of keeping it.
- `pnpm install` sets up the husky hook in each checkout. A new worktree needs its own `pnpm install` before the hook runs.

## Workflow (flowstate)

Backlog lives in `.backlog/`. Always use the flowstate skills; never edit index files by hand.

| When | Skill |
|------|-------|
| Session start / choosing work | `/flowstate:next-task`, `/flowstate:overview` |
| Begin work | `/flowstate:learnings` (search relevant tags), then `/flowstate:start-task <id>` |
| Need a design before coding | `/flowstate:idea`, then `/flowstate:review-idea` |
| Blocked / found a bug or a surprise | `/flowstate:block-task` / `/flowstate:report` |
| Non-obvious insight | `/flowstate:add-learning` |
| Finished | `/flowstate:complete-task` |
| New work discovered | `/flowstate:add-task` (don't silently expand scope) |

## Definition of Done

- All acceptance criteria of the task are met and stated in the task's progress log.
- Spikes end with an ADR (accepted or rejected) and a learning, plus updates to `docs/open-questions.md`.
- Any doc made stale by the change is updated in the same change.
- Once code exists: tests were written first or alongside the code, they pass, and output snapshots are reviewed.
- Commits follow Conventional Commits. Never push without explicit permission.

## Docs map

- `docs/vision.md` (why, for whom), `docs/viability.md` (risks, competitors), `docs/requirements.md` (user stories)
- `apps/site/src/content/docs/` (`nextjs`, `astro`, `vite`, `cli`, `config`, `comparison`): the user docs, published at https://svgworm.com/docs (ADR-0018). The README, `llms.txt` and the package READMEs link to the site. The same-named files in `docs/` are one-sentence stubs so old links keep working; edit the site files
- `docs/output-contract.md`: the core/adapter boundary (generated files)
- `docs/traction.md`: how we get users and AI agents to adopt it (human and agent tracks, metrics)
- `docs/release.md`: release checklist and the one-time npm trusted-publishing setup
- `docs/metrics/`: weekly traction snapshots (`traction.jsonl`), `manual.json` for human-known facts, kill-criteria review via `scripts/traction-snapshot.mjs --review`
- `docs/outreach/`: target repo list, upstream issue drafts, launch plan, agent-registry submissions; `docs/posts/`: blog post drafts
- `evals/agent/`: agent eval harness (can an AI agent set svgworm up from the docs alone)
- `skills/svgworm-nextjs/SKILL.md`, `skills/svgworm-astro/SKILL.md`: the agent skills that set svgworm up in a Next.js or an Astro app
- `llms.txt`: summary for AI agents (keep in sync with the README get started and the site's `cli` and `config` docs; the site serves it at `/llms.txt` and builds `/llms-full.txt` from it)
- `docs/open-questions.md`: unknowns, each mapped to a task; `docs/adr/`: decisions, immutable once accepted (supersede, don't edit)
- `.claude/rules/`: focused rules for architecture, decisions, testing, agent workflow (worktree subagent brief, gates by change type), and docs and site writing
