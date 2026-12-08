import { expect, test } from "vitest";
import { predict } from "../src/index.ts";

const pack = {
  words: ["the", "habari", "hapa", "hello"],
  next: { za: ["leo"] },
};

test("completes a partial word and picks the next letter", () => {
  expect(predict(pack, "Ha")).toEqual({
    words: ["habari", "hapa"],
    start: "b",
  });
});
test("suggests the following word after a space", () => {
  expect(predict(pack, "habari za ").words).toEqual(["leo"]);
});
test("ranks learned words first", () => {
  expect(predict(pack, "h", { hodi: 2 }).words[0]).toBe("hodi");
});
