"use client";
import { useEffect, useState } from "react";
import { hasGoogle, logIn, signUp, withGoogle } from "@/lib/account.ts";
import { DAYS, STAKE, daysLeft, dealFor, doneIn, finished, freeLesson, lessonsIn, minutesIn, type Course } from "@/lib/courses.ts";
import { KNOW, type Know } from "@/lib/course.ts";
import { KIVO } from "@/lib/fish.ts";
import type { Save } from "@/lib/save.ts";
import { FishPic, Icon } from "./bits.tsx";
import { Editor, Modes, Rude } from "./Editor.tsx";
import { Outline, type OutlineProps } from "./Path.tsx";

/** The first screen: a new account, or back into an old one. */
export function Welcome({ problem }: { problem: string }) {
  const [login, setLogin] = useState(false);
  const [google, setGoogle] = useState(false);
  const [said, setSaid] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => void hasGoogle().then(setGoogle), []);
  const run = async (task: Promise<string>) => {
    setBusy(true);
    setSaid(await task);
    setBusy(false);
  };
  return (
    <section className="welcome">
      <span className="brand">Kivora</span>
      <div className="wart"><span className="kivo"><FishPic fish={KIVO} /></span><p>Learn Sui from me. I will not be nice about it.</p></div>
      <div>
        <h1>{login ? "Back again? Log in." : "Learn Sui properly"}</h1>
        <p>{login ? "Your courses are where you left them. So am I." : "Real lessons, surprise contests, and one very rude teacher. Your first lesson is free."}</p>
        <form
          className="wform"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            run((login ? logIn : signUp)(String(f.get("email")).trim(), String(f.get("password"))));
          }}
        >
          {google && <><button type="button" className="btn light" disabled={busy} onClick={() => run(withGoogle())}><Google />Continue with Google</button><span className="or">or</span></>}
          <input type="email" name="email" aria-label="Email" placeholder="Email address" autoComplete="email" required />
          <input type="password" name="password" aria-label="Password" placeholder={login ? "Password" : "Password, 8 characters or more"} autoComplete={login ? "current-password" : "new-password"} minLength={login ? undefined : 8} maxLength={72} required />
          {(said || problem) && <p className="said" role="alert">{said || problem}</p>}
          <button className="btn" disabled={busy}>{busy ? "One moment…" : login ? "Log in" : "Create account"}</button>
        </form>
        <button className="swap" onClick={() => { setLogin(!login); setSaid(""); }}>{login ? "New here? Sign up" : "Have an account? Log in"}</button>
      </div>
    </section>
  );
}

