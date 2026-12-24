import assert from "node:assert/strict";
import { test } from "node:test";
import { AVALANCHE, IDLE, QUIZ, RELIEF, WARNING, greeting } from "../lib/attitude.ts";
import { load } from "../lib/save.ts";

test("he has something to say at every setting", () => {
  for (const lines of [AVALANCHE, IDLE, QUIZ, RELIEF, WARNING]) {
    assert.equal(lines.length, 3);
    assert.ok(lines.every((l) => l.length === 2 && l.every((x) => x.length < 90)));
  }
});

test("his hello depends on how long you were gone and how it's going", () => {
  const now = new Date(2026, 11, 26, 15);
  const s = { ...load(), xp: 50, at: now.getTime() - 3600_000, level: 1 };
  const said = (x = {}, at = now) => greeting({ ...s, ...x }, at);
  const all = [said(), said({ xp: 0 }), said({ at: now.getTime() - 9 * 86400_000 }), said({ at: now.getTime() - 2 * 86400_000 }), said({}, new Date(2026, 11, 26, 2)), said({ streak: 5 }), said({ missed: Array(6).fill({ l: "a", q: 0 }) })];
  assert.equal(new Set(all).size, all.length);
  assert.match(said({ streak: 5 }), /5/);
  assert.notEqual(said({ level: 2 }), said());
});
