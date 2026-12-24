// The courses people pick from. Each one is a group of levels.
import { lessonsAt, minutesFor, type Know, type Lesson } from "./course.ts";
import { HOLD_SAID, canHold } from "./deposit.ts";
import { move, type Save } from "./save.ts";

export type Course = { id: string; name: string; about: string; tag: string; stages: number[]; /** Colours, from globals.css. */ look: string; /** No deposit, and every lesson open from the start. */ free?: boolean };

export const COURSES: Course[] = [
  { id: "zero", name: "Sui from zero", about: "What Sui is, how it works, and how to use a wallet without losing it.", tag: "The basics", stages: [0, 1], look: "k1" },
  { id: "safe", name: "Stay safe", about: "Spot scams, read what you sign, and learn from a real robbery.", tag: "Everyone needs this", stages: [9], look: "k6" },
  { id: "walrus", name: "Walrus", about: "Where big files go, what storing them costs, and who can see them.", tag: "Storage", stages: [2], look: "k2" },
  { id: "seal", name: "Seal", about: "Lock a file so only the right people can open it.", tag: "Secrets", stages: [3], look: "k4" },
  { id: "money", name: "Money and apps", about: "Staking, trading and designing an app. Lofi waits at the end.", tag: "Using Sui", stages: [4, 5], look: "k3" },
  { id: "nft", name: "NFTs", about: "What you really own, how shops work, and things you can't sell.", tag: "Owning things", stages: [10], look: "k7" },
  { id: "agents", name: "AI agents", about: "Give an AI a job and a budget, without giving it everything.", tag: "New", stages: [11], look: "k8" },
  { id: "move", name: "Write Sui code", about: "Read real code, fix it, and publish it safely.", tag: "For builders", stages: [6, 7], look: "k1" },
  { id: "camp", name: "Sui Basecamp", about: "Every one so far: what was promised, and what came true.", tag: "Free course", stages: [8], look: "k5", free: true },
];

/** What to take, and in what order, for how much they know. */
const PATHS: Record<Know, string[]> = {
  new: ["zero", "safe", "walrus", "seal"],
  some: ["zero", "money", "nft", "agents"],
  pro: ["move", "seal", "walrus", "agents"],
};
export const pathFor = (know: Know): Course[] => PATHS[know].map((id) => COURSES.find((c) => c.id === id)!);
/** Everything that isn't on their path. */
export const restFor = (know: Know): Course[] => COURSES.filter((c) => !PATHS[know].includes(c.id));

export const courseOf = (stage: number) => COURSES.find((c) => c.stages.includes(stage))!;
export const lessonsIn = (c: Course, know: Know): Lesson[] => c.stages.flatMap((s) => lessonsAt(s, know));
export const minutesIn = (c: Course, know: Know) => lessonsIn(c, know).reduce((n, l) => n + minutesFor(l, know), 0);
/** The first level of a course is always open. The rest open one after another. */
export const stageOpen = (stars: number[], stage: number) => courseOf(stage).stages[0] === stage || stars[stage - 1] > 0;

export const doneIn = (s: Save, c: Course) => lessonsIn(c, s.know).filter((l) => s.lessons.includes(l.id)).length;
export const finished = (s: Save, c: Course) => doneIn(s, c) === lessonsIn(c, s.know).length && c.stages.every((n) => s.stars[n] > 0);
/** Where to carry on: the first level that isn't beaten, and its next lesson. */
export function placeIn(s: Save, c: Course) {
  const next = (n: number) => lessonsAt(n, s.know).find((l) => !s.lessons.includes(l.id));
  const stage = c.stages.find((n) => !s.stars[n] || next(n)) ?? c.stages[c.stages.length - 1];
  return { stage, lesson: next(stage) };
}
/** The first lesson of every course is a free preview. */
export const freeLesson = (c: Course, know: Know) => lessonsAt(c.stages[0], know)[0];
/** The course to show first: the one they're on, or the next on their path. */
export const nextCourse = (s: Save): Course | undefined => {
  const open = [...pathFor(s.know), ...restFor(s.know)].filter((c) => !finished(s, c));
  return open.find((c) => c.id === s.course) ?? open[0];
};

// The commitment: money put down after the free lesson, and returned for finishing. There's no deadline, and nobody loses it.
export const STAKE = 20;
/** What a course asks for, as it's said before anyone has chosen how to pay. */
export const PRICE = canHold ? HOLD_SAID : `$${STAKE}`;
export type Deal = "free" | "none" | "on" | "back";
export const dealFor = (s: Save, c: Course): Deal =>
  c.free ? "free" : s.held[c.id] ? (s.held[c.id].back ? "back" : "on") : !s.deposits[c.id] ? "none" : s.refunds.includes(c.id) ? "back" : "on";
/** What they put down, or would, in words. */
export const stakeIn = (s: Save, c: Course) => (s.held[c.id] ? HOLD_SAID : `$${STAKE}`);
/** Finished courses whose coins are still held on Sui. */
export const owedOnSui = (s: Save) => COURSES.filter((c) => s.held[c.id] && !s.held[c.id].back && finished(s, c));
/** Test dollars still waiting on a finished course. */
export const atStake = (s: Save) => COURSES.filter((c) => dealFor(s, c) === "on" && !s.held[c.id]).length * STAKE;
export const commit = (s: Save, c: Course): Save => ({ ...move(s, `Put down for ${c.name}`, -STAKE), course: c.id, deposits: { ...s.deposits, [c.id]: new Date().toISOString() } });
/** Pays back every finished course. */
export const settle = (s: Save): Save =>
  COURSES.filter((c) => dealFor(s, c) === "on" && !s.held[c.id] && finished(s, c)).reduce((now, c) => ({ ...move(now, `Finished ${c.name}`, STAKE), refunds: [...now.refunds, c.id] }), s);
