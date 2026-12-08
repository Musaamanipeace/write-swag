# Wheel Typer: implementation plan

7 December 2026 · Working name, change as needed

## Scope and assumptions

A browser tool for typing with a mouse or trackpad: first a web app with its own text box and Copy button, then an extension that types into web pages.

| Item | Assumption until changed |
| --- | --- |
| Languages | English first, Swahili second |
| Browsers | Chrome and Edge, then Firefox, then Safari |
| Stack | TypeScript, pnpm workspaces, Vite, WXT, Vitest, Playwright |
| UI | Plain DOM and CSS in a Shadow DOM |
| Data | All local. No server, accounts or telemetry |
| Out of scope | Phones, system-wide typing, Google Docs, non-alphabetic input methods |

## Controls

| Action | Mouse | Trackpad |
| --- | --- | --- |
| Move through characters | Scroll | Two-finger swipe up/down |
| Type character | Left click in the box, press wheel, or click the letter tile | Click or tap the letter tile |
| Space | Right click in the box | To be decided in phase 4 |
| Delete | Hold left + scroll, or panel button | Panel button |
| Change layer (abc, ABC, 123, symbols, emoji) | Hold right + scroll | Two-finger swipe left/right |
| Suggestion, delete, new line, language | Panel buttons | Panel buttons |
| Exit | Left click outside the panel and text boxes | Same |

Rules:

- Clicking in a text box turns typing mode on at that cursor position.
- Letters keep a fixed order. The highlight starts on the most likely next letter.
- A chosen suggestion adds a space. Punctuation typed next removes it where needed.
- Sentences are capitalised automatically.
- A right press followed by scrolling changes layer and types no space.
- Clicking the panel never moves focus away from the text box.

## Architecture

```
wheel-typer/
  AGENTS.md
  README.md  CONTRIBUTING.md  CHANGELOG.md  SECURITY.md  LICENSE
  .agents/skills/<name>/SKILL.md
  .githooks/pre-push
  .github/workflows/ci.yml
  .github/pull_request_template.md
  docs/STATUS.md  docs/ARCHITECTURE.md  docs/DECISIONS.md  docs/TESTING.md
  packages/core/        state, layers, editing, prediction (no DOM)
  packages/ui/          panel and input handling
  packages/lang/        en.json, sw.json, sources and licences
  apps/web/             Vite web app
  apps/extension/       WXT extension
  e2e/                  Playwright tests
```

Flow: browser event → input adapter (mouse or trackpad) → core action → new state → panel redraw and text edit.

- `core` receives actions such as `next`, `select`, `space`, `layer`. It knows nothing about devices.
- Text editing sits behind one interface, with versions for `input`/`textarea` and `contenteditable`.
- Prediction uses word frequency, then word pairs, then the user's learned words.

## Phases

Each phase ends only when its exit check passes and the docs are updated.

| Phase | Work | Exit check |
| --- | --- | --- |
| 0. Repo | Files, skills, tooling, hook, CI | `pnpm check` passes locally and in CI. Each agent tool passes the setup test below |
| 1. Core | Layers, wrap-around selection, space, delete, capitalisation | Unit tests cover every action and edge case |
| 2. Web app, mouse | Panel, event handling, Copy button | A paragraph can be typed and copied using only a mouse, on Windows, Linux and macOS where available |
| 3. Prediction | English pack, suggestions, smart start letter, learned words | Actions per character measured and lower than in phase 2 |
| 4. Trackpad | Distance threshold, momentum limit, sensitivity, mode setting | A paragraph typed without overshoot being a recurring problem |
| 5. Swahili | Language pack and switcher | Switching keeps text and cursor intact |
| 6. Extension | WXT, toolbar launch, text insertion | Works on a test page with input, textarea, contenteditable and a React-controlled input |
| 7. Release | Firefox, accessibility pass, privacy note, store packages | Release checklist complete |
| 8. Safari | Apple packaging and testing on a Mac | Same tests as phase 6, run by hand |

After phase 2, stop and decide whether the typing feel justifies continuing. Record words per minute and compare with your system's on-screen keyboard.

### Technical points to handle

- Register the wheel listener with `passive: false` so scrolling can be blocked in typing mode.
- Track right press and release with `mousedown`/`mouseup` and suppress `contextmenu`, whose timing differs between systems.
- Block middle-click autoscroll and Linux middle-click paste. Test both.
- Always release the wheel on exit, Escape, tab change or error.
- Never activate in password fields.
- Request `activeTab` and `scripting` instead of access to all sites. The user relaunches after navigating.
- Insert text so that the page's `input` events fire.

## Testing

| Layer | Tool | Covers |
| --- | --- | --- |
| Unit | Vitest | Core, prediction, language pack validation |
| DOM | Vitest with a DOM environment | Adapters and text insertion |
| End to end | Playwright | Wheel, clicks, focus, exit, copy, extension in Chromium |
| Manual | `docs/TESTING.md` checklist | Real mice and trackpads, Firefox and Safari extension, each OS |

Simulated events cannot prove how real hardware feels, so manual results are recorded separately.

## Agent setup

The core rules go in `AGENTS.md`, which is meant to be read every session. Skills hold the longer procedures and load on demand.

