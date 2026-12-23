// Short ways to write quiz questions, so a bank of them stays easy to read.
import type { Exercise } from "../course.ts";

/** Choose one. The right answer comes first, then three wrong ones. */
export const pick = (ask: string, right: string, a: string, b: string, c: string, why: string, code?: string): Exercise => ({ kind: "pick", ask, ...(code && { code }), options: [right, a, b, c], why });
export const yes = (ask: string, why: string): Exercise => ({ kind: "true", ask, answer: true, why });
export const no = (ask: string, why: string): Exercise => ({ kind: "true", ask, answer: false, why });
export const match = (ask: string, pairs: [string, string][], why: string): Exercise => ({ kind: "match", ask, pairs, why });
export const bug = (ask: string, lines: string[], at: number, fix: string, why: string): Exercise => ({ kind: "bug", ask, lines, bug: at, fix, why });
