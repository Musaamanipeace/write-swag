---
name: git-workflow
description: Use before committing, pushing or opening a pull request.
---

Read WORKFLOW_MODE in AGENTS.md.

All modes: small Conventional Commits. Run pnpm check first. Never bypass hooks, force-push main, or commit secrets or build output.

solo: commit directly to main, no feature branches. git pull --rebase before work. Push only when the user asks.

collaborative: contributors fork, branch in the fork, and open a pull request to main. One topic per pull request. Merge only with passing CI and maintainer review.
