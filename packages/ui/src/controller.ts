import {
  type Action,
  initialState,
  reduce,
  type State,
} from "@wheel-typer/core";
import {
  isEditableTarget,
  readTarget,
  type TextBoxElement,
  writeTarget,
} from "./editor.ts";
import { createWheelPanel } from "./panel.ts";

export interface MountOptions {
  container?: HTMLElement;
  predict?: (before: string) => { words: string[]; start?: string | undefined };
  onWord?: (word: string) => void;
  root?: Document;
  onStateChange?: (state: State, active: boolean, actionCount: number) => void;
}

export interface WheelTyperController {
  isActive(): boolean;
  getState(): State;
  getActionCount(): number;
  exit(): void;
  destroy(): void;
}

/** Mounts the Wheel Typer panel and mouse/keyboard listeners on a document. */
export function mountWheelTyper(
  options: MountOptions = {},
): WheelTyperController {
  const doc = options.root ?? document;
  const container = options.container ?? doc.body;

  let activeTarget: TextBoxElement | null = null;
  let state: State = initialState();
  let actionCount = 0;
  let rightDown = false;
  let rightScrolled = false;
  let leftDown = false;
  let leftScrolled = false;

  const refresh = () => {
    if (!options.predict || (state.layer !== "abc" && state.layer !== "ABC")) {
      state = { ...state, words: [], pick: 0 };
      return;
    }
    const { words, start } = options.predict(state.text.slice(0, state.cursor));
    state = reduce(state, {
      type: "suggest",
      words,
      ...(start ? { start } : {}),
    });
  };

  const notify = () => {
    const active = activeTarget !== null;
    panel.render(state, active);
    options.onStateChange?.(state, active, actionCount);
  };

  const exit = () => {
    if (!activeTarget) return;
    activeTarget = null;
    rightDown = false;
    rightScrolled = false;
    leftDown = false;
    leftScrolled = false;
    notify();
  };

  const dispatch = (action: Action) => {
    if (!activeTarget) return;
    // Sync cursor/text from target before applying action in case user moved caret.
    const { text, cursor } = readTarget(activeTarget);
    const synced =
      text === state.text && cursor === state.cursor
        ? state
        : { ...state, text, cursor };
    const next = reduce(synced, action);
    actionCount += 1;
    state = next;
    if (next.text !== synced.text || next.cursor !== synced.cursor) {
      writeTarget(activeTarget, next.text, next.cursor);
      const done = next.text
        .slice(0, next.cursor)
        .match(/([\p{L}']+)[ .,?!]+$/u)?.[1];
      if (done && next.cursor > synced.cursor)
        options.onWord?.(done.toLowerCase());
      refresh();
    } else if (action.type === "layer") {
      refresh();
    }
    notify();
  };

  const panel = createWheelPanel(container, dispatch, exit);

  const activate = (target: TextBoxElement) => {
    const { text, cursor } = readTarget(target);
    activeTarget = target;
    state = initialState(text, cursor);
    refresh();
    rightDown = false;
    rightScrolled = false;
    leftDown = false;
    leftScrolled = false;
    notify();
  };

  const isInsidePanelOrTarget = (target: EventTarget | null) => {
    if (!(target instanceof Node)) return false;
    if (target === panel.host || panel.host.contains(target)) return true;
    return (
      activeTarget !== null &&
      (target === activeTarget || activeTarget.contains(target))
    );
  };

  const onMouseDown = (e: MouseEvent) => {
    if (e.button === 0) {
      if (activeTarget && e.target === activeTarget) {
        // Keep the caret still: this click types, or starts a delete gesture.
        e.preventDefault();
        leftDown = true;
        leftScrolled = false;
      } else if (isEditableTarget(e.target)) {
        // The first click only turns typing mode on.
        const target = e.target;
        queueMicrotask(() => activate(target));
      } else if (!isInsidePanelOrTarget(e.target)) {
        exit();
      }
      return;
    }

    if (!activeTarget) return;

    if (e.button === 1) {
      e.preventDefault();
      dispatch({ type: "select" });
      return;
    }

    if (e.button === 2 && isInsidePanelOrTarget(e.target)) {
      e.preventDefault();
      rightDown = true;
      rightScrolled = false;
    }
  };

  const onMouseUp = (e: MouseEvent) => {
    const inside = isInsidePanelOrTarget(e.target);
    if (e.button === 0 && leftDown) {
      leftDown = false;
      if (!leftScrolled && inside) dispatch({ type: "select" });
    } else if (e.button === 2 && rightDown) {
      e.preventDefault();
      rightDown = false;
      if (!rightScrolled && inside) dispatch({ type: "space" });
    }
  };

  const onAuxClick = (e: MouseEvent) => {
    if (!activeTarget) return;
    if (e.button === 1 || e.button === 2) {
      e.preventDefault();
    }
  };

  const onContextMenu = (e: MouseEvent) => {
    if (!activeTarget || !isInsidePanelOrTarget(e.target)) return;
    e.preventDefault();
  };

  const onWheel = (e: WheelEvent) => {
    if (!activeTarget || e.deltaY === 0) return;
    e.preventDefault();
    const steps = e.deltaY > 0 ? 1 : -1;
    if (leftDown) {
      leftScrolled = true;
      dispatch({ type: "delete" });
    } else if (rightDown) {
      rightScrolled = true;
      dispatch({ type: "layer", steps });
    } else {
      dispatch({ type: "move", steps });
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      exit();
    }
  };

  const onFocusIn = (e: FocusEvent) => {
    if (isEditableTarget(e.target)) {
      activate(e.target);
    } else if (activeTarget && !isInsidePanelOrTarget(e.target)) {
      exit();
    }
  };

  const onVisibilityChange = () => {
    if (doc.hidden) exit();
  };

  const onWindowBlur = () => exit();

  doc.addEventListener("mousedown", onMouseDown);
  doc.addEventListener("mouseup", onMouseUp);
  doc.addEventListener("auxclick", onAuxClick);
  doc.addEventListener("contextmenu", onContextMenu);
  doc.addEventListener("wheel", onWheel, { passive: false });
  doc.addEventListener("keydown", onKeyDown);
  doc.addEventListener("focusin", onFocusIn);
  doc.addEventListener("visibilitychange", onVisibilityChange);
  window.addEventListener("blur", onWindowBlur);

  return {
    isActive: () => activeTarget !== null,
    getState: () => state,
    getActionCount: () => actionCount,
    exit,
    destroy() {
      exit();
      doc.removeEventListener("mousedown", onMouseDown);
      doc.removeEventListener("mouseup", onMouseUp);
      doc.removeEventListener("auxclick", onAuxClick);
      doc.removeEventListener("contextmenu", onContextMenu);
      doc.removeEventListener("wheel", onWheel);
      doc.removeEventListener("keydown", onKeyDown);
      doc.removeEventListener("focusin", onFocusIn);
      doc.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("blur", onWindowBlur);
      panel.destroy();
    },
  };
}
