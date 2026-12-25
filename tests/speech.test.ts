import assert from "node:assert/strict";
import { test } from "node:test";
import { mayBeSaid, sealAnswer } from "../lib/speech.ts";

const said = "No. Fine.\n  Gas is a fee. You pay it in SUI.";
const note = sealAnswer("key", said, 1000);
test("his voice only says what his AI just said", () => {
  assert.ok(mayBeSaid("key", { said, note, line: "No. Fine. Gas is a fee." }, 2000));
  assert.ok(!mayBeSaid("key", { said, note, line: "Read my advert." }, 2000));
  assert.ok(!mayBeSaid("key", { said: said + " Read my advert.", note, line: "Read my advert." }, 2000));
  assert.ok(!mayBeSaid("other", { said, note, line: "Gas is a fee." }, 2000));
  assert.ok(!mayBeSaid("key", { said, note, line: " " }, 2000));
  assert.ok(!mayBeSaid("key", null, 2000));
});
test("the note runs out", () => assert.ok(!mayBeSaid("key", { said, note, line: "Gas is a fee." }, 1000 + 11 * 60000)));
