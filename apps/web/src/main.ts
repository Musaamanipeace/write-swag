import "./style.css";
import { mountWheelTyper } from "@wheel-typer/ui";

const editor = document.querySelector<HTMLTextAreaElement>("#editor");
const copyBtn = document.querySelector<HTMLButtonElement>("#copy-btn");
const clearBtn = document.querySelector<HTMLButtonElement>("#clear-btn");
const copyStatus = document.querySelector<HTMLElement>("#copy-status");
const modeStatus = document.querySelector<HTMLElement>("#mode-status");
const actionCountEl = document.querySelector<HTMLElement>("#action-count");

if (
  !editor ||
  !copyBtn ||
  !clearBtn ||
  !copyStatus ||
  !modeStatus ||
  !actionCountEl
) {
  throw new Error("Missing required page elements");
}

mountWheelTyper({
  onStateChange(_state, active, actionCount) {
    modeStatus.textContent = active ? "Active" : "Inactive";
    actionCountEl.textContent = String(actionCount);
  },
});

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(editor.value);
    copyStatus.textContent = "Copied!";
  } catch {
    copyStatus.textContent = "Copy failed";
  }
});

clearBtn.addEventListener("click", () => {
  editor.value = "";
  editor.dispatchEvent(new Event("input", { bubbles: true }));
  copyStatus.textContent = "";
});
