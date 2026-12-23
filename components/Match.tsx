"use client";
import { useEffect, useState } from "react";
import { randomFish, type Fish } from "@/lib/fish.ts";
import { PER_RUN, score, type Answer } from "@/lib/game.ts";
import type { Save } from "@/lib/save.ts";
import { Avatar, Icon } from "./bits.tsx";

/** A match against one other person. `points` stays hidden until the end. */
export type MatchDeal = { stake: number; foe: { name: string; fish: Fish; points: number; right: number } };

/** Until accounts are connected the other player is the computer, and the screen says so. */
export function computerPlayer(): MatchDeal["foe"] {
  const answers: Answer[] = Array.from({ length: PER_RUN }, () => ({ picked: Math.random() < 0.62 ? 0 : 1, left: 3 + Math.random() * 5 }));
  const s = score(answers);
  return { name: "Test player", fish: randomFish(), points: s.points, right: s.right };
}

type Props = { save: Save; deal: MatchDeal; onStart: () => void; onBack: () => void };

export function Finding({ save, deal, onStart, onBack }: Props) {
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
          <div>{found ? <Avatar player={{ name: "", img: "", fish: deal.foe.fish }} big /> : <span className="av big ghost seek">?</span>}<strong>{found ? deal.foe.name : "Looking..."}</strong></div>
        </div>
        <h1>{!found ? "Finding someone at your level" : deal.stake ? `Winner takes $${deal.stake * 2}` : "Just for the glory"}</h1>
        <ol>
          <li><b>Rules</b>Same five questions, ten seconds each.</li>
          <li><b>Entry</b>{deal.stake ? `$${deal.stake} each, from your wallet.` : "Free."}</li>
          <li><b>Draw</b>{deal.stake ? "You both get your money back." : "Nobody gets to brag."}</li>
        </ol>
        <button className="btn light" disabled={!found} onClick={onStart}>{deal.stake ? `Put in $${deal.stake} and play` : "Play"}</button>
        <p className="test">Test version. You&apos;re playing the computer, with test dollars.</p>
      </div>
    </section>
  );
}

const when = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export function Wallet({ save, held, onAdd, onBack }: { save: Save; held: number; onAdd: () => void; onBack: () => void }) {
  return (
    <div className="cpage">
      <section className="ctop2 main">
        <div className="cin">
          <button className="ico" aria-label="Back" onClick={onBack}><Icon name="left" /></button>
          <p className="wlabel">Your wallet</p>
          <p className="amount small">${save.wallet}</p>
          <div className="facts"><span>${held} held for your courses</span></div>
        </div>
      </section>
      <div className="home">
        <section className="card pay">
          <div><strong>Test dollars</strong><span className="mute">They aren&apos;t real, and you can&apos;t cash them out</span></div>
          <button className="btn" onClick={onAdd}>Add $50</button>
        </section>
        <div className="ohead"><h2>History</h2></div>
        <section className="card hist">
          {!save.log.length && <p className="mute">Nothing yet. Start a course or play a match.</p>}
          <ul>
            {save.log.map((l, i) => <li key={i}><span>{l.what}<small>{when(l.day)}</small></span><b className={l.amount > 0 ? "in" : ""}>{l.amount > 0 ? "+" : "-"}${Math.abs(l.amount)}</b></li>)}
          </ul>
        </section>
      </div>
    </div>
  );
}
