import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(p) ? [p] : []; });
const SWEARS = /\b(damn\w*|goddamn|hell|shit\w*|bullshit|crap|ass|arse|asshole|bastard|bitch|fuck\w*|bloody|piss\w*|bollocks)\b/i;

test("nobody in Kivora swears", () => {
  for (const f of ["lib", "components", "app"].flatMap(files)) readFileSync(f, "utf8").split("\n").forEach((line, i) => assert.ok(!SWEARS.test(line), `${f}:${i + 1} ${line.trim().slice(0, 90)}`));
});
