"use client";
import { useEffect, useRef, useState } from "react";
import { KIVO, type Mood } from "@/lib/fish.ts";
import { LEVELS, RIGHT as WELL_DONE } from "@/lib/roasts.ts";
import { Brand, FishPic, Icon } from "./bits.tsx";

type Props = { onTry: (call: boolean) => void; onForm: (login: boolean) => void };

// One question about something that costs people real money. Each answer has a line for every roast level.
const ANSWERS: { text: string; lines: string[] }[] = [
  { text: "Sign it. The 40 SUI is a deposit", lines: ["A deposit. To a stranger. Interesting.", "A deposit? For FREE money?", "Deposit, my ass. It's gone, damn it!"] },
  { text: "Reject it", lines: WELL_DONE.map((l) => l[0]) },
  { text: "Sign it, and cancel if nothing comes", lines: ["There's no cancel. That's the point.", "Cancel it? With WHAT?", "There is no damn cancel!"] },
];
const RIGHT = 1;
const POKES = ["Hands off.", "Do that again. I dare you.", "I'm telling the validators.", "This is how you spend your day?"];

const clamp = (n: number) => Math.min(1, Math.max(0, n));
/** Eases in and out, so nothing starts or stops with a jerk. */
const ease = (n: number) => n * n * (3 - 2 * n);
const between = (p: number, from: number, to: number) => ease(clamp((p - from) / (to - from)));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * The first thing visitors see. Kivo is a pufferfish, so scrolling puffs him up until he fills the screen.
 * Then he steps aside and asks them a question. With motion turned off, it's all simply there.
 */
