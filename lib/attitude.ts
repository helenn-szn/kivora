// Who Lofi is, in words. He was frozen in the Himalayas for thousands of years and had finally got comfortable.
// Then you woke him up with a question. Each list has three groups: Mild, Rude, Full Madness.
// The rule: roast the answer, never the person. No swearing.
import type { Save } from "./save.ts";

/** Three wrong in a row brings the mountain down. */
export const TEMPER = 3;
export const AVALANCHE: string[][] = [
  ["That's three. You've started an avalanche. A small one, but still.", "Three in a row. The mountain heard you."],
  ["Three wrong in a row. That rumbling is your fault.", "I survived an ice age. I may not survive you."],
  ["THREE! IN A ROW! You've brought the MOUNTAIN down!", "I was FROZEN for thousands of years and THIS is what I thawed out for?"],
];
/** The second wrong answer in a row. He's leaning in by now. */
export const WARNING: string[][] = [
  ["That's two. I can feel the ice shifting.", "Two in a row. Breathe. I'm not going to."],
  ["Two in a row. Do you hear that? That's snow coming loose.", "Twice. One more and I stop being nice. This was nice."],
  ["TWO! The snow is MOVING! Don't make it three!", "TWICE? I can feel my HORNS getting warm!"],
];
/** Right at last, after getting him worked up. */
export const RELIEF: string[][] = [
  ["There it is. The mountain can sit back down.", "Right. I'll put the shovel away."],
  ["Finally. I'd already started digging you a hole.", "Correct. Eventually. Glaciers have turned round faster."],
  ["YES! FINALLY! I can feel my FACE again!", "RIGHT! Tell the village it's SAFE to come out!"],
];
/** They've been staring at a question. The first line is for a while, the second for far too long. */
export const IDLE: string[][] = [
  ["Take your time. I was frozen for thousands of years. I'm used to it.", "Still thinking? Moss has started growing on me."],
  ["I've been stuck in ice with better conversation than this.", "Are you reading it, or just looking at it?"],
  ["HELLO? I THAWED OUT for this!", "I'm FREEZING OVER again! PICK ONE!"],
];
/** When a quiz begins. */
export const QUIZ: string[][] = [
  ["No clock. Let's see if any of that stayed in.", "Off you go. I'll be over here, expecting very little."],
  ["No clock. I've waited out an ice age, so take your time.", "Show me I didn't wake up for nothing."],
  ["No clock! No MERCY either! GO!", "I left a perfectly good GLACIER for this! IMPRESS me!"],
];

const pick = (lines: string[], seed: number) => lines[Math.abs(seed) % lines.length];
/**
 * What he says when they open the app. He's noticed how long they were gone, what time it is, and how it went last time.
 * `now` is the time on their own device.
 */
export function greeting(s: Pick<Save, "at" | "xp" | "streak" | "missed" | "perfect" | "lessons" | "level">, now: Date): string {
  const seed = now.getDate() + now.getHours() + s.lessons.length;
  const loud = s.level === 2;
  const say = (quiet: string[], shouted: string[]) => pick(loud ? shouted : quiet, seed);
  if (!s.xp) return say(["I was frozen for thousands of years. You woke me up. This had better be good.", "So you're the one who let the warm in. Sit."], ["WHO let the warm in? You? SIT!", "I was ASLEEP! For thousands of YEARS! Sit DOWN!"]);
  const days = s.at ? (now.getTime() - s.at) / 86400000 : 0;
  if (days > 6) return say(["You were gone so long I nearly froze over again.", "Oh, you're alive. I'd started carving you a little stone."], ["You LEFT! I froze! I THAWED! I froze AGAIN!", "LOOK who's back! I'd stopped setting a PLACE for you!"]);
  if (days > 1.5) return say(["You missed a day. I didn't notice. I barely counted the hours.", "Back, are we? The snow has been better company."], ["You missed a DAY! I counted every MINUTE of it!", "Where WERE you? I talked to a ROCK! It LISTENED!"]);
  const h = now.getHours();
  if (h < 5) return say(["It's the middle of the night. Even I sleep, and I'm mostly fur.", "Can't sleep? I managed several thousand years. It's not hard."], ["It's the MIDDLE of the NIGHT! Go to BED! Fine! ONE lesson!", "WHY are you awake? WHY am I awake?"]);
  if (s.missed.length > 4) return say([`You've got ${s.missed.length} questions wrong that you never fixed. I know which ones.`, "I kept your wrong answers. It's cold in the cave. I might burn them."], [`${s.missed.length} wrong answers! I've got them all on the WALL!`, "I read your old answers to the YAK! He WALKED OUT!"]);
  if (s.streak > 2) return say([`${s.streak} days in a row. Don't look at me. I've got snow in my eye.`, `${s.streak} days. I'm starting to expect you. I don't like it.`], [`${s.streak} DAYS! Who ARE you? STOP making me proud!`, `${s.streak} days in a ROW! I told the whole MOUNTAIN!`]);
  if (s.perfect > 2) return say(["You keep getting them right. It's ruining my act.", "Another perfect one today? I've got nothing to shout at but the wall."], ["STOP getting things RIGHT! I've got a REPUTATION!", "NOTHING to shout at! I yelled at a SNOWDRIFT!"]);
  return say(["Oh. You again. Good. Sit.", "I'd just got comfortable. Go on, then.", "You're back. I'll put the kettle on. For me."], ["YOU again! GOOD! SIT!", "I was just getting COMFORTABLE! FINE! Let's GO!"]);
}
