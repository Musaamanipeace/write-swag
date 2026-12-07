# Agent rules

Project: Wheel Typer. Type with a mouse or trackpad in the browser.

## Every session
1. Read docs/STATUS.md and docs/DECISIONS.md.
2. Run git status. Report uncommitted changes before editing.
3. State the task and the files likely to change.

## Response style
- No greetings, praise, pleasantries, apologies or filler.
- Report facts. State failures and unverified items plainly.
- Never claim a test passed unless it ran in this session.

## Work rules
- Ask before: changing controls or architecture, adding a dependency or permission, deleting files, rewriting history, pushing.
- If a requirement is ambiguous, ask. Do not guess.
- packages/core must not use DOM or browser APIs.
- No network requests, telemetry or secrets.
- TypeScript strict mode. No unexplained any.
- Never delete, skip or weaken a test to make it pass.

## Done means
1. Tests written or updated for the change.
2. pnpm check passes. Run pnpm test:e2e if UI, input or extension changed.
3. Docs updated (skill: update-docs).
4. Committed (skill: git-workflow).
5. Final report (skill: report).

## Mode
WORKFLOW_MODE: solo
