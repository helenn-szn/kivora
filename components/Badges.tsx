"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BADGES, type Badge } from "@/lib/badges.ts";
import type { Save } from "@/lib/save.ts";
import { Icon } from "./bits.tsx";
import { Pop } from "./Pop.tsx";

const pic = (b: Badge) => `/badges/${b.id}.webp`;
const spin = (b: Badge) => `/badges/${b.id}-spin.webp`;

// The badges are 3D models, drawn by art/badges.py.
export const Sticker = ({ badge, on }: { badge: Badge; on: boolean }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={pic(badge)} width={480} height={480} alt="" draggable={false} className={on ? "sticker" : "sticker off"} style={{ "--glow": badge.colors[0] } as CSSProperties} />
);

/** The big badge. It turns to face you, frame by frame, then settles on the sharp picture. */
function Medal({ badge }: { badge: Badge }) {
  const [now, setNow] = useState<"wait" | "spin" | "still">("wait");
  useEffect(() => {
    let live = true;
    const still = () => live && setNow((n) => (n === "wait" ? "still" : n));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      still();
      return;
    }
    // On a slow connection, don't keep them waiting for the spin.
    const late = setTimeout(still, 700);
    const img = new Image();
    img.src = spin(badge);
    img.decode().then(() => live && setNow((n) => (n === "wait" ? "spin" : n)), still);
    return () => {
      live = false;
      clearTimeout(late);
    };
  }, [badge]);
  return (
    <div className={`medal ${now}`} style={{ "--pic": `url(${pic(badge)})`, "--spin": `url(${spin(badge)})` } as CSSProperties}>
      <i className="halo" />
      <div>
        <Sticker badge={badge} on />
        <i className="gleam" />
        {now === "spin" && <i className="turn" onAnimationEnd={(e) => e.animationName === "turn-y" && setNow("still")} />}
      </div>
    </div>
  );
}

const dayOf = (d: string) => new Date(d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

export function BadgeCard({ save }: { save: Save }) {
  const [open, setOpen] = useState<number | null>(null);
  const got = BADGES.filter((b) => save.badges[b.id]).length;
  return (
    <section className="card">
      <div className="chead">
        <h2>Badges</h2>
        <span className="mute">{got} of {BADGES.length} earned</span>
      </div>
      <div className="meter green"><i style={{ width: `${(got / BADGES.length) * 100}%` }} /></div>
      <div className="stickers">
        {BADGES.map((b, i) => (
          <button key={b.id} onClick={() => setOpen(i)} aria-label={`${b.name}, ${save.badges[b.id] ? "earned" : "not earned yet"}`}>
            <Sticker badge={b} on={!!save.badges[b.id]} />
            <span>{b.name}</span>
          </button>
        ))}
      </div>
      {open !== null && <BadgeSheet save={save} at={open} onMove={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}

function BadgeSheet({ save, at, onMove, onClose }: { save: Save; at: number; onMove: (i: number) => void; onClose: () => void }) {
  const n = BADGES.length;
  const b = BADGES[at];
  const day = save.badges[b.id];
  const [way, setWay] = useState(1);
  const from = useRef(0);
  const turn = (step: number) => {
    setWay(step);
    onMove((at + step + n) % n);
  };
  const side = (step: number) => BADGES[(at + step + n) % n];
  return (
    <Pop label="Badges" className={day ? "badgebox got" : "badgebox"} style={{ "--c1": b.colors[0], "--c2": b.colors[1], "--way": way } as CSSProperties} onClose={onClose}>
      {(close) => (
        <>
          <div className="show" onPointerDown={(e) => (from.current = e.clientX)} onPointerUp={(e) => { const d = e.clientX - from.current; if (Math.abs(d) > 40) turn(d < 0 ? 1 : -1); }}>
            {day && <span key={b.id} className="bits">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ "--a": `${i * 25.7}deg`, "--d": `${(i % 4) * 0.06}s` } as CSSProperties} />)}</span>}
            <button className="near" aria-label={`Previous: ${side(-1).name}`} onClick={() => turn(-1)}><Sticker badge={side(-1)} on /></button>
            <Medal key={b.id} badge={b} />
            <button className="near" aria-label={`Next: ${side(1).name}`} onClick={() => turn(1)}><Sticker badge={side(1)} on /></button>
          </div>
          <div className="dots" aria-hidden="true">{BADGES.map((x, i) => <i key={x.id} className={i === at ? "on" : ""} />)}</div>
          <div key={b.id} className="btext" aria-live="polite">
            <h2>{b.name}</h2>
            <p>{day ? b.about : b.how}</p>
            <span className={day ? "earned" : "earned no"}>{day ? <Icon name="tick" /> : <Icon name="lock" />}{day ? `Earned ${dayOf(day)}` : "Not earned yet"}</span>
          </div>
          <button className="btn ink" onClick={close}>Done</button>
        </>
      )}
    </Pop>
  );
}
