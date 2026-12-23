// Surprise contests. The questions, answers, clock and scores all live in the database, so the app never holds an answer.
import { db } from "./account.ts";
import { PER_RUN, score } from "./game.ts";
import { randomFish, type Fish } from "./fish.ts";
import { move, type Save } from "./save.ts";

export const CONTEST_SIZE = 10;
/** Short on purpose: enough to read and answer, not enough to look it up. */
export const CONTEST_SECONDS = 8;

export type Live = { id: string; ends: number; prizes: number[]; open: boolean; players: number; mine: { place: number; done: boolean } | null };
export type Row = { name: string; fish: Fish; points: number; me: boolean };
export type Last = { id: string; ends: number; prizes: number[]; mine: { place: number; points: number; right: number }; rows: Row[] };
export type Win = { id: string; place: number; prize: number };
export type Winner = { name: string; fish: Fish; won: number; wins: number; me: boolean };
export type Contests = { live: Live | null; last: Last | null; won: Win[]; week: Winner[] };

export type Asked = { n: number; ask: string; options: string[]; left: number; points: number; right: number };
export type Finished = { done: true; points: number; right: number };
export type Marked = { ok: boolean; late: boolean; answer: number; why: string; source: string; points: number; right: number; combo: number; last: boolean };

async function call<T>(name: string, args = {}): Promise<T> {
  const { data, error } = await db.rpc(name, args);
  if (error) throw new Error(error.message);
  return data as T;
}
/** Enters the contest, or carries on with it. Shows the next question and starts its clock. */
export const nextQuestion = (id: string) => call<Asked | Finished>("contest_enter", { c: id });
export const sendAnswer = (id: string, q: number, pick: number) => call<Marked>("contest_answer", { c: id, q, pick });
export const dropOne = () => call<void>("contest_drop");

/** Closing times are changed to this device's clock, which may be wrong. */
export function onThisClock(s: Contests & { now: number }, now = Date.now()): Contests {
  const shift = <T extends { ends: number } | null>(x: T): T => x && { ...x, ends: x.ends - s.now + now };
  return { live: shift(s.live), last: shift(s.last), won: s.won, week: s.week };
}
export const getContests = async () => onThisClock(await call("contest_state"));

/** Everyone, by XP. The top 50, and this player wherever they are. */
export type Leader = { place: number; name: string; fish: Fish; points: number; me: boolean };
export const getLeaders = () => call<Leader[]>("leaders");

export const potOf = (c: { prizes: number[] }) => c.prizes.reduce((a, b) => a + b, 0);
export const minutesLeft = (end: number, now = Date.now()) => Math.max(0, Math.ceil((end - now) / 60000));
/** What a contest pays this player, or would if it closed now. */
export const prizeFor = (c: Last) => (c.mine.points ? c.prizes[c.mine.place - 1] ?? 0 : 0);

/** Puts each prize in the wallet once. */
export const collect = (s: Save, won: Win[]): Save =>
  won.filter((w) => !s.paid.includes(w.id)).reduce((x, w) => ({ ...move(x, `Contest, place ${w.place}`, w.prize), paid: [...x.paid, w.id].slice(-200) }), s);

/** A quick free match. For now the other player is the computer. */
export type Foe = { name: string; fish: Fish; points: number; right: number };
export function computerPlayer(): Foe {
  const s = score(Array.from({ length: PER_RUN }, () => ({ picked: Math.random() < 0.62 ? 0 : 1, left: 3 + Math.random() * 5 })));
  return { name: "Test player", fish: randomFish(), points: s.points, right: s.right };
}
