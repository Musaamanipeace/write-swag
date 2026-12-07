export type TextBoxElement = HTMLInputElement | HTMLTextAreaElement;

const NON_TEXT_INPUT_TYPES = new Set([
  "button",
  "checkbox",
  "color",
  "date",
  "datetime-local",
  "file",
  "hidden",
  "image",
  "month",
  "password",
  "radio",
  "range",
  "reset",
  "submit",
  "time",
  "week",
]);

/** Returns true when `el` is a non-password, editable input or textarea. */
export function isEditableTarget(el: EventTarget | null): el is TextBoxElement {
  if (el instanceof HTMLTextAreaElement) {
    return !el.readOnly && !el.disabled;
  }
  if (el instanceof HTMLInputElement) {
    return (
      !el.readOnly &&
      !el.disabled &&
      !NON_TEXT_INPUT_TYPES.has(el.type.toLowerCase())
    );
  }
  return false;
}

/** Reads text and cursor offset from a text box. */
export function readTarget(el: TextBoxElement): {
  text: string;
  cursor: number;
} {
  return {
    text: el.value,
    cursor: el.selectionStart ?? el.value.length,
  };
}

/** Writes text and cursor offset to a text box and dispatches an input event. */
export function writeTarget(
  el: TextBoxElement,
  text: string,
  cursor: number,
): void {
  const proto =
    el instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  const descriptor = Object.getOwnPropertyDescriptor(proto, "value");
  if (descriptor?.set) {
    descriptor.set.call(el, text);
  } else {
    el.value = text;
  }
  el.setSelectionRange(cursor, cursor);
  el.dispatchEvent(new Event("input", { bubbles: true }));
}
