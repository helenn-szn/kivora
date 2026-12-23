import assert from "node:assert/strict";
import { test } from "node:test";
import { collect, onThisClock, prizeFor, type Last } from "../lib/contest.ts";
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

test("only the top three win, and no points wins nothing", () => {
  const c = (place: number, points: number): Last => ({ id: "a", ends: 0, prizes: [10, 6, 4], mine: { place, points, right: 0 }, rows: [] });
  assert.deepEqual([prizeFor(c(1, 500)), prizeFor(c(3, 100)), prizeFor(c(4, 90)), prizeFor(c(1, 0))], [10, 4, 0, 0]);
});

test("closing times are right even when this device's clock is wrong", () => {
  const live = { id: "a", ends: 5000, prizes: [], open: true, players: 0, mine: null };
  const s = onThisClock({ now: 2000, live, last: null, won: [], week: [] }, 900000);
  assert.equal(s.live?.ends, 903000);
  assert.equal(s.last, null);
});
