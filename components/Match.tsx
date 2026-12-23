"use client";
import { useEffect, useState } from "react";
import { CONTEST_SECONDS, CONTEST_SIZE, board, find, liveContest, minutesLeft, placeOf, potOf, prizeFor, type Contest, type Entry, type Foe } from "@/lib/contest.ts";
import { KIVO } from "@/lib/fish.ts";
import type { Save } from "@/lib/save.ts";
import { Avatar, FishPic, Icon } from "./bits.tsx";

/** Redraws now and then, so a contest shows up by itself. */
export function useNow() {
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 15000);
    return () => clearInterval(t);
  }, []);
  return Date.now();
}

/** Looking for someone to play. Until accounts are connected it's the computer, and the screen says so. */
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
const nth = (n: number) => PLACES[n - 1] ?? `${n}th`;

/** The contest on the Battle page: open now, already played, or hiding until the next drop. */
export function ContestCard({ save, onEnter, onBoard, onDrop }: { save: Save; onEnter: () => void; onBoard: () => void; onDrop: () => void }) {
  const now = useNow();
  const c = liveContest(save.dropped, now);
  const mine = c && save.contest?.id === c.id ? save.contest : undefined;
  if (!c)
    return (
      <section className="hero main">
        <small>Surprise contests</small>
        <h2>Nothing on right now</h2>
        <p>They drop at random, day or night, and stay open for one hour. Free to enter, with prizes for the top three.</p>
        <div className="cta"><button className="btn ghosty" onClick={onDrop}>Drop one now (test)</button></div>
        {save.contest && <button className="swap" onClick={onBoard}>See your last contest</button>}
      </section>
    );
  return (
    <section className="hero main">
      <div className="hrow"><small className="live">Contest is live</small><span className="left">{minutesLeft(c.end, now)} min left</span></div>
      <h2>${potOf(c)} in prizes. Free to enter.</h2>
      <ol className="prizes">{c.prizes.map((n, i) => <li key={n}><span>{PLACES[i]}</span><b>${n}</b></li>)}</ol>
      <div className="cta">{mine ? <button className="btn light" onClick={onBoard}>You&apos;re {nth(placeOf(mine))}. See the board</button> : <button className="btn light" onClick={onEnter}>Enter the contest</button>}</div>
    </section>
  );
}

/** One line on the home page. */
export function ContestLine({ save, onOpen }: { save: Save; onOpen: () => void }) {
  const now = useNow();
  const c = liveContest(save.dropped, now);
  const mine = c && save.contest?.id === c.id;
  return (
    <button className={`card playnow ${c && !mine ? "on" : ""}`} onClick={onOpen}>
      <span><strong>{!c ? "Surprise contests" : mine ? "You're in the contest" : `Live contest: $${potOf(c)} in prizes`}</strong><small>{!c ? "They drop with no warning. Free to enter." : mine ? `Results in ${minutesLeft(c.end, now)} min` : `Free to enter. ${minutesLeft(c.end, now)} min left`}</small></span>
      <Icon name="right" />
    </button>
  );
}

/** The rules, right before the clock starts. */
export function ContestRules({ contest: c, onStart, onBack }: { contest: Contest; onStart: () => void; onBack: () => void }) {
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

export function ContestBoard({ save, entry, onBack }: { save: Save; entry: Entry; onBack: () => void }) {
  const now = useNow();
  const place = placeOf(entry);
  const prize = prizeFor(entry);
  const over = now >= entry.end;
  const { prizes } = find(entry.id);
  return (
    <div className="cpage">
      <section className="ctop2 main">
        <div className="cin">
          <button className="ico" aria-label="Back" onClick={onBack}><Icon name="left" /></button>
          <h1>{over ? "You finished" : "You're"} {nth(place)}</h1>
          <p>{prize ? over ? `$${prize} goes to your wallet.` : `Stay there and $${prize} is yours in ${minutesLeft(entry.end, now)} min.` : over ? "No prize this time." : "No prize for that. Be ready for the next one."}</p>
          <div className="facts"><span>{entry.points} points</span><span>{entry.right} of {CONTEST_SIZE} right</span></div>
        </div>
      </section>
      <div className="home">
        <section className="card">
          <ol className="lboard">
            {board(entry, save.name.trim() || "You").map((r, i) => (
              <li key={r.name + i} className={r.me ? "me2" : ""}><b>{i + 1}</b>{r.me && <Avatar player={save} />}<span>{r.name}</span>{prizes[i] && r.points > 0 && <em>${prizes[i]}</em>}<strong>{r.points}</strong></li>
            ))}
          </ol>
        </section>
        <p className="mute center">Test version. The other players are the computer.</p>
        <button className="btn" onClick={onBack}>Done</button>
      </div>
    </div>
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
          {!save.log.length && <p className="mute">Nothing yet. Start a course or win a contest.</p>}
          <ul>
            {save.log.map((l, i) => <li key={i}><span>{l.what}<small>{when(l.day)}</small></span><b className={l.amount > 0 ? "in" : ""}>{l.amount > 0 ? "+" : "-"}${Math.abs(l.amount)}</b></li>)}
          </ul>
        </section>
      </div>
    </div>
  );
}
