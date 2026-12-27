import assert from "node:assert/strict";
import { test } from "node:test";
import { cantSend, FEE_ROOM, fromMist, mostOut, sending, toMist } from "../lib/send.ts";

const me = `0x${"a".repeat(64)}`, you = `0x${"b".repeat(64)}`;

test("an amount is read exactly, or not at all", () => {
  assert.deepEqual(["1", "0.1", ".5", "0,25", "0.000000001", "2."].map(toMist), [1_000_000_000n, 100_000_000n, 500_000_000n, 250_000_000n, 1n, 2_000_000_000n]);
  for (const t of ["", ".", "-1", "1e3", "abc", "1.2.3", "0.0000000001", "1 000"]) assert.equal(toMist(t), null, t);
  for (const m of [1n, 100_000_000n, 1_234_567_890n, 10_000_000_000n, 0n]) assert.equal(toMist(fromMist(m)), m);
  assert.deepEqual([fromMist(10_000_000_000n), fromMist(100_000_000n)], ["10", "0.1"]);
});

test("a send that would fail or go nowhere is stopped first", () => {
  const ten = 10_000_000_000n;
  assert.equal(cantSend(` ${you.toUpperCase().replace("0X", "0x")} `, 1n, me, ten), "");
  assert.equal(cantSend(you, ten - FEE_ROOM, me, ten), "");
  for (const [to, n, bal] of [["", 1n, ten], ["0x2", 1n, ten], ["sam.sui", 1n, ten], [`${you}b`, 1n, ten], [me, 1n, ten], [you, null, ten], [you, 0n, ten], [you, ten, ten], [you, 1n, 0n]] as const) assert.ok(cantSend(to, n, me, bal), to);
  assert.equal(mostOut(5n), 0n);
});

test("the transaction sends that amount to that address and nothing else", () => {
  const d = sending(me, you, 250_000_000n).getData();
  assert.equal(d.sender, me);
  assert.deepEqual(d.commands.map((c) => c.$kind), ["SplitCoins", "TransferObjects"]);
  const pure = d.inputs.map((i) => i.Pure?.bytes ?? "");
  assert.deepEqual(pure.map((b) => Buffer.from(b, "base64").toString("hex")).sort(), ["b".repeat(64), Buffer.from(new BigUint64Array([250_000_000n]).buffer).toString("hex")].sort());
});
