# Contributing

This repo is maintained by a solo developer, currently not open to outside contributors. This doc exists so both the maintainer and any agent working in this repo follow the same GitHub conventions instead of improvising per session.

## Git flow

This repository follows **one Git flow shared with the Backend and the CMS**: [docs/agents/git-flow.md](docs/agents/git-flow.md) (workspace ADR 0005). Branches, commits, AI attribution, the PR template, merging, releases, hooks and branch protection are all there. The hooks, `commitlint.config.mjs`, `scripts/git-policy.mjs`, `scripts/check-pr-body.sh`, the PR template, `pr-title.yml` and `pr-body.yml` are copied from the workspace: change them there and run `scripts/sync.sh`, never here.

Storefront specifics:

- Hooks: `pre-commit` runs `pnpm run git-policy:test` and `pnpm exec lint-staged` (Prettier on staged files); `pre-push` runs `pnpm run typecheck`; tests run in CI.
- The task runner (`pnpm agent-run`) names branches from the task `kind`: `ui` and `logic` → `feature/<NN>-<slug>`, `refactor` → `chore/<NN>-<slug>`, `docs` → `docs/<NN>-<slug>`.

## CI

`.github/workflows/ci.yml` runs Lint & format, OpenAPI contract regeneration, Typecheck, Unit tests, Production build and the commit message policy on every PR and on push to `main`/`dev`. Builds use public placeholder URLs defined in the workflow; no production credentials are required. OpenAPI regeneration needs access to the pinned contract source. `pr-title.yml` checks the PR title; `pr-body.yml` checks the template sections and AI attribution.

## Development workflow

1. Read the task spec and current diff; continue unfinished work before starting another task. Interactive maintenance explicitly requested by the maintainer may proceed in the current checkout. Task runner eligibility still follows the task lifecycle.
2. Locate the owning module in [the structure guide](docs/canonical/architecture/README.md). Keep Next.js entry points in `app`, domain code in `modules`, reusable UI in `shared`, and test support in `testing`.
3. Write or update the plan for task work. Make one coherent change; update imports, related docs and tests together when moving files.
4. Run focused checks first, then `pnpm lint`, `pnpm format:check`, `pnpm docs:check`, `pnpm typecheck`, `pnpm test` and `pnpm build` for source/config changes. Run affected E2E tests when browser behavior changes. For documentation-only work, run `pnpm docs:check`.
5. Review the diff and record checks and limitations. For a `ready-for-agent` task any agent commits, pushes, opens a PR to `dev`, and squash-merges it once required checks pass and the user has reviewed it and asked for the merge; other work does so only when requested. Never merge into `main` outside a release PR.

Delete obsolete instructions once their replacement is linked from the documentation index. Preserve accepted decisions and useful task evidence; mark historical context explicitly. Do not remove fixtures, generated contracts or public assets solely because an import scan finds no reference.

## Tasks

Tasks are local Markdown files (`docs/supporting/plan/tasks/todo/<NN>-<name>/spec.md`), not GitHub Issues. State is the `status` frontmatter field; see `docs/supporting/plan/README.md` and `docs/agents/issue-tracker.md`.
