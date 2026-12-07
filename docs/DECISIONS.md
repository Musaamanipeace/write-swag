# Decisions

- 2026-12-07: core tests use node:test via tsx, not Vitest as planned. Reason: Vitest was unavailable offline. Pending user approval.
- 2026-12-07: disabled esbuild build script in pnpm-workspace.yaml (allowBuilds.esbuild: false). Reason: pnpm v12 requires explicit build approval; tsx runs using prebuilt optional binaries without running esbuild postinstall.