export function Hero({ onTry, onForm }: Props) {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [act, setAct] = useState(0);
  const [still, setStill] = useState(false);
  const [pokes, setPokes] = useState(0);
  const [level, setLevel] = useState(1);
  const [picked, setPicked] = useState(-1);

  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    if (calm.matches) {
      setStill(true);
      setAct(3);
      return;
    }
    let frame = 0;
    const draw = () => {
      frame = 0;
      const [t, s] = [track.current, stage.current];
      if (!t || !s) return;
      const [w, h] = [s.clientWidth, s.clientHeight];
      const p = clamp(-t.getBoundingClientRect().top / (t.offsetHeight - h));
      const wide = w >= 960;
      const out = between(p, 0.02, 0.22); // the headline leaves
      const puff = between(p, 0.05, 0.44); // he grows into the middle
      const aside = between(p, 0.62, 0.86); // and steps aside for the question
      // How big he is at first. Everything else is measured against it.
      const size = wide ? Math.min(h * 0.82, w * 0.46) : Math.min(w * 0.94, h * 0.5);
      const from = wide ? { x: w / 2, y: h * 0.465 + size / 2, k: 1 } : { x: w / 2, y: h * 0.585 + size / 2, k: 1 };
      const big = { x: w / 2, y: h * 0.49, k: Math.max(w, h * 0.9) / size * (wide ? 0.62 : 1.02) };
      const to = wide ? { x: Math.max(w * 0.27, w / 2 - 330), y: h * 0.46, k: 0.74 } : { x: 84, y: 146, k: 148 / size };
      const at = (k: "x" | "y" | "k") => mix(mix(from[k], big[k], puff), to[k], aside);
      const set = (n: string, v: string | number) => s.style.setProperty(n, String(v));
      // Drawn at his biggest and only ever scaled down, so he stays sharp and it stays smooth.
      set("--size", `${size * big.k}px`);
      set("--kx", `${at("x")}px`);
      set("--ky", `${at("y")}px`);
      set("--kk", (at("k") / big.k).toFixed(4));
      set("--out", out.toFixed(3));
      set("--in", between(p, 0.7, 0.92).toFixed(3));
      set("--say", (1 - between(p, 0.6, 0.68)).toFixed(3));
      // Four stripes flare up one after another while he shouts, and drop away again.
      for (let i = 0; i < 4; i++) {
        set(`--u${i}`, between(p, 0.27 + i * 0.035, 0.4 + i * 0.035).toFixed(3));
        set(`--d${i}`, between(p, 0.58 + i * 0.03, 0.7 + i * 0.03).toFixed(3));
      }
      setAct(p < 0.16 ? 0 : p < 0.36 ? 1 : p < 0.66 ? 2 : 3);
    };
    const soon = () => (frame ||= requestAnimationFrame(draw));
    draw();
    addEventListener("scroll", soon, { passive: true });
    addEventListener("resize", soon);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", soon);
      removeEventListener("resize", soon);
    };
  }, []);

  /** His eyes follow the pointer. */
  const look = (e: React.PointerEvent) => {
    const s = stage.current;
    const k = s?.querySelector(".hx-kivo")?.getBoundingClientRect();
    if (!s || !k) return;
    const [x, y] = [e.clientX - (k.left + k.width / 2), e.clientY - (k.top + k.height * 0.47)];
    const far = Math.max(1, Math.hypot(x, y));
    const reach = Math.min(1, far / 160) * 6;
    s.style.setProperty("--ex", `${((x / far) * reach).toFixed(1)}px`);
    s.style.setProperty("--ey", `${((y / far) * reach * 0.7).toFixed(1)}px`);
  };

  const done = picked >= 0;
  const right = picked === RIGHT;
  const mood: Mood = act === 2 ? "shout" : act < 3 ? "smug" : !done ? "smug" : right ? "flat" : "shout";
  const caption = act === 2 ? "SIT DOWN." : pokes ? POKES[(pokes - 1) % POKES.length] : act === 1 ? "You're skimming." : "Go on. Scroll.";
  const reply = done ? ANSWERS[picked].lines[level] : pokes && act === 3 ? POKES[(pokes - 1) % POKES.length] : "Let's see what I'm working with.";
  const asking = act === 3;

  return (
    <section ref={track} className={still ? "hx still" : "hx"} aria-label="Meet Kivo">
      <div ref={stage} className="hx-stage main" onPointerMove={look}>
        <span className="hx-bars" aria-hidden="true"><i /><i /><i /><i /></span>
        <nav className="lp-nav" aria-label="Main">
          <Brand />
          <button className="lp-log" onClick={() => onForm(true)}>Log in</button>
          <button className="btn light" onClick={() => onForm(false)}>Sign up</button>
        </nav>

        <div className="hx-head" inert={!still && act > 1}>
          <h1>Learn Sui from a teacher who talks back</h1>
          <p>Kivo teaches you out loud, quizzes you, and has opinions.</p>
          <div className="tryit">
            <button className="btn light" onClick={() => onTry(true)}><Icon name="mic" />Try a class now</button>
            <button className="btn ghosty" onClick={() => onTry(false)}><Icon name="book" />Read a lesson</button>
          </div>
        </div>

        <button className="hx-kivo" aria-label="Poke Kivo" onClick={() => { setPokes(pokes + 1); setPicked(-1); }}>
          <span key={`${pokes}${mood}${picked}`} className={pokes || done || act === 2 ? "puff" : ""}><FishPic fish={KIVO} mood={mood} /></span>
        </button>
        <p className={act === 2 ? "hx-cap loud" : "hx-cap"} aria-hidden="true">{caption}</p>

        <div className="hx-ask" inert={!asking}>
          <p className={`hx-reply ${!done ? "" : right ? "won" : "lost"}`} aria-live="polite">{reply}</p>
          <div className="hx-card" role="group" aria-label="Try one question">
            <h2>A site offers you 500 free SUI. Your wallet shows 40 SUI leaving. What do you do?</h2>
            <div className="opts one">
              {ANSWERS.map((a, i) => <button key={a.text} aria-pressed={picked === i} className={done && i === RIGHT ? "yes" : picked === i ? "no" : ""} onClick={() => setPicked(i)}>{a.text}</button>)}
            </div>
            <p className="hx-why">{done ? "Your wallet shows what will really happen. The site shows what it wants you to believe." : ""}</p>
            <div className="lp-level">
              <span id="lp-level">How rude is he?</span>
              <div className="seg" role="group" aria-labelledby="lp-level">{LEVELS.map((l, i) => <button key={l} aria-pressed={level === i} onClick={() => setLevel(i)}>{i === 2 ? "Swears" : l}</button>)}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Tells CSS how far things have scrolled: --s goes from 0 to 1 as something with data-scroll comes up the screen,
 * and --v from 0 to 1 over its whole trip. A data-pin section holds still while --p goes from 0 to 1, and data-at says
 * which of its turns is showing. A data-run row inside it moves sideways by --run pixels. Without this, everything is simply finished.
 */
export function useScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const draw = () => {
      frame = 0;
      const h = innerHeight;
      for (const el of document.querySelectorAll<HTMLElement>("[data-scroll]")) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > h + 400) continue;
        el.style.setProperty("--s", clamp((h - r.top) / (h * 0.62)).toFixed(3));
        el.style.setProperty("--v", clamp((h - r.top) / (h + r.height)).toFixed(3));
      }
      for (const el of document.querySelectorAll<HTMLElement>("[data-pin]")) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -h || r.top > h * 2) continue;
        const p = clamp(-r.top / Math.max(1, r.height - h));
        const turns = Number(el.dataset.pin);
        el.style.setProperty("--p", p.toFixed(4));
        el.dataset.at = String(Math.min(turns - 1, Math.floor(p * turns)));
      }
    };
    /** How far a sideways row has to travel. Its section is made that much taller, so it moves at the speed of the scroll. */
    const measure = () => {
      for (const el of document.querySelectorAll<HTMLElement>("[data-run]")) {
        el.closest<HTMLElement>("[data-pin]")?.style.setProperty("--run", `${Math.max(0, el.scrollWidth - el.clientWidth)}px`);
      }
      soon();
    };
    const soon = () => (frame ||= requestAnimationFrame(draw));
    for (const el of document.querySelectorAll<HTMLElement>("[data-scroll]")) el.style.setProperty("--s", "0");
    measure();
    draw();
    addEventListener("scroll", soon, { passive: true });
    addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", soon);
      removeEventListener("resize", measure);
    };
  }, []);
}
