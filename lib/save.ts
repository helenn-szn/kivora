// Progress lives in this browser until accounts arrive.
import { randomFish, type Fish } from "./fish.ts";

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
};

const KEY = "kivora-save";
const dayString = (ago = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - ago);
  return d.toDateString();
};

export function load(): Save {
  const fresh: Save = { name: "", img: "", fish: randomFish(), xp: 0, stars: [0, 0, 0, 0, 0], lessons: [], day: "", streak: 0, sound: true, level: 0 };
  try {
    return { ...fresh, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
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
