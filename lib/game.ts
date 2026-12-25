import { CORE } from "./questions.ts";

export const PER_RUN = 10;
/** Battle links made before battles had ten questions. */
export const OLD_RUN = 5;
export const HEARTS = 4;
const RANKS = ["Tourist", "Regular", "Local", "Insider", "Fixer", "Legend"];
const XP_PER_RANK = 150;

/** One question as dealt: which question, and the order its options appear in. */
export type Card = { q: number; order: number[] };
/** picked: 0 is right, 1-3 wrong, -1 out of time. left: seconds remaining. */
export type Answer = { picked: number; left: number };

export const oneOf = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

export function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const toCards = (ids: number[]): Card[] => ids.map((q) => ({ q, order: shuffle([0, 1, 2, 3]) }));
export const deal = (pool: number[] = CORE): Card[] => toCards(shuffle(pool).slice(0, PER_RUN));

export type Score = { points: number; right: number; combo: number; best: number; hearts: number };

/** Works out a run from its answers. The page and the server both use this. */
export function score(answers: Answer[]): Score {
  const s: Score = { points: 0, right: 0, combo: 0, best: 0, hearts: HEARTS };
  for (const a of answers) {
    if (a.picked === 0) {
      s.right++;
      s.combo++;
      s.best = Math.max(s.best, s.combo);
      s.points += 100 + Math.round(Math.min(10, Math.max(0, a.left)) * 10) + (s.combo - 1) * 50;
    } else {
      s.combo = 0;
      s.hearts--;
    }
  }
  return s;
}

/** 7 right is one star, 8 or 9 is two, all 10 is three. Out of hearts is none. */
export const starsFor = (s: Score) => (s.hearts < 1 || s.right < PER_RUN - HEARTS + 1 ? 0 : s.right === PER_RUN ? 3 : s.right >= PER_RUN - 2 ? 2 : 1);
export const xpFor = (points: number) => Math.round(points / 10);
export const rankFor = (xp: number) => RANKS[Math.min(RANKS.length - 1, Math.floor(xp / XP_PER_RANK))];
export const rankProgress = (xp: number) =>
  xp >= XP_PER_RANK * (RANKS.length - 1) ? 100 : ((xp % XP_PER_RANK) / XP_PER_RANK) * 100;
export const toNextRank = (xp: number) => {
  const next = RANKS[Math.floor(xp / XP_PER_RANK) + 1];
  return next ? `${XP_PER_RANK - (xp % XP_PER_RANK)} more to become a ${next}.` : "That's the top.";
};
