// Badges are worked out from real progress, and each remembers the day it was earned.
import { COURSE } from "./course.ts";
import { BOSS, BUILDER } from "./questions.ts";
import type { Save } from "./save.ts";

export type BadgeIcon = "book" | "star" | "phone" | "flame" | "flag" | "swords" | "layers" | "crown" | "code";
export type Badge = { id: string; name: string; about: string; how: string; icon: BadgeIcon; colors: [string, string]; earned: (s: Save) => boolean };

const doneAll = (s: Save, stages: number[]) => stages.every((n) => COURSE[n].every((l) => s.lessons.includes(l.id)));

export const BADGES: Badge[] = [
  { id: "first", name: "First dip", about: "You finished a lesson. Kivo had bet against it.", how: "Finish one lesson.", icon: "book", colors: ["#5b86ff", "#1d45e6"], earned: (s) => s.lessons.length > 0 },
  { id: "perfect", name: "Teacher's pain", about: "A whole lesson without one mistake. He's furious.", how: "Finish a lesson without a mistake.", icon: "star", colors: ["#ffc93d", "#e88a00"], earned: (s) => s.perfect > 0 },
  { id: "call", name: "Good listener", about: "You stayed on the phone with Kivo to the end.", how: "Finish a lesson on a call.", icon: "phone", colors: ["#4fcf82", "#12803f"], earned: (s) => s.calls > 0 },
  { id: "streak", name: "Three tides", about: "Three days in a row. It's becoming a habit.", how: "Learn or battle three days in a row.", icon: "flame", colors: ["#ff8a5c", "#dd3a17"], earned: (s) => s.streak >= 3 },
  { id: "level", name: "Deeper water", about: "You beat Kivo at the end of a level.", how: "Win the battle at the end of a level.", icon: "flag", colors: ["#46cfd6", "#0b7f92"], earned: (s) => s.stars.some(Boolean) },
  { id: "friend", name: "Sorry, friend", about: "You beat somebody who thought they knew Sui.", how: "Beat a friend's score from their battle link.", icon: "swords", colors: ["#ff7ba8", "#cf1f5f"], earned: (s) => s.wins > 0 },
  { id: "stack", name: "Lock and store", about: "You finished every Walrus and Seal lesson.", how: "Finish the lessons in The Wreck and The Trench.", icon: "layers", colors: ["#9d86ff", "#5a35d9"], earned: (s) => doneAll(s, [2, 3]) },
  { id: "boss", name: "Kivo's boss", about: "You beat him in his own cave. He won't discuss it.", how: "Beat Kivo in Kivo's Cave.", icon: "crown", colors: ["#ffb13d", "#c65a00"], earned: (s) => s.stars[BOSS] > 0 },
  { id: "builder", name: "Shipwright", about: "You finished the whole builder path.", how: "Finish every lesson in the builder path.", icon: "code", colors: ["#6b7183", "#23262f"], earned: (s) => doneAll(s, [BUILDER, BUILDER + 1]) },
];

/** Adds today's date to anything newly earned. */
export function award(s: Save): Save {
  const fresh = BADGES.filter((b) => !s.badges[b.id] && b.earned(s));
  if (!fresh.length) return s;
  const today = new Date().toDateString();
  return { ...s, badges: { ...s.badges, ...Object.fromEntries(fresh.map((b) => [b.id, today])) } };
}
