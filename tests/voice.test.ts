import assert from "node:assert/strict";
import { test } from "node:test";
import { LESSONS } from "../lib/course.ts";
import { STAGES } from "../lib/questions.ts";
import { fixStars } from "../lib/save.ts";
import { isQuestion, matchAnswer, sentences, speakable } from "../lib/voice.ts";

const options = ["A limit order", "A market order", "Two market orders", "A sponsored order"];

test("spoken answers match by letter or by words", () => {
  assert.equal(matchAnswer("B", options), 1);
  assert.equal(matchAnswer("see", options), 2);
  assert.equal(matchAnswer("option D", options), 3);
  assert.equal(matchAnswer("a limit order", options), 0);
  assert.equal(matchAnswer("I think it's the sponsored order", options), 3);
  assert.equal(matchAnswer("banana", options), -1);
  assert.equal(matchAnswer("", options), -1);
});

test("true and false understand yes and no", () => {
  assert.equal(matchAnswer("yes", ["True", "False"]), 0);
  assert.equal(matchAnswer("no that's false", ["True", "False"]), 1);
  assert.equal(matchAnswer("hmm", ["True", "False"]), -1);
});

test("saying any option's own words picks that option", () => {
  for (const q of LESSONS.flatMap((l) => l.quiz))
    if (q.kind === "pick") q.options.forEach((o, i) => assert.equal(matchAnswer(o, q.options), i, `${q.ask} / ${o}`));
});

test("speech is split into sentences without breaking prices, and Sui is said properly", () => {
  assert.deepEqual(sentences("It costs $1.20 today. Buy it!"), ["It costs $1.20 today.", "Buy it!"]);
  assert.equal(speakable("SUI pays on Sui, WAL on Walrus"), "Swee pays on Swee, wall on Walrus");
});

test("old five-level progress keeps its boss star", () => {
  assert.deepEqual(fixStars([3, 2, 1, 1, 2]), STAGES.map((_, i) => [3, 2, 1, 1, 0, 2, 0, 0, 0][i] ?? 0));
  assert.deepEqual(fixStars([1, 0, 0, 0, 0, 0, 0, 0]), STAGES.map((_, i) => [1, 0, 0, 0, 0, 0, 0, 0, 0][i] ?? 0));
});

test("tells a question from an answer", () => {
  for (const q of ["why does that matter", "so what is gas", "can you say it again", "give me a hint", "I don't get it", "really?"]) assert.ok(isQuestion(q), q);
  for (const a of ["everyone who has a copy", "I don't know", "the record", "true", "B", "nobody can"]) assert.ok(!isQuestion(a), a);
});
