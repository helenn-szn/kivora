// The course. Each lesson teaches a few ideas, then quizzes them.
// Every lesson links to the official guide its facts came from.
import { AGENTS } from "./lessons/agents.ts";
import { CAMP } from "./lessons/camp.ts";
import { APPS } from "./lessons/apps.ts";
import { DEEP } from "./lessons/deep.ts";
import { EXPERT } from "./lessons/expert.ts";
import { ART } from "./art.ts";
import { BRIEFS } from "./briefs.ts";
import { BASICS_QUIZ } from "./bank/basics.ts";
import { MORE_QUIZ } from "./bank/more.ts";
import { EXPERT_QUIZ } from "./bank/expert.ts";
import { AGENT_EVENTS, MONEY_EVENTS, NFT_EVENTS, SAFE_EVENTS, SEAL_EVENTS, WALRUS_EVENTS } from "./lessons/events.ts";
import { MOVE } from "./lessons/move.ts";
import { NFT } from "./lessons/nft.ts";
import { SAFE } from "./lessons/safe.ts";
import { SEAL } from "./lessons/seal.ts";
import { SHIP } from "./lessons/ship.ts";
import { SHOWS, type Show } from "./shows.ts";
import { SUI } from "./lessons/sui.ts";
import { WALLETS } from "./lessons/wallets.ts";
import { WALRUS } from "./lessons/walrus.ts";

export type PictureName =
  | "record" | "network" | "object" | "agree" | "wallet" | "google" | "coins" | "practice" | "steps"
  | "blob" | "pieces" | "calendar" | "window" | "lock" | "keys" | "rules" | "stake" | "market" | "stack" | "move"
  /** The cities Basecamp has been to. */
  | "paris" | "dubai" | "singapore";

export type Idea = {
  title: string;
  /** The whole explanation. Lofi says it in class. */
  text: string;
  /** The one line shown under the title, with the rest a tap away. */
  brief?: string;
  example?: string;
  /** What sort of page this is. Plain ideas have none. */
  tag?: "Why it works this way" | "Watch out" | "See it for real";
  /** Move code to read. It takes the place of the picture. */
  code?: string;
  link?: { text: string; url: string };
  /** A real event, screen or number that shows it. It takes the place of the picture, and of the example too unless it's an event. */
  show?: Show;
  /** The drawings on that visual, by name. */
  art?: string;
};

export type Exercise =
  /** The first option is the right one. The page shuffles them. */
  | { kind: "pick"; ask: string; code?: string; options: string[]; why: string }
  | { kind: "true"; ask: string; answer: boolean; why: string }
  | { kind: "match"; ask: string; pairs: [string, string][]; why: string }
  /** Put the words in order. `extra` are words that don't belong. */
  | { kind: "build"; ask: string; words: string[]; extra: string[]; why: string }
  /** Tap the broken line. `bug` counts from 0, and `fix` is what the line should say. */
  | { kind: "bug"; ask: string; lines: string[]; bug: number; fix: string; why: string };

export type Lesson = {
  id: string;
  title: string;
  goal: string;
  picture: PictureName;
  source: string;
  /** People who know some crypto already don't get this one. */
  basic?: boolean;
  ideas: Idea[];
  /** Every question there is. quizFor picks a few of them. Saves and battle links remember a question by its place here, so only add to the end. */
  quiz: Exercise[];
  /** Where the questions for experts start, if there are any. */
  expertFrom?: number;
  /** Where they end. Everyone else's questions carry on from here. */
  expertTo?: number;
};

const illustrate = (l: Lesson): Lesson => ({ ...l, ideas: l.ideas.map((d, i) => ({ ...d, ...(SHOWS[l.id]?.[i] && { show: SHOWS[l.id][i], art: ART[l.id]?.[i] }), ...(BRIEFS[l.id]?.[i] && { brief: BRIEFS[l.id][i] }) })) });
/** One list of lessons per level. The final has none. lib/courses.ts groups the levels. */
export const COURSE: Lesson[][] = [SUI, WALLETS, [...WALRUS, ...WALRUS_EVENTS], [...SEAL, ...SEAL_EVENTS], [...APPS, ...MONEY_EVENTS], [], MOVE, SHIP, CAMP, [...SAFE, ...SAFE_EVENTS], [...NFT, ...NFT_EVENTS], [...AGENTS, ...AGENT_EVENTS]].map((stage) =>
  stage.map(illustrate).map((l) => ({ ...l, quiz: [...l.quiz, ...(BASICS_QUIZ[l.id] ?? [])] })).map((l) => (EXPERT_QUIZ[l.id] ? { ...l, quiz: [...l.quiz, ...EXPERT_QUIZ[l.id]], expertFrom: l.quiz.length, expertTo: l.quiz.length + EXPERT_QUIZ[l.id].length } : l))
    .map((l) => ({ ...l, quiz: [...l.quiz, ...(MORE_QUIZ[l.id] ?? [])] })),
);

