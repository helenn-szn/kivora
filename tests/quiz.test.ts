import assert from "node:assert/strict";
import { test } from "node:test";
import { BASICS_QUIZ } from "../lib/bank/basics.ts";
import { COURSE, KNOW, LESSONS, PER_QUIZ, hardness, nextUp, quizFor, quizPool, quizSize } from "../lib/course.ts";
import { shuffle } from "../lib/game.ts";
import { STAGES, questionAt, questionsFor } from "../lib/questions.ts";
import { fixed, load, merge, miss, seen } from "../lib/save.ts";

const lesson = LESSONS.find((l) => l.id === "camp-speed")!;
const pick = (asked: number[], missed: number[]) => quizFor(lesson, "new", asked, missed, shuffle);

test("each sitting asks five, and a retake starts with new ones", () => {
  let asked: number[] = [];
  for (let sitting = 0; sitting < lesson.quiz.length / PER_QUIZ; sitting++) {
    const now = pick(asked, []);
    assert.equal(new Set(now).size, PER_QUIZ);
    assert.ok(now.every((q) => !asked.includes(q)));
    asked = [...asked, ...now];
  }
  // Everything has been seen, so the oldest come back first.
  assert.deepEqual(pick(asked, []).sort(), asked.slice(0, PER_QUIZ).sort());
});

test("questions they got wrong come back, two at a time", () => {
  const now = pick([1, 2, 3, 4, 5], [4, 2, 1]);
  assert.ok(now.includes(4) && now.includes(2) && !now.includes(1));
  let s = miss(miss(load(), { l: "a", q: 1 }), { l: "a", q: 2 });
  s = fixed(s, { l: "a", q: 1 });
  assert.deepEqual(s.missed, [{ l: "a", q: 2 }]);
});

test("experts get their own questions, and nobody else does", () => {
  for (const l of LESSONS) {
    for (const k of KNOW) assert.ok(quizPool(l, k.id).length >= (k.id === "pro" && l.expertFrom ? 8 : 12), l.id);
    if (l.expertFrom === undefined) continue;
    assert.ok(quizPool(l, "pro").every((q) => q >= l.expertFrom! && q < l.expertTo!));
    assert.ok(quizPool(l, "new").every((q) => q < l.expertFrom! || q >= l.expertTo!));
  }
});

test("what was asked is remembered on every device", () => {
  const a = seen({ ...load(), at: 2 }, "x", [1, 2]);
  const b = seen({ ...load(), at: 1 }, "x", [2, 3]);
  assert.deepEqual([...merge(a, b).asked.x].sort(), [1, 2, 3]);
  assert.deepEqual(seen(a, "x", [1]).asked.x, [2, 1]);
});

test("battles use the bigger bank, and every question in them works", () => {
  STAGES.forEach((_, stage) => {
    for (const k of KNOW) {
      const ids = questionsFor(stage, k.id);
      assert.ok(ids.length >= 15 && new Set(ids).size === ids.length, `${stage} ${k.id}`);
      for (const n of ids) assert.equal(new Set(questionAt(n)?.options).size, 4, String(n));
    }
  });
  assert.ok(questionsFor(8, "new").length > 100);
  assert.equal(questionAt(999), undefined);
  assert.equal(questionAt(99000), undefined);
});

test("every lesson in Sui from zero has 12 questions, so a second try is all new", () => {
  const zero = LESSONS.filter((l) => BASICS_QUIZ[l.id]);
  assert.deepEqual(zero.map((l) => l.quiz.length), Array(9).fill(12));
  assert.deepEqual(zero.map((l) => l.id), [...COURSE[0], ...COURSE[1]].map((l) => l.id));
  for (const l of zero) {
    // Where the right answer is shouldn't be given away by its length.
    const picks = l.quiz.slice(0, 12).filter((q) => q.kind === "pick");
    assert.ok(picks.filter((q) => q.options.slice(1).every((o) => o.length < q.options[0].length)).length <= picks.length / 3, l.id);
    assert.equal(new Set(l.quiz.map((q) => q.ask + JSON.stringify(q))).size, 12);
  }
});

test("two right in a row brings a harder question, and a slip an easier one", () => {
  for (const l of LESSONS) for (const { id: know } of KNOW) {
    const queue = quizFor(l, know, [], [], shuffle);
    for (let at = 1; at < queue.length; at++) for (const streak of [0, 1, 2]) {
      const { q, way } = nextUp(l, know, queue, at, streak, [], []);
      const gap = hardness(l.quiz[q]) - hardness(l.quiz[queue[at - 1]]);
      assert.ok(quizPool(l, know).includes(q) && !queue.slice(0, at).includes(q));
      if (way) assert.ok(way === "up" ? gap > 0 && streak > 1 : gap < 0 && !streak);
      if (streak === 1) assert.equal(q, queue[at]);
      // An old mistake keeps its place.
      assert.equal(nextUp(l, know, queue, at, streak, [], [queue[at]]).q, queue[at]);
    }
  }
});
