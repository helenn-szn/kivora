"use client";
import { useEffect, useRef, useState } from "react";
import type { Save } from "@/lib/save.ts";
import { wakeVoice } from "@/lib/voice.ts";
import { Ask } from "./Ask.tsx";
import { Teacher } from "./bits.tsx";

/** Lofi waits in the corner of every page. Pressing him opens a chat beside what they're reading, and closing it keeps the chat. */
export function Chat({ save, shown, onMemory }: { save: Save; /** Lessons, classes and battles have their own way to ask, so he hides there. */ shown: boolean; onMemory: () => void }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => button.current?.focus());
  };
  useEffect(() => {
    if (!shown) setOpen(false);
  }, [shown]);
  // His eyes follow the pointer, wherever it is on the page.
  useEffect(() => {
    const look = (e: PointerEvent) => {
      const b = button.current;
      const r = b?.getBoundingClientRect();
      if (!b || !r?.width || e.pointerType !== "mouse") return;
      const [x, y] = [e.clientX - r.left - 30, e.clientY - r.top - 30];
      const far = Math.max(1, Math.hypot(x, y));
      b.style.setProperty("--ex", (x / far).toFixed(2));
      b.style.setProperty("--ey", (y / far).toFixed(2));
    };
    addEventListener("pointermove", look, { passive: true });
    return () => removeEventListener("pointermove", look);
  }, []);
  return (
    <>
      {shown && !open && (
        <button ref={button} className="lofibtn" aria-haspopup="dialog" onClick={() => { wakeVoice(); setOpen(true); }}>
          <span><Teacher mood="smug" /></span><b>Ask Lofi</b>
        </button>
      )}
      <Ask save={save} open={open} onLeave={close} onMemory={() => { setOpen(false); onMemory(); }} />
    </>
  );
}
