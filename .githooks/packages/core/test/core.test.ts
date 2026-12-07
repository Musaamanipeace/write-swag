import { test } from "node:test";
import assert from "node:assert/strict";
import { initialState, reduce, current, type Action, type State } from "../src/index.ts";

const run = (s: State, ...a: Action[]) => a.reduce(reduce, s);

test("movement wraps both ways", () => {
  assert.equal(current(run(initialState("x"), { type: "move", steps: -1 })), "z");
  assert.equal(current(run(initialState("x"), { type: "move", steps: 27 })), "b");
});
test("capitalises sentence starts only", () => {
  for (const t of ["", "Hi. ", "Hi\n"]) assert.equal(current(initialState(t)), "A");
  for (const t of ["Hi ", "3."]) assert.equal(current(initialState(t)), "a");
});
test("inserts at the cursor", () => {
  const s = run(initialState("ac", 1), { type: "select" }, { type: "space" }, { type: "newline" });
  assert.equal(s.text, "aa \nc");
  assert.equal(s.cursor, 4);
});
test("layers cycle and reset the highlight", () => {
  const s = run(initialState(), { type: "move", steps: 3 }, { type: "layer", steps: -1 });
  assert.deepEqual([s.layer, s.index], ["emoji", 0]);
});
test("delete removes a whole emoji and is safe at the start", () => {
  assert.equal(reduce(initialState("a❤️"), { type: "delete" }).text, "a");
  assert.equal(reduce(initialState("a👍b", 3), { type: "delete" }).text, "ab");
  assert.equal(reduce(initialState("ab", 0), { type: "delete" }).text, "ab");
});
test("cursor is clamped", () => assert.equal(initialState("ab", 9).cursor, 2));
