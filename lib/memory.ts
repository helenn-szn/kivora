// What Kivo remembers: the questions a player asked him, and what he said.
// It stays on this device. If they turn on the lock, a copy that only their wallet can open goes on Walrus.
// None of it is ever saved in Kivora's own database.
export type Note = { q: string; a: string; day: string };
export type Memory = { owner: string; notes: Note[]; /** The locked file these notes already include. */ base: string; /** Whether that file has everything. */ saved: boolean };
/** Where the locked copy is: the file on Walrus, and the wallet that opens it. An empty blob means it's switched off. */
export type Locked = { blob: string; address: string; at: number };

const KEY = "kivora-memory";
const MOST = 60;
const COMMON = new Set("a an and are as at be but by can did do does for from get give go has have how i if in is it its just like make me my no not of on or so some sui tell than that the their them then there they this to up us use was we what when where which who why will with would you your explain mean means kivo please about".split(" "));
export const wordsIn = (t: string) => new Set(t.toLowerCase().match(/[a-z0-9$&]+/g)?.map((w) => (w.length > 4 ? w.replace(/s$/, "") : w)).filter((w) => !COMMON.has(w)) ?? []);

const same = (a: Note, b: Note) => a.q === b.q && a.day === b.day;
/** Adds a question and its answer. Oldest first, and the oldest go when it's full. */
export const learn = (m: Memory, n: Note): Memory => ({ ...m, saved: false, notes: [...m.notes.filter((x) => !same(x, n)), { q: n.q.slice(0, 200), a: n.a.slice(0, 300), day: n.day }].slice(-MOST) });
export const unlearn = (m: Memory, n: Note): Memory => ({ ...m, saved: false, notes: m.notes.filter((x) => !same(x, n)) });

/** Adds what was in the locked file to what's on this device. */
export function unlock(m: Memory, notes: Note[], blob: string): Memory {
  const extra = m.notes.filter((n) => !notes.some((x) => same(x, n)));
  return { ...m, base: blob, saved: !extra.length, notes: [...notes, ...extra].sort((a, b) => a.day.localeCompare(b.day)).slice(-MOST) };
}

/** What's worth reminding him of: the last two things, and the ones closest to this question. */
export function recall(m: Memory, question: string, already: string[] = []): Note[] {
  const old = m.notes.filter((n) => !already.includes(n.q));
  const asked = wordsIn(question);
  const near = old
    .slice(0, -2)
    .map((n) => ({ n, hits: [...wordsIn(`${n.q} ${n.a}`)].filter((w) => asked.has(w)).length }))
    .filter((x) => x.hits)
    .sort((a, b) => b.hits - a.hits)
    .slice(0, 3)
    .map((x) => x.n);
  return [...near, ...old.slice(-2)];
}

export const isNote = (n: unknown): n is Note => {
  const x = n as Note | null;
  return typeof x?.q === "string" && typeof x.a === "string" && /^\d{4}-\d\d-\d\d$/.test(x.day) && !!x.q.trim() && x.q.length <= 200 && x.a.length <= 300;
};
export const pack = (m: Memory) => JSON.stringify({ v: 1, notes: m.notes });
export const unpack = (text: string): Note[] => (JSON.parse(text).notes as unknown[]).filter(isNote).slice(-MOST);

/** Whether the locked copy has something this device hasn't seen. */
export const behind = (m: Memory, l?: Locked) => !!l?.blob && m.base !== l.blob;

const blank = (owner: string): Memory => ({ owner, notes: [], base: "", saved: true });
/** This player's memory on this device. Never someone else's. */
export function memoryOf(owner: string): Memory {
  try {
    const m = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return m?.owner === owner ? { ...blank(owner), ...m } : blank(owner);
  } catch {
    return blank(owner);
  }
}
export function keep(m: Memory): Memory {
  try {
    localStorage.setItem(KEY, JSON.stringify(m));
  } catch {
    // Private windows can refuse storage. He forgets when the page closes.
  }
  return m;
}
export const forgetMemory = () => localStorage.removeItem(KEY);

let busy: Promise<unknown> = Promise.resolve();
/** Locks this player's memory and puts it on Walrus. One at a time. */
export function tuck(owner: string, address: string): Promise<Locked> {
  const job = busy.catch(() => {}).then(async () => {
    const { lockAway } = await import("./vault.ts");
    const sent = pack(memoryOf(owner));
    const blob = await lockAway(address, sent);
    // They may have asked something else while it was on its way.
    const now = memoryOf(owner);
    keep({ ...now, base: blob, saved: pack(now) === sent });
    return { blob, address, at: Date.now() };
  });
  busy = job;
  return job;
}
