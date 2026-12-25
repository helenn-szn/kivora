// Lofi's voice for calls. It uses the voice built into the player's phone or
// browser, so it's free and nothing is sent to us.

/** Some words need spelling differently to be said correctly. */
export const speakable = (t: string) =>
  t
    .replace(/\bSui\b|\bSUI\b/g, "Swee")
    .replace(/\bSuiscan\b/g, "Swee scan")
    .replace(/\bzkLogin\b/g, "Z K login")
    .replace(/\bPTB(s?)\b/g, "P T B$1")
    .replace(/\bNFT\b/g, "N F T")
    .replace(/\bWAL\b/g, "wall")
    .replace(/\bMIST\b/g, "mist")
    .replace(/\bUID\b/g, "U I D")
    .replace(/\bu64\b/g, "u 64")
    .replace(/\b0x6\b/g, "zero x six")
    .replace(/\bctx\.sender\(\)/g, "Context sender")
    .replace(/\btransfer::/g, "")
    .replace(/&mut\b/g, "ampersand mute")
    .replace(/&/g, "ampersand")
    .replace(/\bassert!/g, "assert")
    .replace(/_/g, " ")
    .replace(/["“”()]/g, "");

/** Short pieces keep some browsers from cutting off long speech. */
export const sentences = (t: string) => t.match(/.+?[.!?…]+["”)]*(?=\s+["“]?[A-Z0-9]|$)|.+$/g)?.map((s) => s.trim()).filter(Boolean) ?? [];

const LETTERS: Record<string, number> = { a: 0, ay: 0, hey: 0, one: 0, first: 0, b: 1, be: 1, bee: 1, two: 1, second: 1, c: 2, see: 2, sea: 2, three: 2, third: 2, d: 3, dee: 3, the: 3, four: 3, fourth: 3 };
const plain = (t: string) => t.toLowerCase().replace(/(\d),(?=\d)/g, "$1").replace(/['’]/g, "").replace(/[^a-z0-9$. ]/g, " ").replace(/\.(?!\d)/g, " ").split(/\s+/).filter(Boolean);

/** Works out which option somebody said, by letter or by its words. -1 means unsure. */
export function matchAnswer(heard: string, options: string[]): number {
  const said = plain(heard);
  if (!said.length) return -1;
  if (options.length === 2 && options[0] === "True") {
    const yes = said.some((w) => ["true", "yes", "yeah", "correct", "right"].includes(w));
    const no = said.some((w) => ["false", "no", "nope", "wrong", "fals"].includes(w));
    return yes === no ? -1 : yes ? 0 : 1;
  }
  const core = said.filter((w) => !["option", "answer", "letter", "number", "is", "its", "uh", "um", "erm"].includes(w));
  if (core.length === 1 && core[0] in LETTERS && LETTERS[core[0]] < options.length) return LETTERS[core[0]];
  const marks = options.map((o) => {
    const words = new Set(plain(o));
    const shared = [...words].filter((w) => said.includes(w)).length;
    // How much of the option was said, then how much of what was said belongs to it.
    return shared / words.size + shared / said.length / 100;
  });
  const best = Math.max(...marks);
  return best >= 0.5 && marks.filter((m) => m === best).length === 1 ? marks.indexOf(best) : -1;
}

/** Whether they're asking something rather than answering. Speech has no question marks, so the first words decide. */
export const isQuestion = (t: string) => /\?\s*$/.test(t) || /^(so |but |and |wait |hold on |sorry |kivo )*(what|why|how|when|where|who|which|can (you|i|we)|could (you|i)|do (you|i|we)|does|is (it|that|this|there)|are (you|there|they)|explain|give me|tell me|say (it|that)|repeat|help|just tell|i don'?t (get|understand))\b/i.test(t.trim());

export const canSpeak = () => typeof speechSynthesis !== "undefined";
export const englishVoices = () => (canSpeak() ? speechSynthesis.getVoices().filter((v) => v.lang.startsWith("en")) : []);

/**
 * Lofi's own voice, in public/voice. Each recording is a whole passage, so it plays without a break, and the index says when
 * each of its lines starts. A recording's file name is worked out from its words.
 */
export function voiceFile(lines: string[]): string {
  let h = 0x811c9dc5;
  for (const c of lines.join("|").toLowerCase()) h = Math.imul(h ^ (c.charCodeAt(0) & 255), 0x01000193) >>> 0;
  return h.toString(16).padStart(8, "0");
}
export type VoiceIndex = Record<string, number[]>;
let index: VoiceIndex | null = null;
let finding: Promise<void> | null = null;
/** Finds out what was recorded. */
export function findRecorded(): Promise<void> {
  return (finding ??= fetch("/voice/index.json")
    .then(async (r) => void (index = (await r.json()) as VoiceIndex))
    .catch(() => void (finding = null)));
}

/** A passage he can say in his own voice: where it starts and ends in the lines he was given, and when each line begins. */
export type Clip = { from: number; to: number; file: string; at: number[] };
/** The longest recording that covers this line and fits the lines around it. */
export function clipAt(lines: string[], i: number, have: VoiceIndex | null = index): Clip | null {
  if (!have) return null;
  for (let size = lines.length; size > 0; size--)
    for (let from = Math.max(0, i - size + 1); from <= i && from + size <= lines.length; from++) {
      const file = voiceFile(lines.slice(from, from + size));
      if (have[file]) return { from, to: from + size, file, at: have[file] };
    }
  return null;
}

let player: HTMLAudioElement | null = null;
/** Goes up each time something new plays, so an older passage knows it's over. */
let turn = 0;
const loaded = new Map<string, Promise<string>>();
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** Downloads a passage. A bad connection gets three tries. */
const load = (file: string) => {
  let got = loaded.get(file);
  if (!got) {
    got = (async () => {
      for (let go = 1; ; go++) {
        try {
          const r = await fetch(`/voice/${file}.mp3`);
          if (r.ok) return URL.createObjectURL(await r.blob());
          if (r.status === 404) throw new Error("gone");
        } catch (e) {
          if (go === 3) throw e;
        }
        await wait(500 * go);
      }
    })();
    got.catch(() => loaded.delete(file));
    loaded.set(file, got);
  }
  return got;
};
/** Downloads passages before he needs them, one after the other, so the one he needs now isn't slowed down. */
export async function warmUp(passages: string[][]) {
  await findRecorded();
  for (const p of passages) {
    const file = voiceFile(p);
    if (index?.[file]) await load(file).catch(() => {});
  }
}

/** Plays a sound from a certain second, and reports as each line begins. False means it couldn't be played. */
async function play(src: Promise<string>, at: (length: number) => number[], first: number, onLine: (n: number) => void): Promise<boolean> {
  const me = ++turn;
  const el = (player ??= new Audio());
  el.pause();
  try {
    const url = await src;
    if (turn !== me) return true;
    el.src = url;
    await new Promise<void>((ok, no) => {
      if (el.readyState > 0) return ok();
      el.addEventListener("loadedmetadata", () => ok(), { once: true });
      el.addEventListener("error", () => no(new Error("bad sound")), { once: true });
    });
    if (turn !== me) return true;
    const starts = at(el.duration);
    if (first) el.currentTime = Math.max(0, starts[first] - 0.05);
    await el.play();
    let line = first;
    // The clock is read instead of trusting events, because a late event from the last passage could end this one.
    while (turn === me && !el.ended) {
      while (line + 1 < starts.length && el.currentTime >= starts[line + 1] - 0.04) onLine(++line);
      await wait(40);
    }
    return true;
  } catch {
    return turn !== me;
  }
}
/** Stops his own voice. */
export function quiet() {
  turn++;
  player?.pause();
}
/** Plays a recorded passage, from the given line on. */
export const playClip = (c: Clip, line: number, onLine: (line: number) => void) => play(load(c.file), () => c.at, line - c.from, (n) => onLine(c.from + n));

let noLive = false;
/** A live answer, and the note that lets his own voice read it. */
export type Answer = { said: string; note: string };
let last: { note: string; src: Promise<string> } | null = null;
/** Reads out a live answer in his own voice, in one go. Nobody timed these lines, so the captions go by their length. */
export async function playAnswer({ said, note }: Answer, line: number, lines: string[], onLine: (line: number) => void): Promise<boolean> {
  if (noLive) return false;
  if (last?.note !== note) last?.src.then((u) => URL.revokeObjectURL(u)).catch(() => {});
  // Kept until the next answer, so pausing and going on doesn't pay for it twice.
  const src = last?.note === note ? last.src : fetch("/api/voice", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ said, note, line: said }), signal: AbortSignal.timeout(12000) }).then(async (r) => {
    // Out of credits, or not set up. There's no point asking again on this visit.
    if (r.status === 503) noLive = true;
    if (!r.ok) throw new Error("no voice");
    return URL.createObjectURL(await r.blob());
  });
  last = { note, src };
  const all = lines.reduce((n, l) => n + l.length + 6, 0);
  const starts = (length: number) => lines.map((_, i) => (lines.slice(0, i).reduce((n, l) => n + l.length + 6, 0) / all) * length);
  const ok = await play(src, starts, line, onLine);
  if (!ok) last = null;
  return ok;
}
// The shortest possible sound with nothing in it.
const NOTHING = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";

/** Phones only let a page talk after a tap, so this runs inside the tap that starts a call. */
export function wakeVoice() {
  void findRecorded();
  player ??= new Audio();
  player.src = NOTHING;
  player.play().catch(() => {});
  if (!canSpeak()) return;
  const u = new SpeechSynthesisUtterance(" ");
  u.volume = 0;
  speechSynthesis.speak(u);
}

export type Tone = "talk" | "yell";

export type Line = { text: string; tone: Tone };
/** One caption at a time. Very short sentences join the next one, so the words on screen don't flicker. */
export const talk = (text: string, tone: Tone = "talk"): Line[] => {
  const lines: string[] = [];
  let short = "";
  for (const t of sentences(text)) {
    short = short ? `${short} ${t}` : t;
    if (short.length < 22) continue;
    lines.push(short);
    short = "";
  }
  if (short) lines.push(short);
  return lines.map((t) => ({ text: t, tone }));
};

/** Says one sentence. It finishes on time even when the browser has no voice, so captions keep moving. */
export function sayOne(text: string, tone: Tone, voiceName: string, silent: boolean): { done: Promise<void>; stop: () => void } {
  const reading = 700 + text.length * 58;
  let finish = () => {};
  const done = new Promise<void>((r) => (finish = r));
  const voices = englishVoices();
  let timer: ReturnType<typeof setTimeout>;
  if (silent || !voices.length) {
    timer = setTimeout(finish, reading);
    return { done, stop: () => (clearTimeout(timer), finish()) };
  }
  const u = new SpeechSynthesisUtterance(speakable(text));
  u.voice = voices.find((v) => v.name === voiceName) ?? voices.find((v) => /daniel|david|arthur|male|george|guy|ryan/i.test(v.name) && !/female/i.test(v.name)) ?? voices[0];
  u.lang = u.voice.lang;
  // He's a very big yeti, so he's deep. Shouting is louder and faster, but never squeaky.
  [u.rate, u.pitch, u.volume] = tone === "yell" ? [1.2, 0.95, 1] : [0.98, 0.5, 0.75];
  u.onend = u.onerror = () => (clearTimeout(timer), finish());
  // Some browsers forget to say they've finished.
  timer = setTimeout(finish, reading * 2.5 + 3000);
  speechSynthesis.speak(u);
  return {
    done,
    stop: () => {
      clearTimeout(timer);
      u.onend = u.onerror = null;
      speechSynthesis.cancel();
      finish();
    },
  };
}

type Listener = { start: () => void; abort: () => void; lang: string; interimResults: boolean; maxAlternatives: number; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null };

/** Listens for one answer. Returns null when this browser can't listen. */
export function listen(onHeard: (guesses: string[]) => void, onStop: (problem: string) => void): (() => void) | null {
  const w = window as unknown as Record<string, (new () => Listener) | undefined>;
  const Maker = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Maker) return null;
  const r = new Maker();
  r.lang = "en-US";
  r.interimResults = false;
  r.maxAlternatives = 4;
  let problem = "";
  r.onresult = (e) => onHeard(Array.from(e.results[0], (a) => a.transcript));
  r.onerror = (e) => (problem = e.error);
  r.onend = () => onStop(problem);
  try {
    r.start();
  } catch {
    return null;
  }
  return () => {
    r.onresult = r.onend = r.onerror = null;
    r.abort();
  };
}
export const canListen = () => typeof window !== "undefined" && ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);
