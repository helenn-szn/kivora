"use client";
import { useState } from "react";
import { DAYS, STAKE, daysLeft, doneIn, finished, lessonsIn, minutesIn, type Course } from "@/lib/courses.ts";
import { KIVO } from "@/lib/fish.ts";
import type { Save } from "@/lib/save.ts";
import { FishPic, Icon } from "./bits.tsx";
import { Outline, type OutlineProps } from "./Path.tsx";

/** The first screen. Accounts aren't connected yet, so nothing typed here is kept or sent. */
export function Welcome({ onDone }: { onDone: () => void }) {
  const [login, setLogin] = useState(false);
  return (
    <section className="welcome">
      <span className="brand">Kivora</span>
      <div className="wart"><span className="kivo"><FishPic fish={KIVO} /></span><p>Learn Sui from me. I will not be nice about it.</p></div>
      <div>
        <h1>{login ? "Back again? Log in." : "Learn Sui. Or lose $20."}</h1>
        <p>{login ? "Your courses are where you left them. So am I." : "Real lessons, a rude teacher, and money you only get back if you finish."}</p>
        <form className="wform" onSubmit={(e) => { e.preventDefault(); onDone(); }}>
          <button type="button" className="btn light" onClick={onDone}><Google />Continue with Google</button>
          <span className="or">or</span>
          <input type="email" aria-label="Email" placeholder="Email address" autoComplete="email" required />
          <button className="btn">{login ? "Log in" : "Create account"}</button>
        </form>
        <button className="swap" onClick={() => setLogin(!login)}>{login ? "New here? Sign up" : "Have an account? Log in"}</button>
        <p className="test">Test version. Accounts aren&apos;t connected yet.</p>
      </div>
    </section>
  );
}

const Google = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285f4" d="M22.500 12.200c0-.8-.1-1.500-.2-2.200H12v4.300h5.900a5 5 0 0 1-2.200 3.300v2.800h3.600c2.100-2 3.200-4.800 3.200-8.200Z" />
    <path fill="#34a853" d="M12 23c3 0 5.500-1 7.300-2.700l-3.600-2.700c-1 .7-2.200 1-3.700 1-2.900 0-5.300-1.900-6.200-4.500H2.200v2.800A11 11 0 0 0 12 23Z" />
    <path fill="#fbbc05" d="M5.800 14.100a6.600 6.600 0 0 1 0-4.200V7H2.200a11 11 0 0 0 0 9.900Z" />
    <path fill="#ea4335" d="M12 5.400c1.600 0 3 .6 4.200 1.600l3.200-3.100A11 11 0 0 0 2.200 7l3.600 2.900C6.700 7.300 9.100 5.400 12 5.400Z" />
  </svg>
);

type PageProps = { course: Course; save: Save; outline: OutlineProps; onBack: () => void; onCommit: () => void; onGo: () => void };

/** One course: what it is, what's inside, and the way in. */
export function CoursePage({ course: c, save, outline, onBack, onCommit, onGo }: PageProps) {
  const since = save.deposits[c.id];
  const n = lessonsIn(c).length;
  const done = doneIn(save, c);
  return (
    <div className="cpage">
      <section className={`ctop2 ${c.look}`}>
        <div className="cin">
          <button className="ico" aria-label="Back" onClick={onBack}><Icon name="left" /></button>
          <h1>{c.name}</h1>
          <p>{c.about}</p>
          <div className="facts"><span>{n} lessons</span><span>{minutesIn(c)} min</span><span>{c.tag}</span></div>
          {since && <div className="hprog"><div className="meter"><i style={{ width: `${(done / n) * 100}%` }} /></div><span>{done} of {n}</span></div>}
        </div>
      </section>
      <div className="home">
        <section className="card pay">
          <div>
            <strong>{finished(save, c) ? "You finished. $20 earned back." : since ? `$${STAKE} on the line` : `$${STAKE} to start`}</strong>
            <span className="mute">{finished(save, c) ? "Kivo is pretending not to care." : since ? daysLeft(since) ? `${daysLeft(since)} days left to finish and get it back` : "Time ran out. You can still finish the course." : `Finish in ${DAYS} days and you get it all back`}</span>
          </div>
          <button className="btn" onClick={since ? onGo : onCommit}>{finished(save, c) ? "Again" : since ? "Continue" : "Start"}</button>
        </section>
        <div className="ohead"><h2>What&apos;s inside</h2></div>
        <Outline {...outline} course={c} />
      </div>
    </div>
  );
}

/** The commitment. Until the Testnet contract is connected this only writes down the date. */
export function Commit({ course: c, onBack, onPay }: { course: Course; onBack: () => void; onPay: () => void }) {
  return (
    <section className={`commit ${c.look}`}>
      <div className="cin">
        <button className="ico" aria-label="Back" onClick={onBack}><Icon name="left" /></button>
        <div className="note"><span className="kivo"><FishPic fish={KIVO} mood="smug" /></span><p>People quit free things. You won&apos;t quit this one.</p></div>
        <p className="amount">${STAKE}</p>
        <h1>says you&apos;ll finish {c.name}</h1>
        <ol>
          <li><b>Today</b>You put ${STAKE} down.</li>
          <li><b>{DAYS} days</b>Finish {lessonsIn(c).length} lessons and beat Kivo.</li>
          <li><b>Finish</b>You get all ${STAKE} back.</li>
          <li><b>Quit</b>You don&apos;t.</li>
        </ol>
        <button className="btn light" onClick={onPay}>Put ${STAKE} down</button>
        <button className="swap" onClick={onBack}>Not yet</button>
        <p className="test">Test version. No real money moves.</p>
      </div>
    </section>
  );
}
