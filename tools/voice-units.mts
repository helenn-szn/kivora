// Lists every passage Lofi says in his own voice, line by line, for tools/cut-voice.py.
// usage: node --experimental-strip-types tools/voice-units.mts > units.json
import { AVALANCHE, RELIEF, WARNING } from "../lib/attitude.ts";
import { LESSONS, quizPool } from "../lib/course.ts";
import { BACK_TO_IT, CLASS_HELLO, NOT_CLEAR, NO_ANSWER, QUIZ_TIME, RIGHT, STILL_THERE, YELL, YOUR_TURN } from "../lib/roasts.ts";
import { SPOKEN, clean, recorded } from "../lib/spoken.ts";
import { talk } from "../lib/voice.ts";

export const units = (): string[][] => {
  const all: string[] = [CLASS_HELLO, QUIZ_TIME, RIGHT, STILL_THERE, NOT_CLEAR, YELL, WARNING, AVALANCHE, RELIEF].flat(2);
  all.push(...YOUR_TURN, ...BACK_TO_IT, "True, or false?", ...["login", "enough", "busy", "down", "off"].map((k) => NO_ANSWER[k]));
  for (const [id, pages] of Object.entries(SPOKEN)) {
    all.push(...pages.map(clean));
    const l = LESSONS.find((x) => x.id === id)!;
    for (const i of quizPool(l, "some")) {
      const q = l.quiz[i];
      if (!recorded(id, q)) continue;
      if (q.kind === "true" || (q.kind === "pick" && !q.code)) all.push(q.ask, q.why);
    }
  }
  return [...new Set(all)].map((t) => talk(t).map((x) => x.text));
};
if (process.argv[1]?.endsWith("voice-units.mts")) console.log(JSON.stringify(units()));
