import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanCode, collect, onThisClock, POT_MAX, POT_MIN, prizeFor, sizesFor, splitOf, TOPICS, until, type Topic } from "../lib/contest.ts";
import { load } from "../lib/save.ts";

test("a prize goes in the wallet once", () => {
  const won = [{ id: "a", place: 1, prize: 25 }, { id: "b", place: 3, prize: 4 }];
  const s = load();
  const paid = collect(s, won);
  assert.equal(paid.wallet, s.wallet + 29);
  assert.equal(paid.log[0].what, "Contest, place 3");
  assert.equal(collect(paid, won), paid);
  assert.equal(collect(s, []), s);
});

test("a prize nobody won goes back to the host", () => {
  const s = load();
  const paid = collect(s, [{ id: "c", place: 0, prize: 10 }]);
  assert.deepEqual([paid.wallet, paid.log[0].what], [s.wallet + 10, "Prize nobody won"]);
});

test("only the top three win, and no points wins nothing", () => {
  const c = (place: number, points: number) => ({ prizes: [10, 6, 4], mine: { place, points, right: 0, done: true } });
  assert.deepEqual([prizeFor(c(1, 500)), prizeFor(c(3, 100)), prizeFor(c(4, 90)), prizeFor(c(1, 0)), prizeFor({ prizes: [], mine: c(1, 9).mine })], [10, 4, 0, 0, 0]);
});

test("times are right even when this device's clock is wrong", () => {
  assert.deepEqual(onThisClock({ starts: 1000, ends: 5000 }, 2000, 900000), { starts: 899000, ends: 903000 });
});

test("a code works however it's pasted", () => {
  for (const t of ["u4h4yy", " U4H 4YY ", "https://kivora-weld.vercel.app/j/U4H4YY"]) assert.equal(cleanCode(t), "U4H4YY");
  for (const t of ["", "U4H4Y", "https://kivora-weld.vercel.app/"]) assert.equal(cleanCode(t), "");
});

test("the split adds up to the prize, in whole dollars, biggest first", () => {
  for (let pot = POT_MIN; pot <= POT_MAX; pot++) {
    const [a, b, c] = splitOf(pot);
    assert.ok([a, b, c].every(Number.isInteger) && a + b + c === pot && a > b && b >= c && c > 0, `${pot}`);
  }
  assert.deepEqual([splitOf(20), splitOf(20, 1), splitOf(0), splitOf(0, 1)], [[10, 6, 4], [20], [], []]);
});

test("every topic can be hosted, and long waits read as days", () => {
  for (const t of Object.keys(TOPICS) as Topic[]) assert.ok(sizesFor(t).length >= 4 && sizesFor(t)[0] === 5, t);
  assert.deepEqual([until(60000 * 45, 0), until(3600000 * 26, 0), until(86400000 * 6, 0)], ["45 min", "26 hours", "6 days"]);
});
