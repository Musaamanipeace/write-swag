# Decisions

- 2026-12-07: core tests use node:test via tsx, not Vitest as planned. Reason: Vitest was unavailable offline. Pending user approval.
- 2026-12-07: disabled esbuild build script in pnpm-workspace.yaml (allowBuilds.esbuild: false). Reason: pnpm v12 requires explicit build approval; tsx runs using prebuilt optional binaries without running esbuild postinstall.
- 2026-12-07: migrated unit and DOM tests to Vitest + jsdom, matching docs/PLAN.md. Reason: single runner for pure core tests and DOM adapter tests.
- 2026-12-07: adopted Biome (@biomejs/biome) for lint and format checks. Alternatives: ESLint + Prettier. Reason: single fast tool with zero extra config files.
- 2026-12-08: right click types, left click in the box is space, hold left + scroll deletes (on trial). Reason: wheel press did not work for the user. Cost: move the cursor by clicking outside the box, then back in.
- 2026-12-08: suggestions sit behind the likeliest letter on the wheel. Word data is for personal use.
- 2026-12-08: left click types, right click is space (index finger comfort). Supersedes the earlier mapping.
