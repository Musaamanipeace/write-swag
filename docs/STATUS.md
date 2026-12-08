# Status
Last updated: 2026-12-08
## Done
- 2026-12-08: swapped click mapping; wheel tiles show suggestions.
- 2026-12-08: Phase 3 and 5 first version (packages/lang). Data sources: packages/lang/SOURCES.md.
- 2026-12-08: new mouse controls (see DECISIONS.md).
- 2026-12-07: repo files, agent rules, skills, hook, CI file.
- 2026-12-07: core reducer and unit tests.
- 2026-12-07: moved misplaced .agents, docs, and packages from .githooks/ to repo root.
- 2026-12-07: ran pnpm install, added pnpm-lock.yaml and pnpm-workspace.yaml, updated CI to --frozen-lockfile, verified pnpm check passes (6/6 tests).
- 2026-12-07: saved implementation plan as docs/PLAN.md.
- 2026-12-07: updated AGENTS.md so adding dependencies does not require prior approval.
- 2026-12-07: finished Phase 0 tooling (Biome lint + format, Vitest + jsdom, Vite build, Playwright e2e, CI e2e step).
- 2026-12-07: built Phase 2 (`packages/ui` Shadow DOM panel + mouse input controller, `apps/web` Vite web app with Copy/Clear buttons and action counter, DOM + e2e tests).
## In progress
- Phase 2 manual hardware verification and go/no-go review before Phase 3 (Prediction).
## Pending
- [ ] Manual hardware checks in docs/TESTING.md (mouse typing feel, WPM vs OSK, Windows/Linux/macOS, middle-click autoscroll/paste)
- [ ] Agent setup test in each tool
- [ ] Phase 3: Prediction (`packages/lang`, suggestions, smart start letter, learned words)
## Open questions
- None.
## Known issues
- CI workflow has not been run remotely yet.