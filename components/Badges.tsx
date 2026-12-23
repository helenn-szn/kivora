"use client";
import { useRef, useState, type CSSProperties } from "react";
import { BADGES, type Badge, type BadgeIcon } from "@/lib/badges.ts";
import type { Save } from "@/lib/save.ts";
import { Icon } from "./bits.tsx";
import { Pop } from "./Pop.tsx";

// A plain six-sided medal.
const MEDAL = "M50 8 86 29v42L50 92 14 71V29Z";

const ICONS: Record<BadgeIcon, string> = {
  book: "M3 5c3-1 6-.6 9 1.300 3-1.900 6-2.300 9-1.300v14c-3-1-6-.6-9 1.300-3-1.900-6-2.300-9-1.300ZM12 6.300v14",
  star: "M12 2.500l2.900 6 6.600.9-4.800 4.600 1.200 6.500-5.900-3.200-5.900 3.200 1.200-6.500L2.500 9.400l6.600-.9Z",
  phone: "M12 4L2.500 8.500 12 13l9.500-4.500ZM6 10.500V16c3.500 2.800 8.500 2.800 12 0v-5.500M21.500 8.500V15",
  flame: "M12 2c1 4.500 6 6.500 6 12a6 6 0 0 1-12 0c0-2.800 1.400-4.600 2.800-6 0 1.900.7 2.800 1.700 3.300C10.200 7.600 10.200 4.700 12 2Z",
  flag: "M6 21V3.500M6 4.500h12l-3 4 3 4H6",
  swords: "M4 4l10.500 10.500M20 4L9.500 14.500M4 15l5 5M20 15l-5 5M6.500 17.500L4 20M17.500 17.500L20 20",
  layers: "M12 3l9 5-9 5-9-5ZM3.500 12.500L12 17l8.500-4.500M3.500 17L12 21.500 20.500 17",
  crown: "M3 8l4.500 4L12 5l4.500 7L21 8l-2 10.500H5Z",
  code: "M8.500 6.500L3 12l5.500 5.500M15.500 6.500L21 12l-5.500 5.500",
};

export function Sticker({ badge, on }: { badge: Badge; on: boolean }) {
  return (
    <svg viewBox="0 0 100 100" className={on ? "sticker" : "sticker off"} aria-hidden="true">
      <defs>
        <linearGradient id={`b-${badge.id}`} x1="0" y1="0" x2=".6" y2="1"><stop stopColor={badge.colors[0]} /><stop offset="1" stopColor={badge.colors[1]} /></linearGradient>
      </defs>
      <path d={MEDAL} fill={`url(#b-${badge.id})`} stroke={`url(#b-${badge.id})`} strokeWidth="10" strokeLinejoin="round" />
      <path d={MEDAL} transform="translate(9 9) scale(.82)" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="2.500" strokeLinejoin="round" />
      <path d={ICONS[badge.icon]} transform="translate(30.800 30.800) scale(1.600)" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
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
    <Pop label="Badges" className="badgebox" style={{ "--c1": b.colors[0], "--c2": b.colors[1], "--way": way } as CSSProperties} onClose={onClose}>
      {(close) => (
        <>
          <div className="show" onPointerDown={(e) => (from.current = e.clientX)} onPointerUp={(e) => { const d = e.clientX - from.current; if (Math.abs(d) > 40) turn(d < 0 ? 1 : -1); }}>
            <i className="rays" />
            {day && <span key={b.id} className="bits">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ "--a": `${i * 25.7}deg`, "--d": `${(i % 4) * 0.06}s` } as CSSProperties} />)}</span>}
            <button className="near" aria-label={`Previous: ${side(-1).name}`} onClick={() => turn(-1)}><Sticker badge={side(-1)} on /></button>
            <div key={b.id} className="medal"><div><Sticker badge={b} on /><i className="gleam" /></div></div>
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
