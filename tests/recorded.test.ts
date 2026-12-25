import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { AVALANCHE, RELIEF, WARNING } from "../lib/attitude.ts";
import { LESSONS, pagesFor } from "../lib/course.ts";
import { BACK_TO_IT, CLASS_HELLO, NOT_CLEAR, NO_ANSWER, QUIZ_TIME, RIGHT, STILL_THERE, YELL, YOUR_TURN } from "../lib/roasts.ts";
import { SPOKEN, clean } from "../lib/spoken.ts";
import { partsOf, talk } from "../lib/voice.ts";

const have = new Set(JSON.parse(readFileSync("public/voice/index.json", "utf8")) as string[]);
const need = (t: string) => assert.ok(partsOf(t, have), `not recorded: ${t}`);

test("every line of a recorded class has a recording", () => {
  for (const [id, pages] of Object.entries(SPOKEN)) {
    const l = LESSONS.find((x) => x.id === id)!;
    assert.equal(pages.length, pagesFor(l, "some").length);
    pages.forEach((p) => talk(clean(p)).forEach((x) => need(x.text)));
    for (const q of l.quiz) {
      if (q.kind !== "true" && (q.kind !== "pick" || q.code)) continue;
      [...talk(q.ask), ...talk(q.why)].forEach((x) => need(x.text));
      if (q.kind === "pick") q.options.forEach((o, i) => need(`${"ABCD"[i]}. ${o}.`));
    }
  }
});

test("what he says in any class was recorded, in every mood", () => {
  for (const level of [0, 1, 2]) {
    for (const g of [CLASS_HELLO, QUIZ_TIME, RIGHT, STILL_THERE, NOT_CLEAR, YELL, WARNING, AVALANCHE, RELIEF]) g[level].forEach((t) => talk(t).forEach((x) => need(x.text)));
    for (const g of [YOUR_TURN, BACK_TO_IT]) talk(g[level]).forEach((x) => need(x.text));
  }
  for (const why of ["login", "enough", "busy", "down", "off"]) talk(NO_ANSWER[why]).forEach((x) => need(x.text));
  need("True, or false?");
});

test("a line that wasn't recorded falls back", () => assert.equal(partsOf("Nobody ever said this.", have), null));
