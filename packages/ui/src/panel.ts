import { type Action, current, LAYERS, type State } from "@wheel-typer/core";

const STYLES = `
:host {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2147483647;
  font-family: system-ui, -apple-system, sans-serif;
}
.panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 16px;
  border-radius: 14px;
  background: #18181b;
  color: #f4f4f5;
  border: 1px solid #3f3f46;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
  user-select: none;
  min-width: 320px;
}
.panel[hidden] {
  display: none;
}
.top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: #a1a1aa;
}
.layer {
  padding: 2px 8px;
  border-radius: 999px;
  background: #27272a;
  color: #e4e4e7;
  font-weight: 600;
}
.wheel {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.tile {
  min-width: 42px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  border: 1px solid #3f3f46;
  background: #27272a;
  color: #d4d4d8;
  font-size: 18px;
  cursor: pointer;
}
.tile.active {
  min-width: 54px;
  height: 54px;
  background: #2563eb;
  border-color: #60a5fa;
  color: #ffffff;
  font-size: 24px;
  font-weight: 700;
}
.tile.dim {
  opacity: 0.45;
  cursor: default;
}
.actions {
  display: flex;
  justify-content: center;
  gap: 8px;
}
.btn {
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid #3f3f46;
  background: #27272a;
  color: #f4f4f5;
  font-size: 13px;
  cursor: pointer;
}
.btn:hover {
  background: #3f3f46;
}
`;

const wrap = (n: number, size: number) => ((n % size) + size) % size;

export interface WheelPanel {
  host: HTMLElement;
  render(state: State, active: boolean): void;
  destroy(): void;
}

/** Creates the Shadow DOM wheel panel and wires panel button clicks. */
export function createWheelPanel(
  container: HTMLElement,
  onAction: (action: Action) => void,
  onExit: () => void,
): WheelPanel {
  const host = document.createElement("div");
  host.dataset.wheelTyperPanel = "true";
  const shadow = host.attachShadow({ mode: "open" });

  const style = document.createElement("style");
  style.textContent = STYLES;

  const panel = document.createElement("div");
  panel.className = "panel";
  panel.hidden = true;
  panel.setAttribute("role", "toolbar");
  panel.setAttribute("aria-label", "Wheel Typer");

  // Keep focus in the active text box when clicking panel buttons.
  panel.addEventListener("mousedown", (e) => {
    e.preventDefault();
  });

  const top = document.createElement("div");
  top.className = "top";
  const layerBadge = document.createElement("span");
  layerBadge.className = "layer";
  const hint = document.createElement("span");
  hint.textContent =
    "Scroll: move · Wheel/Tile: type · Right: space · Hold right+Scroll: layer";
  top.append(layerBadge, hint);

  const wheel = document.createElement("div");
  wheel.className = "wheel";

  const tileButtons: HTMLButtonElement[] = [];
  for (const offset of [-2, -1, 0, 1, 2]) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = offset === 0 ? "tile active" : "tile dim";
    btn.tabIndex = -1;
    if (offset === 0) {
      btn.setAttribute("data-testid", "current-tile");
      btn.addEventListener("click", () => onAction({ type: "select" }));
    } else {
      btn.addEventListener("click", () =>
        onAction({ type: "move", steps: offset }),
      );
    }
    tileButtons.push(btn);
    wheel.append(btn);
  }

  const actions = document.createElement("div");
  actions.className = "actions";

  const makeButton = (label: string, testId: string, onClick: () => void) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn";
    btn.tabIndex = -1;
    btn.textContent = label;
    btn.setAttribute("data-testid", testId);
    btn.addEventListener("click", onClick);
    return btn;
  };

  actions.append(
    makeButton("Space", "btn-space", () => onAction({ type: "space" })),
    makeButton("New line", "btn-newline", () => onAction({ type: "newline" })),
    makeButton("Delete", "btn-delete", () => onAction({ type: "delete" })),
    makeButton("Exit", "btn-exit", onExit),
  );

  panel.append(top, wheel, actions);
  shadow.append(style, panel);
  container.append(host);

  return {
    host,
    render(state: State, active: boolean) {
      panel.hidden = !active;
      if (!active) return;

      layerBadge.textContent = state.layer;
      const chars = LAYERS[state.layer];
      const offsets = [-2, -1, 0, 1, 2];
      offsets.forEach((offset, idx) => {
        const btn = tileButtons[idx];
        if (!btn) return;
        if (offset === 0) {
          btn.textContent = current(state);
        } else {
          const char = chars[wrap(state.index + offset, chars.length)] ?? "";
          btn.textContent = char;
        }
      });
    },
    destroy() {
      host.remove();
    },
  };
}