/** How much the player knew when they arrived. It decides which lessons and pages they get. */
export type Know = "new" | "some" | "pro";
export const KNOW: { id: Know; name: string; about: string; reply: string }[] = [
  { id: "new", name: "Beginner", about: "New to crypto. Every term is explained", reply: "Good. Nothing to unlearn." },
  { id: "some", name: "Intermediate", about: "You know wallets and coins already", reply: "We'll see how much of it was true." },
  { id: "pro", name: "Expert", about: "You build things. Code comes first", reply: "Then I expect better answers." },
];
/** The lessons in a level, without the basics for people who don't need them. */
export const lessonsAt = (stage: number, know: Know) => COURSE[stage].filter((l) => know === "new" || !l.basic);
/** The pages of a lesson, at the right depth. */
export function pagesFor(l: Lesson, know: Know): Idea[] {
  if (know === "new") return l.ideas;
  const deep = know === "pro" && (EXPERT[l.id] ?? DEEP[l.id]);
  return deep ? [...deep, ...(EXPERT[l.id] ? [] : l.ideas.filter((i) => i.tag === "Watch out"))] : l.ideas;
}

export const LESSON_XP = 20;
export const PERFECT_XP = 10;
export const LESSONS = COURSE.flat();

/** How many questions a lesson asks at a time. */
export const PER_QUIZ = 5;
/** The questions that suit someone's level, by their place in the lesson. */
export const quizPool = (l: Lesson, know: Know): number[] =>
  l.quiz.map((_, i) => i).filter((i) => l.expertFrom === undefined || (know === "pro") === (i >= l.expertFrom && i < l.expertTo!));
/** How many they'll be asked. */
export const quizSize = (l: Lesson, know: Know) => Math.min(PER_QUIZ, quizPool(l, know).length);
/**
 * Picks the questions for one sitting: up to two they got wrong before, then ones they've never seen,
 * then the ones they saw longest ago. `asked` is in the order they saw them.
 */
export function quizFor(l: Lesson, know: Know, asked: number[], missed: number[], mix: <T>(a: T[]) => T[], fits: (q: Exercise) => boolean = () => true): number[] {
  const pool = quizPool(l, know).filter((i) => fits(l.quiz[i]));
  const again = missed.filter((i) => pool.includes(i)).slice(0, 2);
  const fresh = mix(pool.filter((i) => !asked.includes(i) && !again.includes(i)));
  const old = asked.filter((i) => pool.includes(i) && !again.includes(i));
  return mix([...again, ...fresh, ...old].slice(0, PER_QUIZ));
}
/** How hard a question is to get right by luck, from 1 to 4. True or false is a coin toss, and finding a broken line isn't. */
export const hardness = (q: Exercise) => (q.kind === "true" ? 1 : q.kind === "pick" ? (q.code ? 4 : 2) : q.kind === "match" ? 3 : 4);
/**
 * What to ask next, now that they've answered the last one. Two right in a row brings the hardest one left, and a wrong
 * answer brings an easier one. A question they got wrong some other day is never swapped out.
 * `way` says whether it really is harder or easier than the last one, so he only claims it when it's true.
 */
export function nextUp(l: Lesson, know: Know, queue: number[], at: number, streak: number, asked: number[], keep: number[]): { q: number; way?: "up" | "down" } {
  const plan = queue[at];
  const of = (i: number) => hardness(l.quiz[i]);
  const want = streak >= 2 ? 1 : streak === 0 ? -1 : 0;
  let q = plan;
  if (want && !keep.includes(plan)) {
    const unseen = quizPool(l, know).filter((i) => !queue.includes(i) && !asked.includes(i));
    for (const i of [...queue.slice(at + 1), ...unseen]) if (!keep.includes(i) && (of(i) - of(q)) * want > 0) q = i;
  }
  const gap = of(q) - of(queue[at - 1]);
  return { q, ...(gap * want > 0 && !keep.includes(q) && { way: want > 0 ? "up" as const : "down" as const }) };
}
/** Rough reading and quiz time. */
export const minutesFor = (l: Lesson, know: Know = "new") => Math.ceil((pagesFor(l, know).length + quizSize(l, know)) / 2);
