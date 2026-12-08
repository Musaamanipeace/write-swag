# Testing

- `pnpm check`: Biome lint, Biome format check, TypeScript strict typecheck across `packages/core`, `packages/ui`, and `apps/web`, Vitest unit + jsdom DOM tests, and Vite production build.
- `pnpm test:e2e`: Playwright Chromium end-to-end tests (`e2e/web.spec.ts`) covering wheel scroll, middle-click typing, tile click, right-click space, hold-right+scroll layer switching, Delete/New line buttons, Copy button, and Escape exit.

## Manual hardware checks (do not mark passed automatically)
- [ ] Type a full paragraph using only a physical mouse (scroll, left-click type, right-click space, hold right + scroll layer, hold left + scroll delete).
- [ ] Verify middle-click autoscroll (Windows/Linux) and middle-click paste (Linux) stay blocked in typing mode.
- [ ] Verify typing feel and record words per minute vs system on-screen keyboard (Windows, Linux, macOS where available).