import assert from "node:assert/strict";
import { test } from "node:test";
import { join, load } from "../lib/save.ts";

// There is no browser storage here, so load() gives a fresh save.
const save = (x = {}) => ({ ...load(), ...x });

test("a new account keeps what was played as a guest, but still picks a name", () => {
  const s = join(save({ xp: 40, ready: true, lessons: ["blockchain"] }), "me", null);
  assert.deepEqual([s.owner, s.xp, s.ready, s.lessons], ["me", 40, false, ["blockchain"]]);
});

test("someone else's progress on a shared device is never mixed in", () => {
  const theirs = save({ owner: "them", at: 9e15, xp: 900, wallet: 500, lessons: ["wallets"], img: "x", ready: true });
  for (const saved of [null, { xp: 10, wallet: 30, lessons: ["blockchain"], at: 5 }]) {
    const s = join(theirs, "me", saved);
    assert.deepEqual([s.owner, s.xp, s.img, s.lessons.includes("wallets"), s.wallet === 500], ["me", saved ? 10 : 0, "", false, false]);
  }
});

test("two devices: the newer one wins and no lesson is lost", () => {
  const here = save({ owner: "me", at: 1, wallet: 50, xp: 80, lessons: ["a"], img: "data:pic", ready: true });
  const s = join(here, "me", { at: 2, wallet: 30, xp: 60, lessons: ["b"], stars: [3], ready: true });
  assert.deepEqual([s.wallet, s.xp, s.lessons.toSorted(), s.stars[0], s.img, s.ready], [30, 80, ["a", "b"], 3, "data:pic", true]);
});

test("logging in after playing as a guest keeps the account's name and wallet", () => {
  const s = join(save({ at: 9e15, name: "Guest", wallet: 50 }), "me", { at: 2, name: "Helen", wallet: 10, ready: true });
  assert.deepEqual([s.name, s.wallet, s.ready], ["Helen", 10, true]);
});

test("an NFT picture follows its owner to another device, and leaves when it's gone", () => {
  const nft = { id: "0x1", name: "Mystic Yeti #1", image: "https://a.co/1.png", collection: "Mystic Yetis", owner: "0x2" };
  const there = join(save({ owner: "me", at: 1, did: { send: "a" } }), "me", { at: 2, nft, did: { store: "b" }, ready: true });
  assert.deepEqual([there.img, there.did], [nft.image, { send: "a", store: "b" }]);
  assert.equal(join(save({ owner: "me", at: 1, img: nft.image, nft }), "me", { at: 2, nft: null, ready: true }).img, "");
});