/** Three short steps after signing up: who you are, what you know, how you want to learn. */
export function Setup({ save, onChange, onName, onDone }: { save: Save; onChange: (s: Partial<Save>) => void; onName: (name: string) => Promise<string>; onDone: () => void }) {
  const [step, setStep] = useState(0);
  const [know, setKnow] = useState<Know | null>(null);
  const said = KNOW.find((k) => k.id === know);
  return (
    <div className="setup">
      <div className="steps" role="img" aria-label={`Step ${step + 1} of 3`}>{[0, 1, 2].map((i) => <i key={i} className={i <= step ? "on" : ""} />)}</div>
      {step === 0 && <Editor title="Who's asking?" about="This is how Kivo and other players will see you." player={save} onChange={onChange} done="Continue" onDone={async (name) => { const no = await onName(name); if (!no) setStep(1); return no; }} />}
      {step === 1 && (
        <section className="mid"><div className="card">
          <h1>How much do you already know?</h1>
          <p className="mute">Your lessons change to fit. You can switch any time.</p>
          <div className="pickone">
            {KNOW.map((k) => <button key={k.id} aria-pressed={know === k.id} onClick={() => { setKnow(k.id); onChange({ know: k.id }); }}><strong>{k.name}</strong><small>{k.about}</small></button>)}
          </div>
          {said && <div className="note" aria-live="polite"><span className="kivo"><FishPic fish={KIVO} mood="smug" /></span><p>{said.reply}</p></div>}
          <button className="btn" disabled={!know} onClick={() => setStep(2)}>Continue</button>
        </div></section>
      )}
      {step === 2 && (
        <section className="mid"><div className="card">
          <h1>Set up your teacher</h1>
          <Modes mode={save.mode} onMode={(mode) => onChange({ mode })} />
          <Rude level={save.level} onLevel={(level) => onChange({ level })} />
          <button className="btn" onClick={onDone}>Let&apos;s go</button>
        </div></section>
      )}
    </div>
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

type PageProps = { course: Course; save: Save; outline: OutlineProps; onBack: () => void; onCommit: () => void; onTry: () => void; onGo: () => void };

/** One course: what it is, what's inside, and the way in. */
export function CoursePage({ course: c, save, outline, onBack, onCommit, onTry, onGo }: PageProps) {
  const deal = dealFor(save, c);
  const n = lessonsIn(c, save.know).length;
  const done = doneIn(save, c);
  const tried = save.lessons.includes(freeLesson(c, save.know).id);
  const [title, line, button, act] =
    deal === "back" ? [`$${STAKE} back in your wallet`, "You kept your word. Kivo is pretending not to care.", "Again", onGo]
    : deal === "on" ? [`$${STAKE} on this one`, `${daysLeft(save.deposits[c.id])} days left to finish and get it back`, "Continue", onGo]
    : deal === "lost" ? ["Time ran out", "The $20 is gone, but the course is still yours", finished(save, c) ? "Again" : "Continue", onGo]
    : tried ? [`Unlock it with $${STAKE}`, `Finish in ${DAYS} days and it all comes back`, "Unlock", onCommit]
    : ["First lesson free", `Like it? The rest unlocks with $${STAKE} you get back`, "Try it", onTry] as const;
  return (
    <div className="cpage">
      <section className="ctop2 main">
        <div className="cin">
          <button className="ico" aria-label="Back" onClick={onBack}><Icon name="left" /></button>
          <h1>{c.name}</h1>
          <p>{c.about}</p>
          <div className="facts"><span>{n} lessons</span><span>{minutesIn(c, save.know)} min</span><span>{c.tag}</span></div>
          {deal !== "none" && <div className="hprog"><div className="meter"><i style={{ width: `${(done / n) * 100}%` }} /></div><span>{done} of {n}</span></div>}
        </div>
      </section>
      <div className="home split">
        <section className="card pay">
          <div><strong>{title}</strong><span className="mute">{line}</span></div>
          <button className="btn" onClick={act}>{button}</button>
        </section>
        <div className="col">
          <div className="ohead"><h2>What&apos;s inside</h2></div>
          <Outline {...outline} course={c} />
        </div>
      </div>
    </div>
  );
}

/** The commitment, after the free lesson. It moves test dollars until the Testnet contract is connected. */
export function Commit({ course: c, save, onBack, onPay, onAdd }: { course: Course; save: Save; onBack: () => void; onPay: () => void; onAdd: () => void }) {
  const short = save.wallet < STAKE;
  return (
    <section className="commit main">
      <div className="cin">
        <button className="ico" aria-label="Back" onClick={onBack}><Icon name="left" /></button>
        <div className="note"><span className="kivo"><FishPic fish={KIVO} mood="smug" /></span><p>People quit free things. Let&apos;s make this one count.</p></div>
        <p className="amount">${STAKE}</p>
        <h1>A promise to finish {c.name}</h1>
        <ol>
          <li><b>Now</b>${STAKE} leaves your wallet and is held for you.</li>
          <li><b>{DAYS} days</b>Finish the lessons and win the battles.</li>
          <li><b>Done</b>All ${STAKE} comes back to you.</li>
          <li><b>Late</b>You lose the ${STAKE}, but keep the course.</li>
        </ol>
        <button className="btn light" onClick={short ? onAdd : onPay}>{short ? "Add test dollars first" : `Commit $${STAKE}`}</button>
        <button className="swap" onClick={onBack}>Not yet</button>
        <p className="test">You have ${save.wallet} in test dollars. No real money moves.</p>
      </div>
    </section>
  );
}
