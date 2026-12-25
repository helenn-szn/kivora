import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { AVALANCHE, RELIEF, WARNING } from "../lib/attitude.ts";
import { LESSONS, pagesFor } from "../lib/course.ts";
import { CLASS_HELLO, QUIZ_TIME, RIGHT, STILL_THERE, YELL, YOUR_TURN } from "../lib/roasts.ts";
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

test("what he says in any class was recorded at the usual setting", () => {
  for (const g of [CLASS_HELLO, QUIZ_TIME, RIGHT, STILL_THERE, YELL, WARNING, AVALANCHE, RELIEF]) g[1].forEach((t) => talk(t).forEach((x) => need(x.text)));
  talk(YOUR_TURN[1]).forEach((x) => need(x.text));
  need("True, or false?");
});

test("a line that wasn't recorded falls back", () => assert.equal(partsOf("Nobody ever said this.", have), null));
