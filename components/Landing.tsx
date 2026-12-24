"use client";
import { useState } from "react";
import { KIVO_WALLET, PACKAGE, onSui } from "@/lib/certificate.ts";
import { COURSES, STAKE, lessonsIn } from "@/lib/courses.ts";
import { KIVO } from "@/lib/fish.ts";
import { LEVELS } from "@/lib/roasts.ts";
import { FishPic, Icon, Icon3 } from "./bits.tsx";
import { Art, ownerNote } from "./CourseArt.tsx";
import { Poster } from "./Picture.tsx";
import { YEARS } from "@/lib/lessons/camp.ts";

type Props = { onTry: (call: boolean) => void; /** Opens the form: true to log in, false to sign up. */ onForm: (login: boolean) => void };
const REPO = "https://github.com/helenn-szn/kivora";
const MEMORY_LOCK = "0x93d20f0c8c9d35ea838527ee6ce4d66d8065e7db2c0b7375b8aaa5040e00a912";
const lessons = COURSES.reduce((n, c) => n + lessonsIn(c, "new").length, 0);

/** What someone sees before they have an account. */
export function Landing({ onTry, onForm }: Props) {
  return (
    <div className="lp">
      <div className="lp-top main">
        <nav className="lp-nav" aria-label="Main">
          <span className="brand">Kivora</span>
          <button className="lp-log" onClick={() => onForm(true)}>Log in</button>
          <button className="btn light" onClick={() => onForm(false)}>Sign up</button>
        </nav>
        <header className="lp-hero">
          <div>
            <h1>Learn Sui from a teacher who talks back</h1>
            <p>Kivo teaches you out loud, asks you questions, and has opinions about your answers. Start now. You don&apos;t need an account.</p>
            <div className="tryit">
              <button className="btn light" onClick={() => onTry(true)}><Icon name="mic" />Try a class now</button>
              <button className="btn ghosty" onClick={() => onTry(false)}><Icon name="book" />Read a lesson</button>
            </div>
          </div>
          <Taste />
        </header>
      </div>

      <section className="lp-sec">
        <h2>People quit free things. So put ${STAKE} on it.</h2>
        <p className="lp-lead">Your money is held until you finish, and then all of it comes back. There&apos;s no deadline. For now it&apos;s test dollars, so no real money moves.</p>
        <ol className="lp-steps">
          <li><b>$0</b><strong>Try the first lesson</strong><span>Every course starts with a free one.</span></li>
          <li><b>-${STAKE}</b><strong>Commit to the course</strong><span>Now you have a reason to come back tomorrow.</span></li>
          <li>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/cert/medal.png" alt="" width={480} height={480} loading="lazy" />
            <b>+${STAKE}</b><strong>Finish it</strong><span>Your money is back, with a certificate on Sui.</span>
          </li>
        </ol>
      </section>

      <section className="lp-sec lp-shots">
        <div className="lp-pair">
          <Phone src="class" alt="A live class in Kivora. Kivo waits for an answer beside a page that compares balances with objects." />
          <Phone src="lesson" alt="A lesson page about the $1.5 billion Bybit theft of February 2025." />
        </div>
        <div className="lp-words">
          <h2>He teaches out loud. You answer out loud.</h2>
          <p>Raise your hand and ask him anything about the lesson. Would you rather read? Every class is a written lesson too.</p>
          <h3>Real events, not made-up ones</h3>
          <p>The $1.5 billion Bybit theft. The songs that Myspace lost. Lessons use things that happened, and link to where we read about them.</p>
          <h3>He remembers what you got wrong</h3>
          <p>Miss a question and it comes back, in this lesson or the next time you take it.</p>
        </div>
      </section>

      <section className="lp-sec">
        <h2>{COURSES.length} courses, {lessons} lessons</h2>
        <p className="lp-lead">Tell Kivo what you already know, and he gives you a path as a beginner, an intermediate or an expert.</p>
        <ul className="lp-courses">
          {COURSES.map((c) => (
            <li key={c.id} className={`lk-${c.id}`}>
              {c.free ? <span className="cities">{YEARS.map((y) => <Poster key={y.year} name={y.picture} />)}</span> : <Art name={c.id} />}
              <strong>{c.name}</strong>
              <span>{c.about}</span>
              {c.free && <em>Free from start to finish</em>}
            </li>
          ))}
        </ul>
      </section>

      <section className="lp-sec lp-play">
        <div><Icon3 name="bolt" /><h3>Battle a friend</h3><p>Send a link and they get the same five questions, with ten seconds for each. They don&apos;t need an account.</p></div>
        <div><Icon3 name="bell" /><h3>Host a contest</h3><p>Pick a topic, a prize in test dollars and a closing time. Anyone with the link gets one try, and entering is free.</p></div>
      </section>

      <section className="lp-sui">
        <div>
          <h2>You do things on Sui, not just read about it</h2>
          <p className="lp-lead">It all runs on Testnet, the practice network, where coins are free. Don&apos;t take our word for it.</p>
          <ul>
            <li><Icon3 name="cap" /><div><h3>Your certificate is on Sui</h3><p>Finish a course and it goes to your wallet. Nobody can sell it or give it away.</p></div><Out href={onSui(PACKAGE)}>See the contract</Out></li>
            <li><Icon3 name="lock" /><div><h3>Only you can open Kivo&apos;s memory</h3><p>If you turn it on, what you ask him is locked with Seal and stored on Walrus. Even we can&apos;t read the saved copy.</p></div><Out href={onSui(MEMORY_LOCK)}>See the lock</Out></li>
            <li><Icon3 name="wallet" /><div><h3>You send your first SUI</h3><p>Kivora checks on the network that it really arrived, then shows you what the fee was for.</p></div><Out href={`https://suiscan.xyz/testnet/account/${KIVO_WALLET}`}>See Kivo&apos;s wallet</Out></li>
          </ul>
        </div>
      </section>

      <section className="lp-end main">
        <span className="kivo"><FishPic fish={KIVO} mood="smug" /></span>
        <h2>Still reading?<br />Class started without you.</h2>
        <div className="tryit"><button className="btn light" onClick={() => onTry(true)}><Icon name="mic" />Try a class now</button><button className="btn ghosty" onClick={() => onForm(false)}>Make a free account</button></div>
        <footer>
          <p>Made by a team of two for CLAY Hackathon III. Kivora will never ask for your recovery phrase.</p>
          <p>{ownerNote("walrus")} {ownerNote("seal")}</p>
          <nav aria-label="More"><a href={REPO} target="_blank" rel="noreferrer">Read the code</a><a href="/judge">For judges</a><a href="https://docs.sui.io" target="_blank" rel="noreferrer">Official Sui docs</a></nav>
        </footer>
      </section>
    </div>
  );
}

