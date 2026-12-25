import assert from "node:assert/strict";
import { test } from "node:test";
import { COURSE, LESSONS } from "../lib/course.ts";
import { BOSS, STAGES } from "../lib/questions.ts";
import { LEVELS, WRONG } from "../lib/roasts.ts";

test("every level except the boss has lessons, and ids are unique", () => {
  assert.equal(COURSE.length, STAGES.length);
  COURSE.forEach((l, i) => (i === BOSS ? assert.equal(l.length, 0) : assert.ok(l.length >= 3)));
  assert.equal(new Set(LESSONS.map((l) => l.id)).size, LESSONS.length);
});

test("every lesson teaches, quizzes in different ways, and names an official source", () => {
  for (const l of LESSONS) {
    assert.ok(l.ideas.length >= 5 && l.quiz.length >= 12, l.id);
    assert.ok(new Set(l.quiz.map((q) => q.kind)).size >= 2, l.id);
    assert.match(l.source, /^https:\/\/(docs\.sui\.io|www\.sui\.io|docs\.wal\.app|seal-docs\.wal\.app|move-book\.com|www\.walrus\.xyz|www\.mystenlabs\.com|decrypt\.co|egamers\.io|rekt\.news|blockonomi\.com)\//, l.id);
  }
});

test("quiz questions can be answered in exactly one way", () => {
  for (const q of LESSONS.flatMap((l) => l.quiz)) {
    if (q.kind === "pick") assert.equal(new Set(q.options).size, q.options.length, q.ask);
    if (q.kind === "match") for (const side of [0, 1]) assert.equal(new Set(q.pairs.map((p) => p[side])).size, q.pairs.length, q.ask);
    if (q.kind === "bug") assert.ok(q.lines[q.bug].trim() && q.fix !== q.lines[q.bug], q.ask);
    if (q.kind === "build") assert.ok(q.extra.every((w) => !q.words.includes(w)), q.ask);
  }
  assert.equal(WRONG.length, LEVELS.length);
});

test("the right answer isn't always the longest one", () => {
  const picks = LESSONS.flatMap((l) => l.quiz).filter((q) => q.kind === "pick");
  const rate = (qs: typeof picks) => qs.filter((q) => q.options.slice(1).every((o) => o.length < q.options[0].length)).length / qs.length;
  const expert = LESSONS.flatMap((l) => (l.expertFrom ? l.quiz.slice(l.expertFrom, l.expertTo) : [])).filter((q) => q.kind === "pick");
  assert.ok(rate(picks) < 0.5 && rate(expert) < 0.45, `${rate(picks)} ${rate(expert)}`);
});
