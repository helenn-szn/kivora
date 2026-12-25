// Lists what still has to be recorded for a lesson, ready to paste into ElevenLabs.
// usage: node --experimental-strip-types tools/voice-script.mts lesson-id... > script.json
import { readFileSync } from "node:fs";
import { LESSONS, pagesFor, quizPool } from "../lib/course.ts";
import { SPOKEN, clean } from "../lib/spoken.ts";
import { partsOf, talk } from "../lib/voice.ts";

const have = new Set(JSON.parse(readFileSync(new URL("../public/voice/index.json", import.meta.url), "utf8")) as string[]);
const lines = (t: string) => talk(t).map((l) => l.text);
/** Words the voice would get wrong, spelled by sound. */
const sound = (t: string) => t.replace(/\bSuiscan\b/g, "/ˈswiːskæn/").replace(/\bSui\b|\bSUI\b/g, "/swiː/").replace(/\bWAL\b/g, "/wɔːl/").replace(/\bMIST\b/g, "mist").replace(/\bzkLogin\b/g, "Z K Login").replace(/\b0x6\b/g, "zero x six").replace(/["“”]/g, "");
const out: Record<string, { lines: string[]; says: string[]; say: string }> = {};
const used = new Set<string>();
for (const id of process.argv.slice(2)) {
  const l = LESSONS.find((x) => x.id === id)!;
  if (SPOKEN[id].length !== pagesFor(l, "some").length) throw new Error(`${id} has the wrong number of parts`);
  SPOKEN[id].forEach((t, i) => {
    const all = lines(clean(t));
    if (all.some((x) => !partsOf(x, have))) out[`${id}-p${i}`] = { lines: all, says: all.map(sound), say: sound(t) };
  });
  const quiz = quizPool(l, "some").map((i) => l.quiz[i]);
  for (const [part, tag] of [["ask", "[deep voice] [bored]"], ["why", "[deep voice] [tired]"]] as const) {
    const all = [...new Set(quiz.flatMap((q) => (q.kind === "true" || (q.kind === "pick" && !q.code) ? lines(q[part]) : [])))].filter((x) => !partsOf(x, have) && !used.has(x));
    all.forEach((x) => used.add(x));
    if (all.length) out[`${id}-${part}`] = { lines: all, says: all.map(sound), say: `${tag} ${all.map(sound).join(" [long pause] ")}` };
  }
}
console.log(JSON.stringify(out, null, 1));
