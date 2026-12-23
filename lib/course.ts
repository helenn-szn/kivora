// The course. Each lesson teaches a few ideas, then quizzes them.
// Every lesson links to the official guide its facts came from.
import { CAMP } from "./lessons/camp.ts";
import { APPS } from "./lessons/apps.ts";
import { MOVE } from "./lessons/move.ts";
import { SEAL } from "./lessons/seal.ts";
import { SHIP } from "./lessons/ship.ts";
import { SUI } from "./lessons/sui.ts";
import { WALLETS } from "./lessons/wallets.ts";
import { WALRUS } from "./lessons/walrus.ts";

export type PictureName =
  | "record" | "network" | "object" | "agree" | "wallet" | "google" | "coins" | "practice" | "steps"
  | "blob" | "pieces" | "calendar" | "window" | "lock" | "keys" | "rules" | "stake" | "market" | "stack" | "move";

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
  ideas: Idea[];
  quiz: Exercise[];
};

/** One list of lessons per level. The final has none. lib/courses.ts groups the levels. */
export const COURSE: Lesson[][] = [SUI, WALLETS, WALRUS, SEAL, APPS, [], MOVE, SHIP, CAMP];

export const LESSON_XP = 20;
export const PERFECT_XP = 10;
export const LESSONS = COURSE.flat();
/** Rough reading and quiz time. */
export const minutesFor = (l: Lesson) => Math.ceil((l.ideas.length + l.quiz.length) / 2);
