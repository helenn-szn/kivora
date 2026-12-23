// Surprise contests. The questions, answers, clock and scores all live in the database, so the app never holds an answer.
import { db } from "./account.ts";
import { PER_RUN, score } from "./game.ts";
import { randomFish, type Fish } from "./fish.ts";
import { move, type Save } from "./save.ts";

/** Short on purpose: enough to read and answer, not enough to look it up. */
export const CONTEST_SECONDS = 8;

export type Row = { name: string; fish: Fish; points: number; me: boolean };
/** A contest, by Kivora or by a player. The times are on this device's clock. */
export type Contest = {
  id: string;
  /** What people type to join. */
  code: string;
  title: string;
  topic: Topic;
  /** How many questions. */
  size: number;
  /** For first, second and third. Empty when there's no prize. */
  prizes: number[];
  starts: number;
  ends: number;
  /** Whether new players can still enter. */
  open: boolean;
  /** Empty when Kivora runs it. */
  host: { name: string; fish?: Fish; me: boolean } | null;
  players: number;
  mine: { place: number; points: number; right: number; done: boolean } | null;
};
export type Board = Contest & { rows: Row[] };
export type Win = { id: string; place: number; prize: number };
export type Winner = { name: string; fish: Fish; won: number; wins: number; me: boolean };
export type Contests = { list: Contest[]; last: { id: string } | null; won: Win[]; week: Winner[] };

/** What a contest can be about. The names match the ones in the database. */
export const TOPICS = { all: "A bit of everything", basics: "Sui basics", safe: "Staying safe", storage: "Walrus and Seal", money: "Money", move: "Move code" };
export type Topic = keyof typeof TOPICS;
export const POTS = [0, 10, 20, 50];
export const WAITS: [number, string][] = [[0, "Now"], [60, "In 1 hour"], [1440, "Tomorrow"]];
export const LASTS: [number, string][] = [[15, "15 min"], [60, "1 hour"], [1440, "1 day"]];
/** How a prize is split between the top three. */
export const splitOf = (pot: number) => [pot * 0.5, pot * 0.3, pot * 0.2];
export type Plan = { name: string; topic: Topic; size: 5 | 10; pot: number; wait: number; lasts: number };
export const NAME_MAX = 40;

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

/** The server's times, changed to this device's clock, which may be wrong. */
export const onThisClock = <T extends { starts: number; ends: number }>(c: T, server: number, now = Date.now()): T => ({ ...c, starts: c.starts - server + now, ends: c.ends - server + now });
export async function getContests(): Promise<Contests> {
  const s = await call<Contests & { now: number }>("contest_state");
  return { ...s, list: s.list.map((c) => onThisClock(c, s.now)) };
}
/** One contest and its scoreboard, by its code or its id. Empty when there's no such contest. */
export async function getBoard(key: string): Promise<Board | null> {
  const b = await call<(Board & { now: number }) | null>("contest_board", { k: key });
  return b && onThisClock(b, b.now);
}
export const hostContest = (p: Plan) => call<Contest>("contest_host", { name: p.name, about: p.topic, size: p.size, pot: p.pot, wait: p.wait, lasts: p.lasts });
/** Only works while nobody has entered. */
export const cancelContest = (id: string) => call<void>("contest_cancel", { c: id });

/** A code as people type it, with the spaces and lookalikes sorted out. Empty when it can't be one. */
export const cleanCode = (t: string) => {
  const c = t.toUpperCase().replace(/^.*\/J\//, "").replace(/[^A-Z0-9]/g, "");
  return c.length === 6 ? c : "";
};

/** Everyone, by XP. The top 50, and this player wherever they are. */
export type Leader = { place: number; name: string; fish: Fish; points: number; me: boolean };
export const getLeaders = () => call<Leader[]>("leaders");

export const potOf = (c: { prizes: number[] }) => c.prizes.reduce((a, b) => a + b, 0);
/** How long until a time, in words. */
export function until(end: number, now = Date.now()): string {
  const m = Math.max(0, Math.ceil((end - now) / 60000));
  return m < 90 ? `${m} min` : `${Math.round(m / 60)} hours`;
}
/** What a contest pays this player, or would if it closed now. */
export const prizeFor = (c: Pick<Contest, "prizes" | "mine">) => (c.mine?.points ? c.prizes[c.mine.place - 1] ?? 0 : 0);

/** Puts each prize in the wallet once. Place 0 is a prize nobody won, going back to the host. */
export const collect = (s: Save, won: Win[]): Save =>
  won.filter((w) => !s.paid.includes(w.id)).reduce((x, w) => ({ ...move(x, w.place ? `Contest, place ${w.place}` : "Prize nobody won", w.prize), paid: [...x.paid, w.id].slice(-200) }), s);

/** A quick free match. For now the other player is the computer. */
export type Foe = { name: string; fish: Fish; points: number; right: number };
export function computerPlayer(): Foe {
  const s = score(Array.from({ length: PER_RUN }, () => ({ picked: Math.random() < 0.62 ? 0 : 1, left: 3 + Math.random() * 5 })));
  return { name: "Test player", fish: randomFish(), points: s.points, right: s.right };
}
