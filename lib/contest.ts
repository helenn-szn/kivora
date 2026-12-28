// Contests that players host. The questions, answers, clock and scores all live in the database, so the app never holds an answer.
import { db } from "./account.ts";
import { PER_RUN, score } from "./game.ts";
import { randomFish, type Fish } from "./fish.ts";
import { move, type Save } from "./save.ts";

/** How long each question can last. Short on purpose: enough to read and answer, not enough to look it up. The first is the usual one. */
export const PACES: [number, string][] = [[8, "Quick"], [12, "Steady"], [20, "Relaxed"]];
export const CONTEST_SECONDS = PACES[0][0];

export type Row = { name: string; fish: Fish; points: number; me: boolean };
/** A contest a player is hosting. The times are on this device's clock. */
export type Contest = {
  id: string;
  /** What people type to join. */
  code: string;
  title: string;
  topic: Topic;
  /** How many questions. */
  size: number;
  /** Seconds for each question. Missing until the database has been updated, when it's always CONTEST_SECONDS. */
  secs?: number;
  /** For first, second and third, or for the winner alone. Empty when there's no prize. */
  prizes: number[];
  starts: number;
  ends: number;
  /** Whether new players can still enter. */
  open: boolean;
  host: { name: string; fish?: Fish; me: boolean };
  players: number;
  mine: { place: number; points: number; right: number; done: boolean } | null;
};
export type Board = Contest & { rows: Row[] };
export type Win = { id: string; place: number; prize: number };
export type Contests = { list: Contest[]; last: { id: string } | null; won: Win[] };

/** What a contest can be about. The names match the ones in the database. */
export const TOPICS = { all: "A bit of everything", basics: "Sui basics", safe: "Staying safe", storage: "Walrus and Seal", money: "Money", move: "Move code", camp26: "Basecamp 2026", campold: "Basecamp 2024 and 2025", agents: "AI agents" };
export type Topic = keyof typeof TOPICS;
/** How many questions the database has on each topic, at least. A contest can't ask for more. */
const HAVE: Record<Topic, number> = { all: 20, basics: 20, safe: 20, storage: 20, money: 20, move: 20, camp26: 20, campold: 20, agents: 20 };
export const sizesFor = (t: Topic) => [5, 8, 10, 12, 15, 20].filter((n) => n <= HAVE[t]);
export const POTS = [0, 10, 20, 50, 100];
export const [POT_MIN, POT_MAX] = [5, 500];
export const WAITS: [number, string][] = [[0, "Right now"], [15, "In 15 minutes"], [60, "In 1 hour"], [180, "In 3 hours"], [1440, "This time tomorrow"]];
/** The furthest ahead a contest can start, in minutes. */
export const WAIT_MAX = 14 * 1440;
export const LASTS: [number, string][] = [[15, "15 minutes"], [30, "30 minutes"], [60, "1 hour"], [180, "3 hours"], [360, "6 hours"], [1440, "1 day"], [4320, "3 days"], [10080, "1 week"]];
/** How a prize is shared, in whole dollars. The database does the same sum. */
export const splitOf = (pot: number, winners = 3) => (!pot ? [] : winners === 1 ? [pot] : [pot - Math.floor(pot * 3 / 10) - Math.floor(pot / 5), Math.floor(pot * 3 / 10), Math.floor(pot / 5)]);
export type Plan = { name: string; topic: Topic; size: number; secs: number; pot: number; winners: 1 | 3; wait: number; lasts: number };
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
  return { ...s, list: s.list.filter((c) => c.host).map((c) => onThisClock(c, s.now)) };
}
/** One contest and its scoreboard, by its code or its id. Empty when there's no such contest. */
export async function getBoard(key: string): Promise<Board | null> {
  const b = await call<(Board & { now: number }) | null>("contest_board", { k: key });
  return b?.host ? onThisClock(b, b.now) : null; // One without a host is from before players ran them.
}
export const hostContest = (p: Plan) => call<Contest>("contest_host", { name: p.name, about: p.topic, size: p.size, pot: p.pot, wait: p.wait, lasts: p.lasts, secs: p.secs, winners: p.winners });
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
  return m < 90 ? `${m} min` : m < 2880 ? `${Math.round(m / 60)} hours` : `${Math.round(m / 1440)} days`;
}
/** What a contest pays this player, or would if it closed now. */
export const prizeFor = (c: Pick<Contest, "prizes" | "mine">) => (c.mine?.points ? c.prizes[c.mine.place - 1] ?? 0 : 0);

/** A badge needs this many players who scored, so nobody can hand one to themselves. */
export const BADGE_PLAYERS = 3;
/** The place a player can have a winner's badge for, or 0. The page and the server both use this. */
export const badgePlace = (b: Pick<Board, "ends" | "mine" | "rows">, now: number): number =>
  now >= b.ends && b.mine && b.mine.points > 0 && b.mine.place <= 3 && b.rows.filter((r) => r.points > 0).length >= BADGE_PLAYERS ? b.mine.place : 0;

/** Puts each prize in the wallet once. Place 0 is a prize nobody won, going back to the host. */
export const collect = (s: Save, won: Win[]): Save =>
  won.filter((w) => !s.paid.includes(w.id)).reduce((x, w) => ({ ...move(x, w.place ? `Contest, place ${w.place}` : "Prize nobody won", w.prize), paid: [...x.paid, w.id].slice(-200) }), s);

/** A quick free match. For now the other player is the computer. */
export type Foe = { name: string; fish: Fish; points: number; right: number };
export function computerPlayer(): Foe {
  const s = score(Array.from({ length: PER_RUN }, () => ({ picked: Math.random() < 0.62 ? 0 : 1, left: 3 + Math.random() * 5 })));
  return { name: "Test player", fish: randomFish(), points: s.points, right: s.right };
}
