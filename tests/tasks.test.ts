import assert from "node:assert/strict";
import { test } from "node:test";
import { COURSES } from "../lib/courses.ts";
import { pictureUrl, readNft } from "../lib/nfts.ts";
import type { Save } from "../lib/save.ts";
import { didTask, receiptFor, TASK_XP, TASKS } from "../lib/tasks.ts";

const SUI = `0x${"0".repeat(63)}2::sui::SUI`;
const me = `0x${"24".repeat(32)}`;
const kivo = `0x${"b7".repeat(32)}`;
/** The shape and the numbers Sui Testnet gave back for a rehearsal of this payment. */
const paid = {
  digest: "GSvi",
  status: { success: true },
  balanceChanges: [{ coinType: SUI, address: me, amount: "-102976000" }, { coinType: SUI, address: kivo, amount: "100000000" }],
  effects: { gasUsed: { computationCost: "1000000", storageCost: "1976000", storageRebate: "0" } },
  transaction: { sender: me },
};

test("a real payment gives a receipt that adds up", () => {
  const r = receiptFor(paid, me, kivo)!;
  assert.deepEqual([r.sent, r.fee], [100_000_000, 2_976_000]);
  assert.equal(r.sent + r.fee, 102_976_000);
});

test("anything else is no proof", () => {
  assert.equal(receiptFor({ ...paid, status: { success: false } }, me, kivo), null, "it failed");
  assert.equal(receiptFor(paid, kivo, kivo), null, "someone else sent it");
  assert.equal(receiptFor(paid, me, me), null, "it went somewhere else");
  const fake = { ...paid, balanceChanges: [{ coinType: `${me}::sui::SUI`, address: kivo, amount: "100000000" }] };
  assert.equal(receiptFor(fake, me, kivo), null, "a coin that only looks like SUI");
});

test("a task pays its XP once", () => {
  const start = { xp: 10, did: {} } as Save;
  const once = didTask(start, "send", "a");
  const twice = didTask(once, "send", "b");
  assert.deepEqual([once.xp, twice.xp, twice.did.send], [10 + TASK_XP, 10 + TASK_XP, "b"]);
});

test("every task belongs to a course", () => {
  for (const t of TASKS) assert.ok(COURSES.some((c) => c.stages.includes(t.stage)), t.id);
});

const YETI = "0xb07b09b016d28f989b6adda8069096da0c0a0ff6490f6e0866858c023b061bee::mystic_yeti::MysticYeti";
test("a Mystic Yeti is read the way Sui describes it", () => {
  const image_url = "https://mysticyetinft.wal.app/images/2788.png";
  const yeti = { objectId: "0x1", type: YETI, display: { output: { name: "Mystic Yeti #2788", image_url } } };
  assert.deepEqual(readNft(yeti, me), { id: "0x1", name: "Mystic Yeti #2788", image: image_url, collection: "Mystic Yetis", owner: me });
  assert.equal(readNft({ ...yeti, type: `${me}::mystic_yeti::MysticYeti` }, me), null, "a copycat collection");
  assert.equal(readNft({ ...yeti, display: null }, me), null, "no picture");
});

test("only safe picture addresses are opened", () => {
  assert.equal(pictureUrl("ipfs://abc/1.png"), "https://ipfs.io/ipfs/abc/1.png");
  for (const bad of ["javascript:alert(1)", "http://a.co/x.png", "data:image/svg+xml,x", 'https://a.co/"onerror', undefined]) assert.equal(pictureUrl(bad), "");
});
