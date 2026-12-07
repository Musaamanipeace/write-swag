export const LAYERS = {
  abc: [..."abcdefghijklmnopqrstuvwxyz"],
  ABC: [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"],
  "123": [..."0123456789"],
  symbols: [...".,?!'\"-:;()@#&/+=_%*"],
  emoji: ["😀", "😂", "😊", "😍", "😢", "👍", "🙏", "🔥", "🎉", "❤️"],
};
export type Layer = keyof typeof LAYERS;
const ORDER: Layer[] = ["abc", "ABC", "123", "symbols", "emoji"];

export interface State {
  text: string;
  cursor: number;
  layer: Layer;
  index: number;
}
export type Action =
  | { type: "move" | "layer"; steps: number }
  | { type: "select" | "space" | "newline" | "delete" };

export const initialState = (text = "", cursor = text.length): State => ({
  text,
  cursor: Math.max(0, Math.min(cursor, text.length)),
  layer: "abc",
  index: 0,
});

const wrap = (n: number, size: number) => ((n % size) + size) % size;
const startsSentence = (before: string) => /(^|[.!?]\s+|\n\s*)$/.test(before);

function insert(s: State, value: string): State {
  const text = s.text.slice(0, s.cursor) + value + s.text.slice(s.cursor);
  return { ...s, text, cursor: s.cursor + value.length };
}

export const current = (s: State): string => {
  const char = LAYERS[s.layer][s.index]!;
  return s.layer === "abc" && startsSentence(s.text.slice(0, s.cursor))
    ? char.toUpperCase()
    : char;
};

export function reduce(s: State, a: Action): State {
  switch (a.type) {
    case "move":
      return { ...s, index: wrap(s.index + a.steps, LAYERS[s.layer].length) };
    case "layer":
      return {
        ...s,
        layer: ORDER[wrap(ORDER.indexOf(s.layer) + a.steps, ORDER.length)]!,
        index: 0,
      };
    case "select":
      return insert(s, current(s));
    case "space":
      return insert(s, " ");
    case "newline":
      return insert(s, "\n");
    case "delete": {
      const parts = [
        ...new Intl.Segmenter().segment(s.text.slice(0, s.cursor)),
      ];
      const last = parts.at(-1);
      if (!last) return s;
      return {
        ...s,
        text: s.text.slice(0, last.index) + s.text.slice(s.cursor),
        cursor: last.index,
      };
    }
  }
}
