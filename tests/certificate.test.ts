import assert from "node:assert/strict";
import { test } from "node:test";
import { POST } from "../app/api/certificate/route.ts";
import { isAddress } from "../lib/certificate.ts";
import { COURSES, lessonsIn } from "../lib/courses.ts";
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
