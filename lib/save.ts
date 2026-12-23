// Progress lives in this browser until accounts arrive.
import { randomFish, type Fish } from "./fish.ts";
import type { Entry } from "./contest.ts";
import type { Know } from "./course.ts";
import { STAGES } from "./questions.ts";

export type Save = {
  name: string;
  img: string;
  fish: Fish;
  xp: number;
  stars: number[];
  /** Ids of finished lessons. */
  lessons: string[];
  day: string;
  streak: number;
  sound: boolean;
  level: number;
  /** The voice picked for calls, by name. */
  voice: string;
  /** Lessons finished without a mistake, and lessons finished on a call. */
  perfect: number;
  calls: number;
  /** Friends beaten, your best friend-battle score, and theirs. */
  wins: number;
  best: number;
  rivals: Rival[];
  /** Badge id to the day it was earned. */
  badges: Record<string, string>;
  /** Has signed up, and has picked a name and a lesson mode. */
  joined: boolean;
  ready: boolean;
  mode: "read" | "call";
  /** The course they're on, and the day they put money down for each course. */
  course: string;
  deposits: Record<string, string>;
  /** Courses that paid the money back. */
  refunds: string[];
  know: Know;
  /** Test dollars, and where they came from and went. */
  wallet: number;
  /** The last contest they entered, and one dropped by hand for testing. */
  contest?: Entry;
  /** Contests that have closed, for the weekly winners. */
  results: Entry[];
  dropped?: string;
  log: { what: string; amount: number; day: string }[];
};
/** Moves test dollars in or out, and writes it down. */
export const move = (s: Save, what: string, amount: number): Save =>
  amount ? { ...s, wallet: s.wallet + amount, log: [{ what, amount, day: new Date().toISOString() }, ...s.log].slice(0, 30) } : s;
export type Rival = { name: string; fish: Fish; points: number };

/** Keeps each friend's best score. */
export const meet = (rivals: Rival[], r: Rival): Rival[] => {
  const old = rivals.find((x) => x.name === r.name);
  return [{ name: r.name, fish: r.fish, points: Math.max(r.points, old?.points ?? 0) }, ...rivals.filter((x) => x !== old)].slice(0, 30);
};

const KEY = "kivora-save";
const dayString = (ago = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - ago);
  return d.toDateString();
};

/** Saves from before Money and apps had five levels, with the boss last. */
export const fixStars = (old: number[]) => {
  const s = old.length === 5 ? [...old.slice(0, 4), 0, old[4]] : old;
  return STAGES.map((_, i) => s[i] ?? 0);
};

export function load(): Save {
  const fresh: Save = { name: "", img: "", fish: randomFish(), xp: 0, stars: STAGES.map(() => 0), lessons: [], day: "", streak: 0, sound: true, level: 0, voice: "", perfect: 0, calls: 0, wins: 0, best: 0, rivals: [], badges: {}, joined: false, ready: false, mode: "read", course: "", deposits: {}, refunds: [], know: "new", wallet: 50, results: [], log: [] };
  try {
    const saved = { ...fresh, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
    return { ...saved, stars: fixStars(saved.stars) };
  } catch {
    return fresh;
  }
}

export function store(save: Save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Private windows can refuse storage. The game still works without it.
  }
}

export const streakNow = (s: Save) => (s.day === dayString() || s.day === dayString(1) ? s.streak : 0);

export function playedToday(s: Save): Save {
  if (s.day === dayString()) return s;
  return { ...s, day: dayString(), streak: s.day === dayString(1) ? s.streak + 1 : 1 };
}
