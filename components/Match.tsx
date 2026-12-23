"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { CONTEST_SECONDS, CONTEST_SIZE, minutesLeft, potOf, prizeFor, type Contests, type Foe, type Last, type Live } from "@/lib/contest.ts";
import { KIVO } from "@/lib/fish.ts";
import type { Save } from "@/lib/save.ts";
import { Avatar, FishPic, Icon } from "./bits.tsx";
import { Podium, contestClimbers } from "./Podium.tsx";

/** Redraws now and then, so a contest shows up by itself. */
export function useNow() {
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 5000);
    return () => clearInterval(t);
  }, []);
  return Date.now();
}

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

const PLACES = ["1st", "2nd", "3rd"];
const nth = (n: number) => `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;

type CardProps = { contests: Contests | null; onEnter: () => void; onBoard: () => void; onDrop: () => Promise<string> };

/** The contest on the Battle page: open now, already played, or hiding until the next drop. */
export function ContestCard({ contests, onEnter, onBoard, onDrop }: CardProps) {
  const now = useNow();
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const c = contests?.live && now < contests.live.ends ? contests.live : null;
  if (!c)
    return (
      <section className="hero main">
        <small>Surprise contests</small>
        <h2>Nothing on right now</h2>
        <p>They drop at random, day or night, and stay open for one hour. Free to enter, with prizes for the top three.</p>
        <div className="cta"><button className="btn ghosty" disabled={busy} onClick={async () => { setBusy(true); setProblem(await onDrop()); setBusy(false); }}>Start a 5-minute one (test)</button></div>
        {problem && <p role="alert">{problem}</p>}
        {contests?.last && <button className="swap" onClick={onBoard}>See your last contest</button>}
      </section>
    );
  const [text, act] = !c.mine ? ["Enter the contest", onEnter] : c.mine.done || !c.open ? [`You're ${nth(c.mine.place)}. See the board`, onBoard] : ["Carry on playing", onEnter];
  return (
    <section className="hero main">
      <div className="hrow"><small className="live">Contest is live</small><span className="left">{minutesLeft(c.ends, now)} min left</span></div>
      <h2>${potOf(c)} in prizes. Free to enter.</h2>
      <p className="inso">{c.players ? `${c.players} ${c.players === 1 ? "player" : "players"} in so far` : "Nobody's in yet. Be first."}</p>
      <ol className="prizes">{c.prizes.map((n, i) => <li key={n}><span>{PLACES[i]}</span><b>${n}</b></li>)}</ol>
      <div className="cta">{c.mine || c.open ? <button className="btn light" onClick={act as () => void}>{text as string}</button> : <p>It&apos;s about to close, so nobody new can enter.</p>}</div>
    </section>
  );
}

/** One line on the home page, only while a contest is open. */
export function ContestLine({ live: c, onOpen }: { live?: Live | null; onOpen: () => void }) {
  const now = useNow();
  if (!c || now >= c.ends) return null;
  return (
    <button className={`card playnow ${!c.mine ? "on" : ""}`} onClick={onOpen}>
      <span><strong>{c.mine ? "You're in the contest" : `Live contest: $${potOf(c)} in prizes`}</strong><small>{c.mine ? `Results in ${minutesLeft(c.ends, now)} min` : `Free to enter. ${minutesLeft(c.ends, now)} min left`}</small></span>
      <Icon name="right" />
    </button>
  );
}

/** The rules, right before the clock starts. */
export function ContestRules({ contest: c, onStart, onBack }: { contest: Live; onStart: () => void; onBack: () => void }) {
  return (
    <section className="commit main">
      <div className="cin">
        <button className="ico" aria-label="Back" onClick={onBack}><Icon name="left" /></button>
        <div className="note"><span className="kivo"><FishPic fish={KIVO} mood="smug" /></span><p>One try. I hope you were paying attention.</p></div>
        <h1 className="ctitle">Win up to ${c.prizes[0]}</h1>
        <ol>
          <li><b>Free</b>You never pay to enter.</li>
          <li><b>{CONTEST_SECONDS} secs</b>For each of the {CONTEST_SIZE} questions. Faster answers score more.</li>
          <li><b>Fair</b>Everyone gets the same questions, and no helpers.</li>
          <li><b>Stay</b>Leave the page and you lose that question.</li>
          <li><b>Win</b>The top three share ${potOf(c)} when it closes.</li>
        </ol>
        <button className="btn light" onClick={onStart}>Start the clock</button>
        <button className="swap" onClick={onBack}>Not now</button>
        <p className="test">Test version. Prizes are test dollars.</p>
      </div>
    </section>
  );
}

export function ContestBoard({ save, last, onBack }: { save: Save; last: Last; onBack: () => void }) {
  const now = useNow();
  const { place, points, right } = last.mine;
  const prize = prizeFor(last);
  const over = now >= last.ends;
  return (
    <div className="cpage">
      <section className="ctop2 main">
        <div className="cin">
          <button className="ico" aria-label="Back" onClick={onBack}><Icon name="left" /></button>
          <h1>{over ? "You finished" : "You're"} {nth(place)}</h1>
          <p>{prize ? over ? `$${prize} goes to your wallet.` : `Stay there and $${prize} is yours in ${minutesLeft(last.ends, now)} min.` : over ? "No prize this time." : "No prize for that. Be ready for the next one."}</p>
          <div className="facts"><span>{points} points</span><span>{right} of {CONTEST_SIZE} right</span></div>
        </div>
      </section>
      <div className="home">
        <section className="stage"><Podium people={contestClimbers(save, last)} /></section>
        <p className="mute center">{over ? "This contest has closed. " : ""}Prizes are test dollars for now.</p>
        <button className="btn" onClick={onBack}>Done</button>
      </div>
    </div>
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
          <p className="amount small">${save.wallet}</p>
          <div className="facts"><span>${held} held for your courses</span></div>
        </div>
      </section>
      <div className="home">
        <section className="card pay">
          <div><strong>Test dollars</strong><span className="mute">They aren&apos;t real, and you can&apos;t cash them out</span></div>
          <button className="btn" onClick={onAdd}>Add $50</button>
        </section>
        <SuiWallet />
        <div className="ohead"><h2>History</h2></div>
        <section className="card hist">
          {!save.log.length && <p className="mute">Nothing yet. Start a course or win a contest.</p>}
          <ul>
            {save.log.map((l, i) => <li key={i}><span>{l.what}<small>{when(l.day)}</small></span><b className={l.amount > 0 ? "in" : ""}>{l.amount > 0 ? "+" : "-"}${Math.abs(l.amount)}</b></li>)}
          </ul>
        </section>
      </div>
    </div>
  );
}
