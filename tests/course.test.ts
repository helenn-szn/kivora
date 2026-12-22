import assert from "node:assert/strict";
import { test } from "node:test";
import { COURSE, LESSONS } from "../lib/course.ts";
import { STAGES } from "../lib/questions.ts";
import { LEVELS, WRONG } from "../lib/roasts.ts";

test("every level except the boss has lessons, and ids are unique", () => {
  assert.equal(COURSE.length, STAGES.length);
  COURSE.slice(0, -1).forEach((l) => assert.ok(l.length >= 3));
  assert.equal(COURSE.at(-1)!.length, 0);
  assert.equal(new Set(LESSONS.map((l) => l.id)).size, LESSONS.length);
});

test("every lesson teaches, quizzes in different ways, and names an official source", () => {
  for (const l of LESSONS) {
    assert.ok(l.ideas.length >= 3 && l.quiz.length >= 3, l.id);
    assert.ok(new Set(l.quiz.map((q) => q.kind)).size >= 2, l.id);
    assert.match(l.source, /^https:\/\/(docs\.sui\.io|www\.sui\.io|docs\.wal\.app)\//, l.id);
  }
});

test("quiz questions can be answered in exactly one way", () => {
  for (const q of LESSONS.flatMap((l) => l.quiz)) {
    if (q.kind === "pick") assert.equal(new Set(q.options).size, q.options.length, q.ask);
    if (q.kind === "match") for (const side of [0, 1]) assert.equal(new Set(q.pairs.map((p) => p[side])).size, q.pairs.length, q.ask);
    if (q.kind === "build") assert.ok(q.extra.every((w) => !q.words.includes(w)), q.ask);
  }
  assert.equal(WRONG.length, LEVELS.length);
});
