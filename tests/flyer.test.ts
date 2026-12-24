import assert from "node:assert/strict";
import { test } from "node:test";
import { defaultLook, fit, isImage, whenLine } from "../lib/flyer.ts";

const wide = (t: string, size: number) => t.length * size * 0.55;
test("a title always fits, however long its words are", () => {
  for (const t of ["Hi there", "The Great Lagos Sui Championship Night 1", "W".repeat(40), "Supercalifragilistic expialidocious cup"]) {
    const { size, lines } = fit(t, 936, 3, [148, 132, 118, 104, 92, 80, 70, 60, 50, 40], wide);
    assert.equal(lines.join(" "), t);
    assert.ok(lines.length <= 3 && lines.every((l) => wide(l, size) <= 936), t);
  }
});
test("the time says which time zone", () => {
  const now = Date.UTC(2026, 11, 24, 11);
  assert.match(whenLine({ starts: now + 36e5, ends: now + 72e5, now }, "Africa/Lagos"), /^Starts Thu.* 24 Dec.* 13:00 (GMT\+1|WAT)$/);
  assert.match(whenLine({ starts: now, ends: now + 36e5, now }, "UTC"), /^On now, closes Thu.* 12:00 UTC$/);
});
test("only a small, plain picture is accepted", () => {
  assert.ok(isImage("data:image/webp;base64,AAAA"));
  for (const bad of ["data:image/svg+xml;base64,AAAA", "https://x.example/a.png", 'data:image/webp;base64,AA"onerror=', `data:image/webp;base64,${"A".repeat(340001)}`, null]) assert.ok(!isImage(bad));
});
test("a prize goes on the default flyer", () => assert.deepEqual([defaultLook(0), defaultLook(20)], ["kivo", "coins"]));
