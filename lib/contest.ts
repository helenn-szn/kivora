// Surprise contests: they drop at random, stay open for an hour, and are free to enter.
// One try, the same questions for everyone, and prizes for the top three.
import { PER_RUN, score, toCards, type Answer, type Card } from "./game.ts";
import { randomFish, type Fish } from "./fish.ts";
import { CORE } from "./questions.ts";
import { move, type Save } from "./save.ts";

export const CONTEST_SIZE = 10;
/** Short on purpose: enough to read and answer, not enough to look it up. */
export const CONTEST_SECONDS = 8;
const MINUTE = 60000;
const DAY = 86400000;
export const OPEN_FOR = 60 * MINUTE;

export type Contest = { id: string; start: number; end: number; prizes: number[] };
export type Entry = { id: string; end: number; points: number; right: number; paid?: boolean };
export type Row = { name: string; points: number; me?: boolean; fish?: Fish };

/** Random numbers that come out the same for everyone who starts from the same text. */
function seeded(text: string) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// First, second and third. Which set you get is part of the surprise.
const POTS = [[10, 6, 4], [25, 15, 10], [50, 30, 20]];
const make = (id: string, start: number): Contest => ({ id, start, end: start + OPEN_FOR, prizes: POTS[Math.floor(seeded(`${id}-pot`)() * POTS.length)] });
export const potOf = (c: Contest) => c.prizes.reduce((a, b) => a + b, 0);

/** The day's contests: one to three of them, at random times. */
export function dropsOn(day: string): Contest[] {
  const next = seeded(day);
  const midnight = Date.parse(`${day}T00:00:00Z`);
  return Array.from({ length: 1 + Math.floor(next() * 3) }, (_, i) => make(`${day}-${i}`, midnight + Math.floor(next() * 1380) * MINUTE));
}
/** A contest dropped by hand, for trying things out. */
export const testDrop = (now = Date.now()) => make(`test-${now}`, now);
export const find = (id: string): Contest => (id.startsWith("test-") ? make(id, Number(id.slice(5))) : dropsOn(id.slice(0, 10)).find((c) => c.id === id)!);

/** The contest that's open right now, if there is one. */
export function liveContest(dropped = "", now = Date.now()): Contest | undefined {
  const all = [...(dropped ? [find(dropped)] : []), ...dropsOn(new Date(now).toISOString().slice(0, 10))];
  return all.find((c) => c.start <= now && now < c.end);
}
export const minutesLeft = (end: number, now = Date.now()) => Math.max(0, Math.ceil((end - now) / MINUTE));

export function contestCards(id: string): Card[] {
  const next = seeded(id);
  const pool = [...CORE];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return toCards(pool.slice(0, CONTEST_SIZE));
}

/** Until accounts are connected, the other players are made by the computer, and named so. */
export function testPlayers(id: string): Row[] {
  const next = seeded(`${id}-players`);
  return Array.from({ length: 9 }, (_, i) => {
    const skill = 0.25 + next() * 0.6;
    const answers: Answer[] = Array.from({ length: CONTEST_SIZE }, () => ({ picked: next() < skill ? 0 : 1, left: 1 + next() * 5 }));
    const pick = (n: number) => Math.floor(next() * n);
    return { name: `Test ${i + 1}`, points: score(answers).points, fish: { c: pick(7), w: pick(5), e: pick(3), x: pick(6) } };
  });
}
export const board = (e: Entry, name: string): Row[] => [{ name, points: e.points, me: true } as Row, ...testPlayers(e.id)].sort((a, b) => b.points - a.points);
/** 1 is first. A tie goes to the player. */
export const placeOf = (e: Entry) => testPlayers(e.id).filter((r) => r.points > e.points).length + 1;
export const prizeFor = (e: Entry) => (e.points ? find(e.id).prizes[placeOf(e) - 1] ?? 0 : 0);

/** Pays a contest once, after it closes. */
export function payContest(s: Save, now = Date.now()): Save {
  const e = s.contest;
  if (!e || e.paid || now < e.end) return s;
  return { ...move(s, `Contest, place ${placeOf(e)}`, prizeFor(e)), contest: { ...e, paid: true }, results: [...s.results, e].slice(-60) };
}

/** Monday, 00:00 UTC. */
export const weekStart = (now = Date.now()) => {
  const midnight = now - (now % DAY);
  return midnight - ((new Date(now).getUTCDay() + 6) % 7) * DAY;
};
export type Winner = { name: string; won: number; wins: number; fish?: Fish; me?: boolean };

/** Everyone who won a prize this week, biggest winnings first. Only contests that have closed count. */
export function weekWinners(s: Save, now = Date.now()): Winner[] {
  const from = weekStart(now);
  const days = Array.from({ length: 7 }, (_, i) => from + i * DAY).filter((d) => d <= now);
  const drops = days.flatMap((d) => dropsOn(new Date(d).toISOString().slice(0, 10)).map((c) => c.id));
  const tests = s.results.filter((e) => e.id.startsWith("test-") && e.end - OPEN_FOR >= from).map((e) => e.id);
  const all = new Map<string, Winner>();
  for (const id of [...drops, ...tests]) {
    const c = find(id);
    if (c.end > now) continue;
    const mine = s.results.find((e) => e.id === id);
    const rows = mine ? board(mine, "") : testPlayers(id).sort((a, b) => b.points - a.points);
    rows.slice(0, 3).forEach((p, i) => {
      if (!p.points) return;
      const key = p.me ? "me" : p.name;
      const w = all.get(key) ?? { name: p.name, won: 0, wins: 0, fish: p.fish, me: p.me };
      all.set(key, { ...w, won: w.won + c.prizes[i], wins: w.wins + 1 });
    });
  }
  return [...all.values()].sort((a, b) => b.won - a.won || b.wins - a.wins);
}

/** A quick free match against one other person. */
export type Foe = { name: string; fish: Fish; points: number; right: number };
export function computerPlayer(): Foe {
  const s = score(Array.from({ length: PER_RUN }, () => ({ picked: Math.random() < 0.62 ? 0 : 1, left: 3 + Math.random() * 5 })));
  return { name: "Test player", fish: randomFish(), points: s.points, right: s.right };
}
