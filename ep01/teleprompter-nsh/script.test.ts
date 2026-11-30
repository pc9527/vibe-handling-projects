import { expect, test } from "nsh/test";
import { BUILTIN } from "./scripts";
import { countWords, durationSeconds, formatTime, parseScript, pointsPerSecond } from "./script";

test("one sentence per line: a whole line in (( )) is a cue, an inline [ ] is a placeholder", () => {
  const lines = parseScript("Hello [NAME], hi.\r\n((Look at the camera))\n\n\nSecond line.\n[All placeholder]");
  expect(lines).toHaveLength(5);
  expect(lines[0]).toEqual({
    kind: "text",
    segments: [
      { text: "Hello ", placeholder: false },
      { text: "[NAME]", placeholder: true },
      { text: ", hi.", placeholder: false },
    ],
  });
  expect(lines[1]).toEqual({ kind: "cue", text: "((Look at the camera))" });
  expect(lines[2]).toEqual({ kind: "gap" }); // a run of blank lines counts as one gap
  expect(lines[3]).toEqual({ kind: "text", segments: [{ text: "Second line.", placeholder: false }] });
  expect(lines[4]).toEqual({ kind: "text", segments: [{ text: "[All placeholder]", placeholder: true }] });
});

test("an empty script produces nothing, and blank lines at the start or end leave no gap", () => {
  expect(parseScript("")).toEqual([]);
  expect(parseScript("\n\n  \n")).toEqual([]);
  expect(parseScript("\nHello\n\n")).toEqual([{ kind: "text", segments: [{ text: "Hello", placeholder: false }] }]);
});

test("counts what is read aloud: the demo script is 81 words and Custom is empty", () => {
  expect(countWords(parseScript(BUILTIN.demo.text))).toMatchObject({ words: 81, cjk: 0, unit: "words" });
  expect(countWords(parseScript(BUILTIN.custom.text))).toMatchObject({ words: 0, cjk: 0, unit: "words" });
});

test("counts what is read aloud: Chinese by character, cue lines excluded", () => {
  // Chinese sample written as escapes so the file stays free of Chinese characters:
  // line 1 is a six-character sentence, line 2 is a cue, line 3 mixes English with two Chinese characters
  expect(countWords(parseScript("\u4eca\u5929\u5929\u6c14\u4e0d\u9519\u3002\n((\u4e0d\u7528\u5ff5\u8fd9\u4e00\u884c))\nMixed \u4e2d\u82f1 words"))).toEqual({ cjk: 8, words: 2, total: 10, unit: "chars" });
  expect(countWords(parseScript("Hello world"))).toEqual({ cjk: 0, words: 2, total: 2, unit: "words" });
});

test("time and speed conversions", () => {
  expect(formatTime(0)).toBe("0:00");
  expect(formatTime(59.6)).toBe("1:00");
  expect(formatTime(446)).toBe("7:26");
  expect(formatTime(-5)).toBe("0:00");
  expect(pointsPerSecond(32, 40)).toBe(32);
  expect(pointsPerSecond(32, 20)).toBe(16); // half the text size, half the points per second
  expect(durationSeconds(160, 32, 40)).toBe(5);
});
