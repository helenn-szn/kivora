import assert from "node:assert/strict";
import { test } from "node:test";
import { buildChallenge, fromToken, toToken } from "../lib/challenge.ts";
import { PER_RUN, deal, score, starsFor } from "../lib/game.ts";
import { QUESTIONS, STAGES, questionsFor } from "../lib/questions.ts";
import { LEVELS } from "../lib/roasts.ts";

const run = (...picked: number[]) => picked.map((p) => ({ picked: p, left: 5 }));
const fish = { c: 1, w: 2, e: 0, x: 3 };
const input = { questions: [0, 5, 9, 12, 19], answers: run(0, 0, 1, 0, 0), name: "Sam", fish };

test("combos add points and a miss resets them", () => {
  assert.equal(score(run(0, 0, 0)).points, 150 + 200 + 250);
  assert.equal(score(run(0, 1, 0)).points, 300);
  assert.equal(score(run(0, 0, 1, 0)).best, 2);
});

test("stars need seven right answers and a heart left", () => {
  assert.equal(starsFor(score(run(0, 0, 0, 0, 0, 0, 0, 0, 0, 0))), 3);
  assert.equal(starsFor(score(run(0, 0, 0, 0, 0, 0, 0, 1, 1, 1))), 1);
  assert.equal(starsFor(score(run(0, 0, 0, 0, 0, 0, 1, 1, 1, 1))), 0);
});

test("every question is complete, and every level has enough of them", () => {
  for (const q of QUESTIONS) {
    assert.equal(new Set(q.options).size, 4, q.text);
    assert.equal(q.roasts.length, LEVELS.length, q.text);
    assert.match(q.source, /^https:\/\/(docs\.sui\.io|www\.sui\.io|docs\.wal\.app|mystenlabs\.github\.io|seal-docs\.wal\.app|move-book\.com)\//);
  }
  STAGES.forEach((s, i) => { for (const k of ["new", "some", "pro"] as const) assert.equal(new Set(deal(questionsFor(i, k)).map((c) => c.q)).size, PER_RUN, s.name); });
});

test("a battle link survives the trip", () => {
  const c = buildChallenge(input)!;
  assert.deepEqual(fromToken(toToken(c)), c);
  assert.equal(c.right, 4);
});

test("an edited battle link is refused", () => {
  const [body, mark] = toToken(buildChallenge(input)!).split(".");
  const data = JSON.parse(Buffer.from(body, "base64url").toString());
  data[3] = 99999;
  assert.equal(fromToken(`${Buffer.from(JSON.stringify(data)).toString("base64url")}.${mark}`), null);
  for (const bad of ["", "abc", "a.b", "a.b.c", `${body}.${mark}x`]) assert.equal(fromToken(bad), null);
});

test("the server ignores scores sent by the page and refuses bad battles", () => {
  assert.equal(buildChallenge({ ...input, points: 99999 })!.points, score(input.answers).points);
  assert.equal(buildChallenge({ ...input, answers: input.answers.map((a) => ({ ...a, left: 9999 })) })!.points, 900);
  for (const bad of [null, {}, { ...input, questions: [0, 0, 1, 2, 3] }, { ...input, questions: [0, 1, 2, 3, 99] }, { ...input, answers: run(0) }, { ...input, fish: { ...fish, c: 50 } }])
    assert.equal(buildChallenge(bad), null);
  assert.equal(buildChallenge({ ...input, name: "  A very long name indeed " })!.name, "A very long na");
});
