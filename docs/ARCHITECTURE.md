# Architecture

browser event -> input adapter -> core action -> new state -> panel redraw and text edit.

- `packages/core`: pure state, layers, and reducer (`initialState`, `reduce`, `current`), no DOM or browser APIs (enforced by `packages/core/tsconfig.json`).
- `packages/ui`: Shadow DOM wheel panel (`panel.ts`), mouse input controller (`controller.ts`), and text box read/write adapter (`editor.ts`) dispatching `input` events and skipping password fields.
- `apps/web`: Vite web app hosting a `<textarea>`, Copy/Clear buttons, mode status, and an on-screen action counter.
- `packages/lang` and `apps/extension` are not built yet (Phases 3, 5, 6).
packages/lang: word data and predictor. The web app passes predict() into the UI.
