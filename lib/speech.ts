// Lofi's real voice for live answers. It costs money for every letter, so the server only says what his AI just said.
import { createHmac, timingSafeEqual } from "node:crypto";

const LASTS = 10 * 60000;
const flat = (t: string) => t.replace(/\s+/g, " ").trim();
const mark = (key: string, said: string, until: number) => createHmac("sha256", `lofi:${key}`).update(`${until}.${flat(said)}`).digest("base64url");

/** A note that goes out with an answer, proving that it's his. It works for ten minutes. */
export const sealAnswer = (key: string, said: string, now = Date.now()) => `${now + LASTS}.${mark(key, said, now + LASTS)}`;

/** Checks the note, and that this line really is part of that answer. */
export function mayBeSaid(key: string, x: unknown, now = Date.now()): x is { said: string; note: string; line: string } {
  const { said, note, line } = (x ?? {}) as Record<string, unknown>;
  if (typeof said !== "string" || typeof note !== "string" || typeof line !== "string" || !line.trim() || said.length > 3000) return false;
  const [until, sum = ""] = note.split(".");
  if (!(Number(until) > now)) return false;
  const [a, b] = [Buffer.from(sum), Buffer.from(mark(key, said, Number(until)))];
  return a.length === b.length && timingSafeEqual(a, b) && flat(said).includes(flat(line));
}