| Tool | Reads | Note |
| --- | --- | --- |
| agy | `AGENTS.md`, `.agents/skills/` | Project skill folder is shared |
| OpenCode | `AGENTS.md`, `.agents/skills/` | No extra setup expected |
| Kilo Code | `AGENTS.md`, `.agents/skills/` | No extra setup expected |
| Google AI Studio | Verify | Its Playground agents load these files. I found no statement that Build mode does |

Setup test for each tool: ask "List the project rules and skills you loaded." If rules are missing, paste: `Read AGENTS.md and the relevant SKILL.md files in .agents/skills/ before any work.`

Use AI Studio for the web app only. It syncs with GitHub both ways, so pull before starting and run `pnpm check` locally on what it pushes. Reject changes that add React, a server or a Gemini API dependency.

Use one agent at a time on the repo.

### AGENTS.md

```markdown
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
- Ask before: changing controls or architecture, adding a dependency or
  permission, deleting files, rewriting history, pushing.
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
```

### .agents/skills/report/SKILL.md

```markdown
---
name: report
description: Use at the end of every task and whenever reporting status.
---

No greetings, apologies, praise or closing remarks.
Use this format. Write "None" for empty sections.

## Done
Changes made, with file paths.
## Tests
Commands run and results. Anything not run, and why.
## Pending
Remaining work, in priority order.
## Questions
Open decisions that need the user. Give options and a recommendation.
## Suggestions
Up to three concrete improvements or risks. Do not implement unasked.
```

### .agents/skills/update-docs/SKILL.md

```markdown
---
name: update-docs
description: Use after any change to code, config, behaviour or decisions, and before committing.
---

1. docs/STATUS.md: update Done, In progress, Pending, Open questions,
   Known issues. Date each Done entry. Do this even if work is unfinished.
2. CHANGELOG.md: add user-visible changes under Unreleased.
3. docs/DECISIONS.md: add date, decision, reason, alternatives.
4. docs/ARCHITECTURE.md: update if modules or data flow changed.
5. docs/TESTING.md: update if test commands or manual checks changed.
6. README.md and CONTRIBUTING.md: update if setup, usage or workflow changed.
7. Search docs for statements the change made false and fix them.
```

### .agents/skills/testing/SKILL.md

```markdown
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
7. Add hardware checks to the manual list in docs/TESTING.md.
   Never mark them passed yourself.
```

### .agents/skills/clarify/SKILL.md

```markdown
---
name: clarify
description: Use before starting a feature or when requirements or design are unclear.
---

1. List what is unknown.
2. Ask only questions whose answers change the work. Maximum three at once.
3. For each, give options and a recommendation.
4. Suggest a simpler or safer approach if one exists.
5. Record unanswered questions in docs/STATUS.md.
```

### .agents/skills/git-workflow/SKILL.md

```markdown
---
name: git-workflow
description: Use before committing, pushing or opening a pull request.
---

Read WORKFLOW_MODE in AGENTS.md.

All modes:
- Small commits, Conventional Commits messages (feat:, fix:, docs:, test:, chore:).
- Run pnpm check first. Never bypass hooks. Never force-push main.
- Never commit secrets or build output.

solo:
- Commit directly to main. No feature branches.
- git pull --rebase before work. Push only when the user asks.

collaborative:
- Contributors fork, branch in the fork, and open a pull request to main.
- One topic per pull request. Fill in the template.
- Do not merge without passing CI and maintainer review.
```

## Repo files

`docs/STATUS.md`:

```markdown
# Status
Last updated:
## Done
## In progress
## Pending
- [ ] Phase 0
## Open questions
## Known issues
```

`.githooks/pre-push` (make executable, enable with `git config core.hooksPath .githooks`):

```sh
#!/bin/sh
pnpm check
```

Root `package.json` scripts the agent must create:

- `check`: lint, format check, type check, unit and DOM tests, build
- `test:e2e`: Playwright
- `prepare`: set the hooks path

`.github/workflows/ci.yml` requirements: run on pushes to `main` and on pull requests, install with a frozen lockfile, run `pnpm check` and `pnpm test:e2e`, use read-only permissions.

`.github/pull_request_template.md`:

```markdown
## Change
## Reason
## Tests run
## Manual checks (device, OS, browser)
- [ ] Docs updated
- [ ] No new permissions or dependencies, or explained above
```

Other files:

- `README.md`: purpose, controls, setup, commands, status link, privacy.
- `CONTRIBUTING.md`: fork and pull request steps, `pnpm check`, code rules.
- `SECURITY.md`: how to report a vulnerability privately.
- `LICENSE`: choose before inviting contributors.
- Language packs: record each word list's source and licence. Use only lists that allow redistribution.

When collaboration starts: set `WORKFLOW_MODE: collaborative`, protect `main`, require CI and one review.

## First prompt

Save this plan as `docs/PLAN.md` in an empty repo, then send:

```
Read docs/PLAN.md. Do Phase 0 only. Create AGENTS.md and the skills exactly
as written. Ask your open questions first. Finish with the report format.
```

## Open questions

1. Are English and Swahili the right first languages?
2. Which licence? I suggest MIT for easy contribution.
3. Should agents push after committing, or only when asked? The plan says only when asked.
4. Which hardware and operating systems can you test on?

## Suggestions

- Treat phase 2 as a go or no-go test before building prediction or the extension.
- Add an on-screen action counter early, so layout changes can be compared with numbers.
- Keep an undo for the last accepted suggestion.
