"use client";
import { useEffect } from "react";
import { rumble } from "@/lib/sound.ts";
import { Teacher } from "./bits.tsx";

// Where each lump falls, how big it is, and when. Fixed, so it looks the same every time.
const LUMPS = Array.from({ length: 34 }, (_, i) => ({ x: (i * 37) % 103 - 3, s: 26 + ((i * 53) % 90), d: ((i * 29) % 70) / 100, t: 0.9 + ((i * 17) % 60) / 100, r: (i * 71) % 360 }));

/** Three wrong in a row. The snow comes down over the whole page, with him in it, and slides away by itself. */
export function Avalanche({ line, sound, onDone }: { line: string; sound: boolean; onDone: () => void }) {
  useEffect(() => {
    if (sound) rumble();
    navigator.vibrate?.([80, 40, 160, 40, 260]);
    const t = setTimeout(onDone, 3400);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="avalanche" onClick={onDone}>
      {LUMPS.map((l, i) => <i key={i} style={{ left: `${l.x}%`, width: l.s, height: l.s * 0.86, animationDelay: `${l.d}s`, animationDuration: `${l.t}s`, rotate: `${l.r}deg` }} />)}
      <div className="drift" aria-hidden="true"><b /><b /><b /><b /><b /></div>
      <div className="avhim"><Teacher mood="shout" /><p role="status">{line}</p></div>
    </div>
  );
}
