// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test } from "vitest";
import { mountWheelTyper, type WheelTyperController } from "../src/index.ts";

let controller: WheelTyperController;
let textarea: HTMLTextAreaElement;
let passwordInput: HTMLInputElement;
let outsideBtn: HTMLButtonElement;

beforeEach(() => {
  document.body.innerHTML = "";
  textarea = document.createElement("textarea");
  passwordInput = document.createElement("input");
  passwordInput.type = "password";
  outsideBtn = document.createElement("button");
  outsideBtn.textContent = "Outside";
  document.body.append(textarea, passwordInput, outsideBtn);
  controller = mountWheelTyper();
});

afterEach(() => {
  controller.destroy();
});

test("activates on textarea focus and ignores password inputs", () => {
  passwordInput.focus();
  expect(controller.isActive()).toBe(false);

  textarea.focus();
  expect(controller.isActive()).toBe(true);
});

test("wheel moves character and prevents default scroll", () => {
  textarea.focus();
  const wheelEvent = new WheelEvent("wheel", { deltaY: 100, cancelable: true });
  document.dispatchEvent(wheelEvent);
  expect(wheelEvent.defaultPrevented).toBe(true);
  expect(controller.getState().index).toBe(1);
});

test("middle click types current character and blocks autoscroll/paste", () => {
  textarea.focus();
  let inputEvents = 0;
  textarea.addEventListener("input", () => {
    inputEvents += 1;
  });

  const down = new MouseEvent("mousedown", {
    button: 1,
    bubbles: true,
    cancelable: true,
  });
  document.dispatchEvent(down);
  const aux = new MouseEvent("auxclick", {
    button: 1,
    bubbles: true,
    cancelable: true,
  });
  document.dispatchEvent(aux);

  expect(down.defaultPrevented).toBe(true);
  expect(aux.defaultPrevented).toBe(true);
  expect(textarea.value).toBe("A");
  expect(inputEvents).toBe(1);
});

const mouse = (type: string, button: number) => {
  const event = new MouseEvent(type, {
    button,
    bubbles: true,
    cancelable: true,
  });
  textarea.dispatchEvent(event);
  return event;
};
const scroll = () =>
  document.dispatchEvent(
    new WheelEvent("wheel", { deltaY: 100, cancelable: true }),
  );

test("left click in the box types and keeps the caret", () => {
  textarea.focus();
  const down = mouse("mousedown", 0);
  mouse("mouseup", 0);
  expect(down.defaultPrevented).toBe(true);
  expect(textarea.value).toBe("A");
});

test("right click in the box is a space and suppresses contextmenu", () => {
  textarea.focus();
  mouse("mousedown", 2);
  const ctx = mouse("contextmenu", 2);
  mouse("mouseup", 2);
  expect(ctx.defaultPrevented).toBe(true);
  expect(textarea.value).toBe(" ");
});

test("hold left + scroll deletes and adds no space", () => {
  textarea.value = "abc";
  textarea.setSelectionRange(3, 3);
  textarea.focus();
  mouse("mousedown", 0);
  scroll();
  scroll();
  mouse("mouseup", 0);
  expect(textarea.value).toBe("a");
});

test("hold right + scroll changes layer and types nothing", () => {
  textarea.focus();
  mouse("mousedown", 2);
  scroll();
  mouse("mouseup", 2);
  expect(controller.getState().layer).toBe("ABC");
  expect(textarea.value).toBe("");
});

test("panel mousedown prevents focus loss and buttons edit text", () => {
  textarea.focus();
  const host = document.querySelector(
    "[data-wheel-typer-panel]",
  ) as HTMLElement;
  const shadow = host.shadowRoot!;
  const tile = shadow.querySelector(
    '[data-testid="current-tile"]',
  ) as HTMLButtonElement;
  const del = shadow.querySelector(
    '[data-testid="btn-delete"]',
  ) as HTMLButtonElement;
  const newline = shadow.querySelector(
    '[data-testid="btn-newline"]',
  ) as HTMLButtonElement;

  const panelMouseDown = new MouseEvent("mousedown", {
    button: 0,
    bubbles: true,
    cancelable: true,
  });
  tile.dispatchEvent(panelMouseDown);
  expect(panelMouseDown.defaultPrevented).toBe(true);

  tile.click();
  newline.click();
  expect(textarea.value).toBe("A\n");

  del.click();
  expect(textarea.value).toBe("A");
});

test("exits on Escape, left click outside, and window blur", async () => {
  textarea.focus();
  expect(controller.isActive()).toBe(true);

  document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
  expect(controller.isActive()).toBe(false);

  // Clicking the already-focused textarea re-activates typing mode.
  textarea.dispatchEvent(
    new MouseEvent("mousedown", { button: 0, bubbles: true }),
  );
  await Promise.resolve();
  expect(controller.isActive()).toBe(true);
  outsideBtn.dispatchEvent(
    new MouseEvent("mousedown", { button: 0, bubbles: true }),
  );
  expect(controller.isActive()).toBe(false);

  textarea.blur();
  textarea.focus();
  expect(controller.isActive()).toBe(true);
  window.dispatchEvent(new Event("blur"));
  expect(controller.isActive()).toBe(false);
});
