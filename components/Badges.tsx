"use client";
import { useEffect, useRef, useState } from "react";
import { BADGES, type Badge, type BadgeIcon } from "@/lib/badges.ts";
import type { Save } from "@/lib/save.ts";
import { Icon } from "./bits.tsx";

// A wavy sticker edge: a circle whose radius ripples as it goes round.
const wave = (r: number, bumps: number, depth: number) => {
  const points = Array.from({ length: 121 }, (_, i) => {
    const a = (i / 120) * Math.PI * 2;
    const d = r + Math.cos(a * bumps) * depth;
    return `${(50 + Math.cos(a) * d).toFixed(1)} ${(50 + Math.sin(a) * d).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
};
const EDGE = wave(42, 11, 3.2);
const FACE = wave(35.5, 11, 2.6);

const ICONS: Record<BadgeIcon, string> = {
  book: "M3 5c3-1 6-.6 9 1.300 3-1.900 6-2.300 9-1.300v14c-3-1-6-.6-9 1.300-3-1.900-6-2.300-9-1.300ZM12 6.300v14",
  star: "M12 2.500l2.900 6 6.600.9-4.800 4.600 1.200 6.500-5.900-3.200-5.900 3.200 1.200-6.500L2.500 9.400l6.600-.9Z",
  phone: "M6.500 3h3l1.700 4.700-2.200 1.700a12 12 0 0 0 5.600 5.600l1.700-2.200L21 14.500v3a3.500 3.500 0 0 1-3.800 3.500A16 16 0 0 1 3 6.800 3.500 3.500 0 0 1 6.500 3Z",
  flame: "M12 2c1 4.500 6 6.500 6 12a6 6 0 0 1-12 0c0-2.800 1.400-4.600 2.800-6 0 1.900.7 2.800 1.700 3.300C10.200 7.600 10.200 4.700 12 2Z",
  flag: "M6 21V3.500M6 4.500h12l-3 4 3 4H6",
  swords: "M4 4l10.500 10.500M20 4L9.500 14.500M4 15l5 5M20 15l-5 5M6.500 17.500L4 20M17.500 17.500L20 20",
  layers: "M12 3l9 5-9 5-9-5ZM3.500 12.500L12 17l8.500-4.500M3.500 17L12 21.500 20.500 17",
  crown: "M3 8l4.500 4L12 5l4.500 7L21 8l-2 10.500H5Z",
  code: "M8.500 6.500L3 12l5.500 5.500M15.500 6.500L21 12l-5.500 5.500",
};

export function Sticker({ badge, on }: { badge: Badge; on: boolean }) {
  const id = `b-${badge.id}`;
  return (
    <svg viewBox="0 0 100 104" className={on ? "sticker" : "sticker off"} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2=".5" y2="1"><stop stopColor={badge.colors[0]} /><stop offset="1" stopColor={badge.colors[1]} /></linearGradient>
      </defs>
      <path d={EDGE} fill="#0000001f" transform="translate(0 3.500)" />
      <path d={EDGE} fill="#fff" />
      <path d={FACE} fill={on ? `url(#${id})` : "#d5d8df"} />
      {on && <path d="M24 38a29 29 0 0 1 25-17c5 0 4 5-1 6-9 1.500-14 6-17 13-2 4-8 3-7-2Z" fill="#fff" opacity=".35" />}
      <path d={ICONS[badge.icon]} transform="translate(30.800 31) scale(1.600)" fill="none" stroke={on ? "#fff" : "#9297a5"} strokeWidth="2.300" strokeLinecap="round" strokeLinejoin="round" />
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
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => box.current?.showModal(), []);
  const n = BADGES.length;
  const b = BADGES[at];
  const day = save.badges[b.id];
  const side = (step: number) => (at + step + n) % n;
  return (
    <dialog ref={box} className="sheet" aria-label="Badges" onClose={onClose} onClick={(e) => e.target === box.current && box.current.close()}>
      <div>
        <button className="ico" aria-label="Close" onClick={() => box.current?.close()}><Icon name="down" /></button>
        <div className="spin">
          <button aria-label={`Previous: ${BADGES[side(-1)].name}`} onClick={() => onMove(side(-1))}><Sticker badge={BADGES[side(-1)]} on={!!save.badges[BADGES[side(-1)].id]} /></button>
          <div key={b.id} className="pop"><Sticker badge={b} on={!!day} /></div>
          <button aria-label={`Next: ${BADGES[side(1)].name}`} onClick={() => onMove(side(1))}><Sticker badge={BADGES[side(1)]} on={!!save.badges[BADGES[side(1)].id]} /></button>
        </div>
        <div className="dots" aria-hidden="true">{BADGES.map((x, i) => <i key={x.id} className={i === at ? "on" : ""} />)}</div>
        <div aria-live="polite">
          <h2>{b.name}</h2>
          <p>{day ? b.about : b.how}</p>
          <span className={day ? "earned" : "earned no"}>{day ? `Earned ${dayOf(day)}` : "Not earned yet"}</span>
        </div>
        <button className="btn ink" onClick={() => box.current?.close()}>Done</button>
      </div>
    </dialog>
  );
}
