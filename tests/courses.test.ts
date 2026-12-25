import assert from "node:assert/strict";
import { test } from "node:test";
import { KNOW, LESSONS, pagesFor } from "../lib/course.ts";
import { COURSES, STAKE, atStake, commit, dealFor, lessonsIn, nextCourse, pathFor, placeIn, restFor, settle, stageOpen, type Course } from "../lib/courses.ts";
import { AGENT_EVENTS, MONEY_EVENTS, NFT_EVENTS, SAFE_EVENTS, SEAL_EVENTS, WALRUS_EVENTS } from "../lib/lessons/events.ts";
import { YEARS } from "../lib/lessons/camp.ts";
import { DEEP } from "../lib/lessons/deep.ts";
import { EXPERT } from "../lib/lessons/expert.ts";
import { STAGES } from "../lib/questions.ts";
import { join, load, type Save } from "../lib/save.ts";

const EVENTS = new Set([AGENT_EVENTS, MONEY_EVENTS, NFT_EVENTS, SAFE_EVENTS, SEAL_EVENTS, WALRUS_EVENTS].flat().map((l) => l.id));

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

const done = (s: Save, c: Course): Save => ({ ...s, lessons: lessonsIn(c, s.know).map((l) => l.id), stars: s.stars.map((_, i) => (c.stages.includes(i) ? 1 : 0)) });

test("the money goes out once, and comes back once for finishing", () => {
  const c = COURSES[0];
  const s = commit(load(), c);
  assert.equal(s.wallet, load().wallet - STAKE);
  assert.equal(atStake(s), STAKE);
  assert.equal(settle(s), s);
  const won = settle(done(s, c));
  assert.equal(won.wallet, load().wallet);
  assert.equal(dealFor(won, c), "back");
  assert.equal(atStake(won), 0);
  assert.equal(settle(won).wallet, won.wallet);
});

test("the money comes back however long it takes, and finishing without a deposit pays nothing", () => {
  const c = COURSES[0];
  const slow = { ...commit(load(), c), deposits: { [c.id]: "2020-01-01T00:00:00.000Z" } };
  assert.equal(dealFor(slow, c), "on");
  assert.equal(settle(done(slow, c)).wallet, load().wallet);
  assert.equal(settle(done(load(), c)).wallet, load().wallet);
});

test("what you know decides what you get", () => {
  const c = COURSES[0];
  assert.ok(lessonsIn(c, "some").length < lessonsIn(c, "new").length);
  for (const l of LESSONS) for (const k of KNOW) assert.ok(pagesFor(l, k.id).length >= 3, l.id);
  // Examples are real cases, so everyone gets them, and none of them is "like a" something.
  for (const p of LESSONS.flatMap((l) => l.ideas)) assert.doesNotMatch(p.example ?? "", /^(like|picture) /i, p.title);
  assert.ok([...Object.keys(DEEP), ...Object.keys(EXPERT)].every((id) => LESSONS.some((l) => l.id === id)));
  // Every lesson on the Expert path has, apart from the ones about real events, its own pages and questions.
  for (const l of pathFor("pro").flatMap((x) => lessonsIn(x, "pro"))) if (!EVENTS.has(l.id)) assert.ok(EXPERT[l.id] && l.expertFrom && l.expertTo! - l.expertFrom >= 8, l.id);
  assert.equal(nextCourse({ ...load(), know: "pro" })?.id, "move");
  assert.equal(placeIn({ ...load(), know: "some" }, c).lesson?.id, "what-is-sui");
});

test("Basecamp is free, with its own lessons for each year", () => {
  const c = COURSES.find((x) => x.id === "camp")!;
  assert.equal(dealFor(load(), c), "free");
  assert.deepEqual(YEARS.map((y) => lessonsIn(c, "pro").filter((l) => l.picture === y.picture).length), [3, 3, 6]);
  assert.ok(lessonsIn(c, "new").filter((l) => l.picture === "singapore").every((l) => l.quiz.length >= 20));
  assert.equal(settle(done(load(), c)).wallet, load().wallet);
});

test("whoever paid for Files and secrets keeps Walrus and Seal, for one deposit", () => {
  const [walrus, seal] = ["walrus", "seal"].map((id) => COURSES.find((c) => c.id === id)!);
  const s = join(load(), "me", { deposits: { files: new Date().toISOString() }, course: "files" });
  assert.deepEqual([dealFor(s, walrus), dealFor(s, seal), atStake(s), s.course], ["on", "back", STAKE, "walrus"]);
});

test("each level gets its own path, and can still reach every course", () => {
  assert.deepEqual(KNOW.map((k) => pathFor(k.id)[0].id), ["zero", "zero", "move"]);
  assert.equal(new Set(KNOW.map((k) => pathFor(k.id).map((c) => c.id).join())).size, 3);
  for (const k of KNOW) assert.equal(new Set([...pathFor(k.id), ...restFor(k.id)]).size, COURSES.length);
});