const Out = ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href} target="_blank" rel="noreferrer">{children}</a>;
const Phone = ({ src, alt }: { src: string; alt: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <span className="lp-phone"><img src={`/landing/${src}.webp`} alt={alt} width={780} height={1560} loading="lazy" /></span>
);

// One question about something that costs people real money. Each answer has a line for every roast level.
const ANSWERS: { text: string; lines: [string, string, string] }[] = [
  { text: "Sign it. The 40 SUI is a deposit", lines: ["A deposit. To a stranger. With no name. Interesting.", "A deposit? For FREE money? Read that back to me.", "Deposit, my ass. That's 40 SUI gone, damn it!"] },
  { text: "Reject it", lines: ["Correct. I'm as surprised as you are.", "Ugh. Right. I had a good insult ready.", "Correct, damn it. I had a great insult ready."] },
  { text: "Sign it, and cancel if nothing comes", lines: ["There's no cancel. That's rather the point.", "Cancel it? With what? There's no button. There's no anybody.", "There is no damn cancel! Not here, not anywhere!"] },
];
const RIGHT = 1;

/** Kivo, on the first page: answer one question and see what you've signed up for. */
function Taste() {
  const [level, setLevel] = useState(1);
  const [picked, setPicked] = useState(-1);
  const done = picked >= 0;
  const right = picked === RIGHT;
  return (
    <section className="lp-taste" aria-label="Try one question">
      <div className={`lp-kivo ${!done ? "" : right ? "won" : "lost"}`}>
        <span key={`${picked}${level}`} className={done && !right ? "puff" : ""}><FishPic fish={KIVO} mood={!done ? "smug" : right ? "flat" : "shout"} /></span>
        <p aria-live="polite">{done ? ANSWERS[picked].lines[level] : "Let's see what I'm working with."}</p>
      </div>
      <h2>A site offers you 500 free SUI. Your wallet shows 40 SUI leaving. What do you do?</h2>
      <div className="opts one">
        {ANSWERS.map((a, i) => <button key={a.text} aria-pressed={picked === i} className={done && i === RIGHT ? "yes" : picked === i ? "no" : ""} onClick={() => setPicked(i)}>{a.text}</button>)}
      </div>
      {done && <p className="lp-why">Your wallet shows what will really happen. The site only shows what it wants you to believe.</p>}
      <div className="lp-level">
        <span id="lp-level">How rude is he?</span>
        <div className="seg" role="group" aria-labelledby="lp-level">{LEVELS.map((l, i) => <button key={l} aria-pressed={level === i} onClick={() => setLevel(i)}>{i === 2 ? "Swears" : l}</button>)}</div>
      </div>
    </section>
  );
}
