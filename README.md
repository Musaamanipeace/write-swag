# Wheel Typer

Type with a mouse or trackpad in the browser. Currently at Phase 2: web app with mouse controls, Copy button, and action counter.

## Controls (Mouse)
- **Scroll**: Move through characters
- **Left click in the box / press wheel / click letter tile**: Type character
- **Right click in the box**: Space
- **Hold left + scroll**: Delete
- **Hold right + scroll**: Change layer (`abc`, `ABC`, `123`, `symbols`, `emoji`)
- **Left click outside / Escape**: Exit typing mode

## Setup and commands
- `pnpm install`
- `pnpm check`: lint, format check, typecheck, unit & DOM tests, build
- `pnpm test:e2e`: Playwright end-to-end tests
- `pnpm --filter @wheel-typer/web exec vite apps/web`: run local web app

Status: [docs/STATUS.md](docs/STATUS.md). Privacy: all local; no network requests or telemetry.