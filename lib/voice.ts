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

/** Lofi's own voice, recorded one line at a time in public/voice. A line's file name is worked out from its words. */
export function voiceFile(text: string): string {
  let h = 0x811c9dc5;
  for (const c of text.toLowerCase()) h = Math.imul(h ^ (c.charCodeAt(0) & 255), 0x01000193) >>> 0;
  return h.toString(16).padStart(8, "0");
}
let recorded: Set<string> | null = null;
let finding: Promise<void> | null = null;
let player: HTMLAudioElement | null = null;
const loaded = new Map<string, Promise<string>>();
/** Finds out which lines were recorded. If that fails, he uses the browser's voice. */
export function findRecorded(): Promise<void> {
  return (finding ??= fetch("/voice/index.json")
    .then(async (r) => void (recorded = new Set((await r.json()) as string[])))
    .catch(() => void (finding = null)));
}
/** The recordings for a line, or nothing if any part is missing. An option like "B. Ada's coin." is the letter, then the words. */
export function partsOf(text: string, have: { has: (f: string) => boolean } | null): string[] | null {
  if (!have) return null;
  const [, letter, rest] = text.match(/^([A-D]\.) (.+)$/s) ?? [];
  for (const files of [[voiceFile(text)], ...(letter ? [[voiceFile(letter), voiceFile(rest)]] : [])]) if (files.every((f) => have.has(f))) return files;
  return null;
}
/** The live answer he's giving now. Its lines are made on the spot, as long as there are credits. */
let live: { said: string; note: string } | null = null;
let noLive = false;
const flat = (t: string) => t.replace(/\s+/g, " ").trim();
export function liveAnswer(said: string, note?: string) {
  live = note && !noLive ? { said, note } : null;
}
const LIVE = "live:";
/** Where this line's sound comes from: a recording, the live answer, or nowhere. */
const soundFor = (text: string) => partsOf(text, recorded) ?? (live && !noLive && flat(live.said).includes(flat(text)) ? [LIVE + text] : null);
const fetchLive = async (line: string) => {
  const r = await fetch("/api/voice", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...live, line }), signal: AbortSignal.timeout(7000) });
  // Out of credits, or not set up. There's no point asking again on this visit.
  if (r.status === 503) noLive = true;
  return r;
};
const load = (file: string) => {
  let got = loaded.get(file);
  if (!got) {
    got = (file.startsWith(LIVE) ? fetchLive(file.slice(LIVE.length)) : fetch(`/voice/${file}.mp3`)).then(async (r) => (r.ok ? URL.createObjectURL(await r.blob()) : Promise.reject()));
    got.catch(() => loaded.delete(file));
    loaded.set(file, got);
  }
  return got;
};
/** Fetches lines he's about to say, so there's no gap before them. */
export function warmUp(lines: string[]) {
  for (const l of lines) for (const f of soundFor(l) ?? []) load(f).catch(() => {});
}
/** Plays recordings one after the other. False means they couldn't be played. */
async function playFiles(files: string[], alive: () => boolean): Promise<boolean> {
  const el = (player ??= new Audio());
  try {
    for (const f of files) {
      const src = await load(f);
      if (!alive()) return true;
      el.src = src;
      const over = new Promise<void>((r, no) => ((el.onended = () => r()), (el.onpause = () => r()), (el.onerror = no)));
      await el.play();
      if (!alive()) return el.pause(), true;
      await over;
      if (!alive()) return true;
    }
    return true;
  } catch {
    return !alive();
  }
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

/** Says one line in Lofi's own voice if it was recorded or belongs to a live answer, or in the browser's voice if it wasn't. */
export function sayLofi(text: string, tone: Tone, voiceName: string, silent: boolean): { done: Promise<void>; stop: () => void } {
  const files = silent ? null : soundFor(text);
  if (!files) return sayOne(text, tone, voiceName, silent);
  let going = true;
  let stopOther = () => {};
  const done = playFiles(files, () => going).then((played) => {
    if (played || !going) return;
    const other = sayOne(text, tone, voiceName, silent);
    stopOther = other.stop;
    return other.done;
  });
  return { done, stop: () => ((going = false), player?.pause(), stopOther()) };
}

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
