import { KNOW } from "./course.ts";
import { COURSES } from "./courses.ts";
import type { Save } from "./save.ts";

/** The deep colour each course's artwork fades into, the same ones the course cards use. */
const DEEP: Record<string, string> = { zero: "#020c52", safe: "#3a0312", walrus: "#12055c", seal: "#4a2203", money: "#022321", nft: "#3a2002", agents: "#02230f", move: "#04082f" };
/** Which picture and colour a certificate wears. Sui only keeps the course's name, and anything unknown looks like the first course. */
export function certLook(course: string) {
  const id = COURSES.find((c) => c.name === course)?.id ?? "zero";
  const art = DEEP[id] ? id : "zero";
  return { art, deep: DEEP[art] };
}
export const shortId = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;
/** The level written on it. One earned through the judges' shortcut says so. */
export const certLevel = (s: Pick<Save, "tour" | "know">) => (s.tour ? "Judge's preview" : KNOW.find((k) => k.id === s.know)!.name);
