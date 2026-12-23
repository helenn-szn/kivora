// The course. Each lesson teaches a few ideas, then quizzes them.
// Every lesson links to the official guide its facts came from.
import { AGENTS } from "./lessons/agents.ts";
import { CAMP } from "./lessons/camp.ts";
import { APPS } from "./lessons/apps.ts";
import { DEEP } from "./lessons/deep.ts";
import { MOVE } from "./lessons/move.ts";
import { NFT } from "./lessons/nft.ts";
import { SAFE } from "./lessons/safe.ts";
import { SEAL } from "./lessons/seal.ts";
import { SHIP } from "./lessons/ship.ts";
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
  text: string;
  example?: string;
  /** What sort of page this is. Plain ideas have none. */
  tag?: "Why it works this way" | "Watch out" | "See it for real";
  /** Move code to read. It takes the place of the picture. */
  code?: string;
  link?: { text: string; url: string };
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
  quiz: Exercise[];
};

/** One list of lessons per level. The final has none. lib/courses.ts groups the levels. */
export const COURSE: Lesson[][] = [SUI, WALLETS, WALRUS, SEAL, APPS, [], MOVE, SHIP, CAMP, SAFE, NFT, AGENTS];

/** How much the player knew when they arrived. It decides which lessons and pages they get. */
export type Know = "new" | "some" | "pro";
export const KNOW: { id: Know; name: string; about: string; reply: string }[] = [
  { id: "new", name: "Beginner", about: "New to crypto. Start at the very beginning, with everyday examples", reply: "Good. Nothing to unlearn." },
  { id: "some", name: "Intermediate", about: "You know wallets and coins. Skip to what's different on Sui", reply: "We'll see how much of it was true." },
  { id: "pro", name: "Expert", about: "You build things. Code comes first, without the hand-holding", reply: "Then I expect better answers." },
];
/** The lessons in a level, without the basics for people who don't need them. */
export const lessonsAt = (stage: number, know: Know) => COURSE[stage].filter((l) => know === "new" || !l.basic);
/** The pages of a lesson, at the right depth. */
export function pagesFor(l: Lesson, know: Know): Idea[] {
  if (know === "new") return l.ideas;
  const deep = know === "pro" && DEEP[l.id];
  return (deep ? [...deep, ...l.ideas.filter((i) => i.tag === "Watch out")] : l.ideas).map((i) => ({ ...i, example: undefined }));
}

export const LESSON_XP = 20;
export const PERFECT_XP = 10;
export const LESSONS = COURSE.flat();
/** Rough reading and quiz time. */
export const minutesFor = (l: Lesson, know: Know = "new") => Math.ceil((pagesFor(l, know).length + l.quiz.length) / 2);
