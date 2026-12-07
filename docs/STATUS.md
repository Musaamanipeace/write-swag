# Status
Last updated: 2026-12-07
## Done
- 2026-12-07: repo files, agent rules, skills, hook, CI file.
- 2026-12-07: core reducer and unit tests.
- 2026-12-07: moved misplaced .agents, docs, and packages from .githooks/ to repo root.
- 2026-12-07: ran pnpm install, added pnpm-lock.yaml and pnpm-workspace.yaml, updated CI to --frozen-lockfile, verified pnpm check passes (6/6 tests).
- 2026-12-07: saved implementation plan as docs/PLAN.md.
## In progress
- Phase 0 (remaining tooling items blocked on dependency approval)
## Pending
- [ ] Lint and format check; build and test:e2e scripts; e2e in CI
- [ ] Agent setup test in each tool
- [ ] Phase 2: web app, mouse (`packages/ui`, `apps/web`, `e2e`)
## Open questions
- Keep `node:test` via `tsx` or switch to Vitest (for unit + DOM tests as in `docs/PLAN.md`)?
- Which linter/formatter to add (`biome` vs `eslint` + `prettier`)?
- Approve adding Phase 0/2 dependencies (`vitest`, `@vitest/browser` or `jsdom`, `vite`, `@playwright/test`, plus chosen linter/formatter)?
## Known issues
- CI workflow has not been run remotely yet (local pnpm check passes).
