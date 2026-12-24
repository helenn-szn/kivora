import assert from "node:assert/strict";
import { test } from "node:test";
import { COURSES, atStake, dealFor, lessonsIn, owedOnSui, settle, stakeIn } from "../lib/courses.ts";
import { fill, load, merge, type Save } from "../lib/save.ts";

const c = COURSES[0];
const id = "0x1";
const held = (s: Save, back?: string): Save => ({ ...s, held: { [c.id]: { id, ...(back && { back }) } } });
const done = (s: Save): Save => ({ ...s, lessons: lessonsIn(c, s.know).map((l) => l.id), stars: s.stars.map(() => 1) });

test("a deposit on Sui opens the course, and never touches the test dollars", () => {
  const s = held(load());
  assert.deepEqual([dealFor(s, c), stakeIn(s, c), atStake(s)], ["on", "0.5 SUI", 0]);
  // Finishing doesn't pay test dollars for coins that were never test dollars.
  assert.equal(settle(done(s)).wallet, load().wallet);
  assert.deepEqual(owedOnSui(s), []);
  assert.deepEqual(owedOnSui(done(s)), [c]);
  assert.deepEqual(owedOnSui(done(held(load(), "tx"))), []);
  assert.equal(dealFor(held(load(), "tx"), c), "back");
});

test("another device never forgets a deposit, or that it went back", () => {
  const plain = fill({ at: 9 });
  assert.deepEqual(merge(plain, { ...held(load()), at: 1 }).held, { [c.id]: { id } });
  assert.deepEqual(merge({ ...held(load()), at: 9 }, { ...held(load(), "tx"), at: 1 }).held[c.id].back, "tx");
  assert.deepEqual(fill({}).held, {});
});
