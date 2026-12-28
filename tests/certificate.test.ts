import assert from "node:assert/strict";
import { test } from "node:test";
import { POST } from "../app/api/certificate/route.ts";
import { isAddress } from "../lib/certificate.ts";
import { COURSES, lessonsIn } from "../lib/courses.ts";
import { certLines, certLook, isWin, winLevel } from "../lib/certlook.ts";
import { badgePlace } from "../lib/contest.ts";
import { claimFor } from "../lib/issuer.ts";

process.env.CHALLENGE_SECRET = "test";
const to = `0x${"ab".repeat(32)}`;
const course = COURSES[0];
const lessons = lessonsIn(course, "new").map((l) => l.id);
const stars = course.stages.map(() => 3);

/** Asks for a certificate, with a stand-in for the database. Says what came back, and whether Sui was asked. */
async function ask(body: object, save: object | null, login = "Bearer me") {
  let sui = false;
  const real = globalThis.fetch;
  globalThis.fetch = (async (at: string | URL | Request) => {
    const url = String(at instanceof Request ? at.url : at);
    if (url.includes("sui.io")) {
      sui = true;
      throw new Error("offline");
    }
    if (url.includes("/auth/")) return login === "Bearer me" ? Response.json({ id: "me" }) : new Response("", { status: 401 });
    return Response.json(url.includes("/saves") ? (save ? [{ data: save }] : []) : [{ name: "Helen" }]);
  }) as typeof fetch;
  try {
    const r = await POST(new Request("http://x", { method: "POST", headers: login ? { authorization: login } : {}, body: JSON.stringify(body) }));
    return [(await r.json()).problem, sui];
  } finally {
    globalThis.fetch = real;
  }
}

test("no certificate without a login, a real course, a real address and a finished course", async () => {
  const good = { course: course.id, to };
  const done = { know: "new", lessons, stars };
  assert.deepEqual(await ask(good, done, ""), ["login", false]);
  assert.deepEqual(await ask(good, done, "Bearer else"), ["login", false]);
  assert.deepEqual(await ask({ course: "nope", to }, done), ["bad", false]);
  assert.deepEqual(await ask({ course: course.id, to: "0x1" }, done), ["bad", false]);
  assert.deepEqual(await ask(good, null), ["unfinished", false]);
  assert.deepEqual(await ask(good, { ...done, lessons: lessons.slice(1) }), ["unfinished", false]);
  assert.deepEqual(await ask(good, { ...done, stars: [] }), ["unfinished", false]);
});

test("a finished course gets as far as Sui, and a silent network is said plainly", async () => {
  assert.deepEqual(await ask({ course: course.id, to }, { know: "new", lessons, stars }), ["down", true]);
});

test("a claim is 32 bytes, always the same, and different for every player and course", () => {
  const all = [claimFor("a", "zero"), claimFor("a", "zero"), claimFor("b", "zero"), claimFor("a", "seal")].map((c) => Buffer.from(c).toString("hex"));
  assert.deepEqual([all[0].length, all[0] === all[1], new Set(all).size], [64, true, 3]);
  assert.deepEqual([isAddress(to), isAddress("0x1"), isAddress(null)], [true, false, false]);
});

const contest = "11111111-2222-4333-8444-555555555555";
const board = (more: object = {}) => ({ id: contest, title: "Sunday games", ends: 1000, now: 2000, mine: { place: 2, points: 2901, right: 9, done: true }, rows: [3252, 2901, 2544, 0].map((points, i) => ({ name: `p${i}`, points, me: i === 1 })), ...more });
/** Asks for a winner's badge, with a stand-in for the database. */
async function askBadge(b: object | null, more: { email?: string; body?: object; login?: string } = {}) {
  let sui = false;
  const real = globalThis.fetch;
  globalThis.fetch = (async (at: string | URL | Request) => {
    const url = String(at instanceof Request ? at.url : at);
    if (url.includes("sui.io")) {
      sui = true;
      throw new Error("offline");
    }
    if (url.includes("/auth/")) return Response.json({ id: "me", email: more.email ?? "me@example.com" });
    if (url.includes("contest_board")) return Response.json(b);
    return Response.json(url.includes("/saves") ? [] : [{ name: "Helen" }]);
  }) as typeof fetch;
  try {
    const r = await POST(new Request("http://x", { method: "POST", headers: more.login === "" ? {} : { authorization: "Bearer me" }, body: JSON.stringify(more.body ?? { contest, to }) }));
    return [(await r.json()).problem, sui];
  } finally {
    globalThis.fetch = real;
  }
}

test("a winner's badge needs a login, an account, a finished contest, a top three place and three people who scored", async () => {
  assert.deepEqual(await askBadge(board(), { login: "" }), ["login", false]);
  assert.deepEqual(await askBadge(board(), { body: { contest: "A3Y4EY", to } }), ["bad", false]);
  assert.deepEqual(await askBadge(board(), { body: { contest, to: "0x1" } }), ["bad", false]);
  assert.deepEqual(await askBadge(board(), { email: "guest-abc@kivora-weld.vercel.app" }), ["guest", false]);
  assert.deepEqual(await askBadge(null), ["no-win", false]);
  assert.deepEqual(await askBadge(board({ now: 999 })), ["no-win", false]);
  assert.deepEqual(await askBadge(board({ mine: null })), ["no-win", false]);
  assert.deepEqual(await askBadge(board({ mine: { place: 4, points: 10 } })), ["no-win", false]);
  assert.deepEqual(await askBadge(board({ mine: { place: 1, points: 0 } })), ["no-win", false]);
  assert.deepEqual(await askBadge(board({ rows: board().rows.slice(0, 2) })), ["no-win", false]);
  // A place or score they send themselves is ignored.
  assert.deepEqual(await askBadge(board({ mine: { place: 9, points: 1 } }), { body: { contest, to, place: 1, points: 9999 } }), ["no-win", false]);
});

test("a real winner gets as far as Sui", async () => {
  assert.equal(badgePlace(board() as never, 2000), 2);
  assert.deepEqual(await askBadge(board()), ["down", true]);
});

test("a badge never reads like a course certificate, and a course never reads like a badge", () => {
  const c = { course: "Sunday games", level: winLevel(1, 3252) };
  assert.deepEqual(certLines(c), { did: "won 1st place in Sunday games", note: "3,252 points" });
  assert.equal(certLook(COURSES[0].name, c.level).art, "win");
  assert.deepEqual([isWin("Beginner"), isWin("Judge's preview")], [false, false]);
  assert.notDeepEqual(claimFor("a", `contest:${contest}`), claimFor("b", `contest:${contest}`));
});
