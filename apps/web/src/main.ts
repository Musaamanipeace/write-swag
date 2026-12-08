import "./style.css";
import { type Learned, type Pack, predict } from "@wheel-typer/lang";
import en from "@wheel-typer/lang/data/en.json";
import sw from "@wheel-typer/lang/data/sw.json";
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

const packs: Record<string, Pack> = { en, sw };
const language = document.querySelector<HTMLSelectElement>("#language");
const enabled = !location.search.includes("predict=off");

const load = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const save = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage blocked: keep working without it.
  }
};
if (language) {
  language.value = load("language") === "sw" ? "sw" : "en";
  language.addEventListener("change", () => save("language", language.value));
}
const code = () => language?.value ?? "en";
const learned = (): Learned => JSON.parse(load(`words-${code()}`) ?? "{}");

mountWheelTyper({
  ...(enabled && {
    predict: (before: string) =>
      predict(packs[code()] as Pack, before, learned()),
    onWord(word: string) {
      const all = learned();
      all[word] = (all[word] ?? 0) + 1;
      save(`words-${code()}`, JSON.stringify(all));
    },
  }),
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
