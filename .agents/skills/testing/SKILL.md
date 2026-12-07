---
name: testing
description: Use when adding or changing behaviour, fixing a bug, or before committing.
---

1. Bug fix: write a failing test first, then fix.
2. New behaviour: test normal, boundary and failure cases.
3. core: unit tests. Adapters: DOM tests. User flows: Playwright.
4. Run pnpm check. Run pnpm test:e2e for UI, input or extension changes.
5. Docs-only changes need no new tests.
6. If a test cannot run here, say so and list it under Pending.
7. Add hardware checks to docs/TESTING.md. Never mark them passed yourself.
