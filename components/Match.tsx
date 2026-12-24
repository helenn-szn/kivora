"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { Foe } from "@/lib/contest.ts";
import type { Save } from "@/lib/save.ts";
import { Avatar, Icon } from "./bits.tsx";

/** Looking for someone to play. For now it's the computer, and the screen says so. */
export function Finding({ save, foe, onStart, onBack }: { save: Save; foe: Foe; onStart: () => void; onBack: () => void }) {
  const [found, setFound] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setFound(true), 1600);
    return () => clearTimeout(t);
  }, []);
  return (
    <section className="commit main find">
      <div className="cin">
        <button className="ico" aria-label="Back" onClick={onBack}><Icon name="left" /></button>
        <div className="pair" aria-live="polite">
          <div><Avatar player={save} big /><strong>{save.name.trim() || "You"}</strong></div>
          <em>vs</em>
          <div>{found ? <Avatar player={{ name: "", img: "", fish: foe.fish }} big /> : <span className="av big ghost seek">?</span>}<strong>{found ? foe.name : "Looking..."}</strong></div>
        </div>
        <h1>{found ? "Five questions. Go." : "Finding someone to play"}</h1>
        <button className="btn light" disabled={!found} onClick={onStart}>Play</button>
        <p className="test">Test version. You&apos;re playing the computer.</p>
      </div>
    </section>
  );
}

const SuiWallet = dynamic(() => import("./SuiWallet.tsx"), { ssr: false, loading: () => <section className="card"><p className="mute">Loading your wallet…</p></section> });

const when = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export function Wallet({ save, held, onAdd, onBack }: { save: Save; held: number; onAdd: () => void; onBack: () => void }) {
  return (
    <div className="cpage">
      <section className="ctop2 main">
        <div className="cin">
          <button className="ico" aria-label="Back" onClick={onBack}><Icon name="left" /></button>
          <p className="wlabel">Your test dollars</p>
          <p className="amount purse">${save.wallet}</p>
          <div className="facts"><span>${held} held for your courses</span></div>
        </div>
      </section>
      <div className="home wal2">
        <div className="wcol">
        <section className="card pay">
          <div><strong>Test dollars</strong><span className="mute">They aren&apos;t real, and you can&apos;t cash them out</span></div>
          <button className="btn" onClick={onAdd}>Add $50</button>
        </section>
        <SuiWallet />
        </div>
        <section className="card hist">
          <h2>History</h2>
          {!save.log.length && <p className="mute">Nothing yet. Start a course or win a contest.</p>}
          <ul>
            {save.log.map((l, i) => <li key={i}><span>{l.what}<small>{when(l.day)}</small></span><b className={l.amount > 0 ? "in" : ""}>{l.amount > 0 ? "+" : "-"}${Math.abs(l.amount)}</b></li>)}
          </ul>
        </section>
      </div>
    </div>
  );
}
