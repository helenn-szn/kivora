import assert from "node:assert/strict";
import { test } from "node:test";
import { brief, readAsk } from "../lib/kivo.ts";
import { behind, learn, memoryOf, pack, recall, unlearn, unlock, unpack, type Memory } from "../lib/memory.ts";
import { load, merge } from "../lib/save.ts";

const day = "2026-12-20";
const mind = (...qs: string[]): Memory => qs.reduce((m, q) => learn(m, { q, a: `About ${q}`, day }), memoryOf("me"));

test("he brings back what's close to the question, and the last two things, but nothing from this chat", () => {
  const m = mind("How does Walrus store files?", "What is a validator?", "What does staking pay?", "Who made Sui?", "What is a blob?");
  const got = recall(m, "why does walrus cost less", ["What is a blob?"]).map((n) => n.q);
  assert.deepEqual(got, ["How does Walrus store files?", "What does staking pay?", "Who made Sui?"]);
  assert.deepEqual(recall(memoryOf("me"), "anything"), []);
});

test("it holds sixty things, keeps them short, and forgets when told", () => {
  const m = mind(...Array.from({ length: 70 }, (_, i) => `Question ${i} ${"x".repeat(300)}`));
  assert.deepEqual([m.notes.length, m.notes[0].q.startsWith("Question 10 "), m.notes[0].q.length, m.saved], [60, true, 200, false]);
  assert.equal(unlearn(m, m.notes[5]).notes.length, 59);
});

test("the locked copy comes back whole, and junk in it is dropped", () => {
  const m = mind("What is gas? é 🐡");
  assert.deepEqual(unpack(pack(m)), m.notes);
  assert.deepEqual(unpack(JSON.stringify({ notes: [null, { q: 1 }, { q: "a", a: "b", day: "soon" }, { q: "", a: "b", day }, m.notes[0]] })), m.notes);
});

test("opening it on a second device joins both, and only then may that device save over it", () => {
  const laptop = mind("A", "B");
  const phone = mind("B", "C");
  const locked = { blob: "one", address: "0x1", at: 1 };
  assert.equal(behind(phone, locked), true);
  const both = unlock(phone, laptop.notes, "one");
  assert.deepEqual([both.notes.map((n) => n.q).toSorted(), both.saved, behind(both, locked)], [["A", "B", "C"], false, false]);
  assert.equal(unlock(memoryOf("me"), laptop.notes, "one").saved, true);
  assert.equal(behind(laptop, undefined), false);
});

test("two devices agree on the newest locked copy, and switching it off sticks", () => {
  const s = (at: number, memory: { blob: string; address: string; at: number }) => ({ ...load(), at, memory });
  assert.equal(merge(s(9, { blob: "old", address: "0x1", at: 1 }), s(2, { blob: "new", address: "0x1", at: 5 })).memory?.blob, "new");
  assert.equal(merge(s(1, { blob: "", address: "", at: 7 }), s(2, { blob: "new", address: "0x1", at: 5 })).memory?.blob, "");
});

test("his brief has the memories, and only proper ones get in", () => {
  const ask = (past: unknown) => brief(readAsk({ turns: [{ me: true, text: "Hi" }], past })!);
  assert.match(ask([{ q: "What is gas?", a: "A fee.", day }]), /2026-12-20: they asked "What is gas\?"/);
  assert.match(ask([{ q: "x".repeat(900), a: "", day }, "junk"]), /no memory of earlier questions/);
});
