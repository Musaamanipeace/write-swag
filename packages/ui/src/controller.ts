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
    }
    notify();
  };

  const panel = createWheelPanel(container, dispatch, exit);

  const activate = (target: TextBoxElement) => {
    const { text, cursor } = readTarget(target);
    activeTarget = target;
    state = initialState(text, cursor);
    rightDown = false;
    rightScrolled = false;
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
      if (isEditableTarget(e.target)) {
        // Defer slightly so the browser updates selectionStart on click.
        const target = e.target;
        queueMicrotask(() => activate(target));
        return;
      }
      if (!isInsidePanelOrTarget(e.target)) {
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

    if (e.button === 2) {
      e.preventDefault();
      rightDown = true;
      rightScrolled = false;
    }
  };

  const onMouseUp = (e: MouseEvent) => {
    if (!activeTarget || e.button !== 2) return;
    e.preventDefault();
    const shouldSpace = rightDown && !rightScrolled;
    rightDown = false;
    rightScrolled = false;
    if (shouldSpace) {
      dispatch({ type: "space" });
    }
  };

  const onAuxClick = (e: MouseEvent) => {
    if (!activeTarget) return;
    if (e.button === 1 || e.button === 2) {
      e.preventDefault();
    }
  };

  const onContextMenu = (e: MouseEvent) => {
    if (!activeTarget) return;
    e.preventDefault();
  };

  const onWheel = (e: WheelEvent) => {
    if (!activeTarget || e.deltaY === 0) return;
    e.preventDefault();
    const steps = e.deltaY > 0 ? 1 : -1;
    if (rightDown) {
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
