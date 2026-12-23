import assert from "node:assert/strict";
import { test } from "node:test";
import { COURSES, DAYS, STAKE, atStake, daysLeft, finished, lessonsIn, placeIn, stageOpen } from "../lib/courses.ts";
import { STAGES } from "../lib/questions.ts";
import { load } from "../lib/save.ts";

test("every level belongs to exactly one course", () => {
  assert.deepEqual(COURSES.flatMap((c) => c.stages).sort((a, b) => a - b), STAGES.map((_, i) => i));
});

test("a course opens at its first level, and the rest open in order", () => {
  const stars = STAGES.map(() => 0);
  for (const c of COURSES) {
    assert.ok(stageOpen(stars, c.stages[0]));
    if (c.stages[1] !== undefined) assert.ok(!stageOpen(stars, c.stages[1]));
  }
});

test("the money is at stake until the lessons and the battles are done", () => {
  const c = COURSES[0];
  const s = { ...load(), deposits: { [c.id]: new Date().toISOString() } };
  assert.equal(atStake(s), STAKE);
  const read = { ...s, lessons: lessonsIn(c).map((l) => l.id) };
  assert.equal(finished(read, c), false);
  assert.equal(placeIn(read, c).lesson, undefined);
  const won = { ...read, stars: read.stars.map((_, i) => (c.stages.includes(i) ? 1 : 0)) };
  assert.ok(finished(won, c));
  assert.equal(atStake(won), 0);
});

test("days count down and stop at zero", () => {
  const start = "2026-01-01T00:00:00.000Z";
  assert.equal(daysLeft(start, Date.parse(start)), DAYS);
  assert.equal(daysLeft(start, Date.parse("2026-03-01T00:00:00.000Z")), 0);
});
