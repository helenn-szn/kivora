// The courses people pick from. Each one is a group of levels.
import { COURSE, minutesFor, type Lesson } from "./course.ts";
import type { Save } from "./save.ts";

export type Course = { id: string; name: string; about: string; tag: string; stages: number[]; /** Art and colours, from globals.css. */ look: string };

export const COURSES: Course[] = [
  { id: "zero", name: "Sui from zero", about: "What Sui is, how it works, and how to use a wallet without losing it.", tag: "Beginner", stages: [0, 1], look: "k1" },
  { id: "files", name: "Files and secrets", about: "Store big files on Walrus, and lock them with Seal.", tag: "Next step", stages: [2, 3], look: "k2" },
  { id: "money", name: "Money and apps", about: "Staking, trading and designing an app. Kivo waits at the end.", tag: "Next step", stages: [4, 5], look: "k3" },
  { id: "move", name: "Write Sui code", about: "Read real code, fix it, and publish it safely.", tag: "For builders", stages: [6, 7], look: "k4" },
  { id: "camp", name: "Sui Basecamp 2026", about: "What Sui showed the world in Singapore, in plain words.", tag: "New", stages: [8], look: "k5" },
];

export const courseOf = (stage: number) => COURSES.find((c) => c.stages.includes(stage))!;
export const lessonsIn = (c: Course): Lesson[] => c.stages.flatMap((s) => COURSE[s]);
export const minutesIn = (c: Course) => lessonsIn(c).reduce((n, l) => n + minutesFor(l), 0);
/** The first level of a course is always open. The rest open one after another. */
export const stageOpen = (stars: number[], stage: number) => courseOf(stage).stages[0] === stage || stars[stage - 1] > 0;

export const doneIn = (s: Save, c: Course) => lessonsIn(c).filter((l) => s.lessons.includes(l.id)).length;
export const finished = (s: Save, c: Course) => doneIn(s, c) === lessonsIn(c).length && c.stages.every((n) => s.stars[n] > 0);
/** Where to carry on: the first level that isn't beaten, and its next lesson. */
export function placeIn(s: Save, c: Course) {
  const stage = c.stages.find((n) => !s.stars[n] || COURSE[n].some((l) => !s.lessons.includes(l.id))) ?? c.stages[c.stages.length - 1];
  return { stage, lesson: COURSE[stage].find((l) => !s.lessons.includes(l.id)) };
}

// The commitment: money you put down before a course, and get back for finishing it in time.
export const STAKE = 20;
export const DAYS = 14;
const DAY = 86400000;
export const daysLeft = (since: string, now = Date.now()) => Math.max(0, Math.ceil((Date.parse(since) + DAYS * DAY - now) / DAY));
/** Money still waiting on a finished course. */
export const atStake = (s: Save) => COURSES.filter((c) => s.deposits[c.id] && !finished(s, c)).length * STAKE;
