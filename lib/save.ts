// Progress lives in this browser, and in the player's account once they sign up.
import { randomFish, type Fish } from "./fish.ts";
import type { Know } from "./course.ts";
import type { Miss } from "./kivo.ts";
import type { Held } from "./deposit.ts";
import type { Locked } from "./memory.ts";
import type { Nft } from "./nfts.ts";
import { STAGES } from "./questions.ts";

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
  /** The voice picked for calls, by name. */
  voice: string;
  /** Lessons finished without a mistake, and lessons finished on a call. */
  perfect: number;
  calls: number;
  /** Friends beaten, your best friend-battle score, and theirs. */
  wins: number;
  best: number;
  rivals: Rival[];
  /** Badge id to the day it was earned. */
  badges: Record<string, string>;
  /** The account this belongs to, and when it last changed. */
  owner?: string;
  at: number;
  /** Has picked a name and a lesson mode. */
  ready: boolean;
  mode: "read" | "call";
  /** The course they're on, and the day they put money down for each course. */
  course: string;
  deposits: Record<string, string>;
  /** Courses that paid the money back. */
  refunds: string[];
  /** Deposits held on Sui, by course. These never touch the test dollars. */
  held: Record<string, Held>;
  know: Know;
  /** Test dollars, and where they came from and went. */
  wallet: number;
  /** Quiz questions they got wrong, newest first. Lofi brings them up. */
  missed: Miss[];
  /** Lesson id to the questions they have been asked, oldest first, so a retake starts with new ones. */
  asked: Record<string, number[]>;
  /** Contests whose prize is already in the wallet. */
  paid: string[];
  /** Course id to its certificate on Sui. */
  certificates: Record<string, string>;
  /** Real tasks done on Sui's practice network: which one, and its transaction or file. */
  did: Record<string, string>;
  /** The NFT they use as their picture, and the wallet that owns it. */
  nft?: Nft | null;
  /** Where the locked copy of Lofi's memory is. Never the memory itself. */
  memory?: Locked;
  /** Came in through the judges' shortcut, so the certificate says so. */
  tour?: boolean;
  log: { what: string; amount: number; day: string }[];
};
/** Remembers a wrong answer. */
export const miss = (s: Save, m: Miss): Save => ({ ...s, missed: [m, ...s.missed.filter((x) => x.l !== m.l || x.q !== m.q)].slice(0, 40) });
/** Forgets a wrong answer once they get it right on a later try. */
export const fixed = (s: Save, m: Miss): Save => ({ ...s, missed: s.missed.filter((x) => x.l !== m.l || x.q !== m.q) });
/** Remembers which questions a sitting used. */
export const seen = (s: Save, l: string, qs: number[]): Save => ({ ...s, asked: { ...s.asked, [l]: [...(s.asked[l] ?? []).filter((q) => !qs.includes(q)), ...qs] } });
/** Moves test dollars in or out, and writes it down. */
export const move = (s: Save, what: string, amount: number): Save =>
  amount ? { ...s, wallet: s.wallet + amount, log: [{ what, amount, day: new Date().toISOString() }, ...s.log].slice(0, 30) } : s;
export type Rival = { name: string; fish: Fish; points: number; /** The NFT they wore. */ img?: string };

/** Keeps each friend's best score. */
export const meet = (rivals: Rival[], r: Rival): Rival[] => {
  const old = rivals.find((x) => x.name === r.name);
  return [{ name: r.name, fish: r.fish, ...(r.img && { img: r.img }), points: Math.max(r.points, old?.points ?? 0) }, ...rivals.filter((x) => x !== old)].slice(0, 30);
};

const KEY = "kivora-save";
const dayString = (ago = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - ago);
  return d.toDateString();
};

/** Saves from before Money and apps had five levels, with the boss last. */
export const fixStars = (old: number[]) => {
  const s = old.length === 5 ? [...old.slice(0, 4), 0, old[4]] : old;
  return STAGES.map((_, i) => s[i] ?? 0);
};

const fresh = (): Save => ( { name: "", img: "", fish: randomFish(), xp: 0, stars: STAGES.map(() => 0), lessons: [], day: "", streak: 0, sound: true, level: 0, voice: "", perfect: 0, calls: 0, wins: 0, best: 0, rivals: [], badges: {}, at: 0, ready: false, mode: "read", course: "", deposits: {}, refunds: [], held: {}, know: "new", wallet: 50, missed: [], asked: {}, paid: [], certificates: {}, did: {}, log: [] });
/** Older saves are missing the newer parts. */
export const fill = (old: Partial<Save>): Save => {
  const s = { ...fresh(), ...old };
  // "Files and secrets" became two courses. Whoever paid for it keeps both.
  if (s.deposits.files) {
    const { files, ...rest } = s.deposits;
    s.deposits = { ...rest, walrus: files, seal: files };
    s.refunds = [...s.refunds.filter((x) => x !== "files"), ...(s.refunds.includes("files") ? ["walrus", "seal"] : ["seal"])];
  }
  if (s.course === "files") s.course = "walrus";
  return { ...s, stars: fixStars(s.stars) };
};

export function load(): Save {
  try {
    return fill(JSON.parse(localStorage.getItem(KEY) ?? "{}"));
  } catch {
    return fresh();
  }
}

/** Two copies of one player's progress. The newer one wins, but nothing learned or won is lost. */
export function merge(a: Save, b: Save): Save {
  const [now, old] = a.at >= b.at ? [a, b] : [b, a];
  return {
    ...now,
    ready: a.ready || b.ready,
    xp: Math.max(a.xp, b.xp),
    stars: now.stars.map((n, i) => Math.max(n, old.stars[i] ?? 0)),
    lessons: [...new Set([...now.lessons, ...old.lessons])],
    badges: { ...now.badges, ...old.badges },
    certificates: { ...old.certificates, ...now.certificates },
    did: { ...old.did, ...now.did },
    held: { ...old.held, ...now.held, ...Object.fromEntries(Object.entries(old.held).filter(([, h]) => h.back)) },
    memory: (a.memory?.at ?? 0) >= (b.memory?.at ?? 0) ? a.memory : b.memory,
    asked: Object.fromEntries([...new Set([...Object.keys(old.asked), ...Object.keys(now.asked)])].map((l) => [l, [...new Set([...(old.asked[l] ?? []), ...(now.asked[l] ?? [])])]])),
    perfect: Math.max(a.perfect, b.perfect),
    calls: Math.max(a.calls, b.calls),
    wins: Math.max(a.wins, b.wins),
    best: Math.max(a.best, b.best),
    rivals: old.rivals.reduce(meet, now.rivals),
  };
}

/** Joins what's on this device with what's in the account of the player who logged in. */
export function join(here: Save, owner: string, saved: Partial<Save> | null): Save {
  const mine = here.owner === owner;
  // Someone else's progress on a shared device is never mixed in.
  const local = mine || !here.owner ? here : fresh();
  // A new account always picks a name, even if it already played as a guest.
  if (!saved) return { ...local, owner, ready: mine && here.ready };
  // The judges' shortcut never adds lessons to a player who hasn't done them.
  if (!mine && local.tour) return { ...fill(saved), owner, img: "" };
  const joined = merge(mine ? local : { ...local, at: -1 }, fill(saved));
  // Photos stay on the device they came from. An NFT is public, so it follows them.
  return { ...joined, owner, img: joined.nft?.image ?? (local.img.startsWith("data:") ? local.img : "") };
}
export const forget = () => localStorage.removeItem(KEY);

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
