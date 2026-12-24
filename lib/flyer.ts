// A contest's flyer: one of our designs, or a picture the host uploaded. Drawn by components/Flyer.tsx.
import { db } from "./account.ts";
import { CONTEST_SECONDS, TOPICS, type Contest, type Topic } from "./contest.ts";

export const LOOKS = { kivo: "Lofi", trophy: "Trophy", coins: "Prize", topic: "Topic" };
export type Look = keyof typeof LOOKS;
export type Flyer = { look: Look; /** The host's own picture, small enough to keep in the database. */ image?: string };
/** Everything a design needs to draw itself. */
export type Facts = { title: string; topic: Topic; size: number; secs: number; pot: number; starts: number; ends: number; now: number; code?: string; host: string };

/** What a contest gets when nobody picked a flyer: money up front if there's a prize, or else Lofi. */
export const defaultLook = (pot: number): Look => (pot ? "coins" : "kivo");
export const IMAGE_MAX = 340000;
export const isImage = (t: unknown): t is string => typeof t === "string" && t.length <= IMAGE_MAX && /^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(t);

const clock = (t: number, zone?: string) =>
  new Date(t).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZoneName: "short", timeZone: zone });
/** When to turn up. It says the time zone, because people everywhere will read it. */
export const whenLine = (f: Pick<Facts, "starts" | "ends" | "now">, zone?: string) => (f.starts > f.now + 60000 ? `Starts ${clock(f.starts, zone)}` : `On now, closes ${clock(f.ends, zone)}`);
export const howLine = (f: Pick<Facts, "size" | "secs">) => `${f.size} questions, ${f.secs} seconds each`;
export const topicLine = (t: Topic) => (t === "all" ? "Everything about Sui" : TOPICS[t]);

/** Breaks a title into lines that fit, using the biggest size that needs no more than `most` lines. */
export function fit(text: string, width: number, most: number, sizes: number[], measure: (t: string, size: number) => number): { size: number; lines: string[] } {
  let best = { size: sizes.at(-1)!, lines: [text] };
  for (const size of sizes) {
    const lines: string[] = [];
    for (const w of text.trim().split(/\s+/)) {
      const longer = lines.length ? `${lines.at(-1)} ${w}` : w;
      if (lines.length && measure(longer, size) <= width) lines[lines.length - 1] = longer;
      else lines.push(w);
    }
    best = { size, lines };
    if (lines.length <= most && lines.every((l) => measure(l, size) <= width)) return best;
  }
  return best;
}

export const factsOf = (c: Contest, now = Date.now()): Facts => ({ title: c.title, topic: c.topic, size: c.size, secs: c.secs ?? CONTEST_SECONDS, pot: c.prizes.reduce((a, b) => a + b, 0), starts: c.starts, ends: c.ends, now, code: c.code, host: c.host.name });

/** Flyers made on this device since the page opened, and whether they were saved for everyone else to see. */
const mine = new Map<string, Flyer & { kept: boolean }>();
export async function saveFlyer(contest: string, f: Flyer) {
  mine.set(contest, { ...f, kept: false });
  const { error } = await db.rpc("flyer_set", { c: contest, look: f.look, image: f.image ?? null });
  if (!error) mine.set(contest, { ...f, kept: true });
}
/** Null when the host never picked one, or it can't be loaded. The contest still gets our default design. */
export async function getFlyer(contest: string): Promise<(Flyer & { kept: boolean }) | null> {
  if (mine.has(contest)) return mine.get(contest)!;
  const { data, error } = await db.rpc("flyer_of", { c: contest });
  if (error || !data || !(data.look in LOOKS)) return null;
  return { look: data.look, kept: true, ...(isImage(data.image) && { image: data.image }) };
}
