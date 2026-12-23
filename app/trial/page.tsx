"use client";
// TEMPORARY: tries the memory with a throwaway wallet. Deleted before this goes live.
import dynamic from "next/dynamic";
import { useState } from "react";
import { forgetMemory, keep, learn, memoryOf, type Locked } from "@/lib/memory.ts";
const Memory = dynamic(() => import("@/components/Memory.tsx"), { ssr: false });
export default function Page() {
  const [locked, setLocked] = useState<Locked>();
  const [device, setDevice] = useState(0);
  const ask = (q: string) => { keep(learn(memoryOf("trial"), { q, a: "Because gas pays validators.", day: "2026-12-23" })); setDevice(device + 1); };
  return (
    <main>
      <button className="chip" onClick={() => ask("Why does gas exist?")}>Ask one</button>
      <button className="chip" onClick={() => ask("What is a blob?")}>Ask two</button>
      <button className="chip" onClick={() => { forgetMemory(); setDevice(device + 1); }}>New device</button>
      <output>{JSON.stringify(locked)}</output>
      <Memory key={device} player="trial" locked={locked} onLocked={setLocked} onBack={() => {}} />
    </main>
  );
}
