import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { KNOW, LESSONS, pagesFor, quizPool } from "../lib/course.ts";
import { SPOKEN, recorded } from "../lib/spoken.ts";
import { clipAt, voiceFile, type VoiceIndex } from "../lib/voice.ts";
import { units } from "../tools/voice-units.mts";

const have = JSON.parse(readFileSync("public/voice/index.json", "utf8")) as VoiceIndex;

test("every passage of a recorded class has a recording", () => {
  for (const lines of units()) {
    const file = voiceFile(lines);
    assert.ok(have[file], `not recorded: ${lines.join(" ")}`);
    assert.equal(have[file].length, lines.length);
    assert.ok(have[file].every((t, i) => i === 0 || t > have[file][i - 1]));
    assert.ok(existsSync(`public/voice/${file}.mp3`));
  }
});
test("a recorded lesson has a script for each part", () => {
  for (const [id, pages] of Object.entries(SPOKEN)) assert.equal(pages.length, pagesFor(LESSONS.find((x) => x.id === id)!, "some").length);
});
test("he can start again from the middle of a passage", () => {
  const index = { [voiceFile(["a", "b", "c"])]: [0, 1, 2], [voiceFile(["x"])]: [0] };
  assert.deepEqual(clipAt(["x", "a", "b", "c"], 2, index), { from: 1, to: 4, file: voiceFile(["a", "b", "c"]), at: [0, 1, 2] });
  assert.equal(clipAt(["x", "a", "b", "c"], 0, index)?.to, 1);
  assert.equal(clipAt(["b", "c"], 0, index), null);
});
test("a recorded class always has enough questions, at every level", () => {
  for (const id of Object.keys(SPOKEN)) {
    const l = LESSONS.find((x) => x.id === id)!;
    for (const { id: know } of KNOW) {
      const own = pagesFor(l, know) === l.ideas;
      const asks = quizPool(l, know).map((i) => l.quiz[i]).filter((q) => (q.kind === "true" || (q.kind === "pick" && !q.code)) && (!own || recorded(id, q)));
      assert.ok(asks.length >= 3, `${id} has ${asks.length} for ${know}`);
    }
  }
});
