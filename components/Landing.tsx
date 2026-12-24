"use client";
import { KIVO_WALLET, PACKAGE, onSui } from "@/lib/certificate.ts";
import { COURSES, STAKE, lessonsIn } from "@/lib/courses.ts";
import { KIVO } from "@/lib/fish.ts";
import { FishPic, Icon, Icon3 } from "./bits.tsx";
import { Hero, useScroll } from "./Hero.tsx";
import { Art, ownerNote } from "./CourseArt.tsx";
import { Poster } from "./Picture.tsx";
import { YEARS } from "@/lib/lessons/camp.ts";

type Props = { onTry: (call: boolean) => void; /** Opens the form: true to log in, false to sign up. */ onForm: (login: boolean) => void };
const REPO = "https://github.com/helenn-szn/kivora";
const MEMORY_LOCK = "0x93d20f0c8c9d35ea838527ee6ce4d66d8065e7db2c0b7375b8aaa5040e00a912";
const lessons = COURSES.reduce((n, c) => n + lessonsIn(c, "new").length, 0);

/** What someone sees before they have an account. */
export function Landing({ onTry, onForm }: Props) {
  useScroll();
  return (
    <div className="lp">
      <Hero onTry={onTry} onForm={onForm} />

      {/* He eats your $20, and gives it back. */}
      <section className="lp-pin lp-cash" data-pin="3">
        <div className="pin-stage">
          <span className="cash-bars" aria-hidden="true"><i /><i /><i /><i /></span>
          <div className="cash-words">
            <Lit>{`People quit free things. So put $${STAKE} on it.`}</Lit>
            <ol className="lp-turns">
              <li><b>$0</b><strong>Try the first lesson</strong><span>Every course starts with a free one.</span></li>
              <li><b>-${STAKE}</b><strong>Commit to the course</strong><span>He holds it until you finish. There&apos;s no deadline. For now it&apos;s test dollars, so no real money moves.</span></li>
              <li><b>+${STAKE}</b><strong>Finish it</strong><span>All of it comes back, with a certificate on Sui.</span></li>
            </ol>
          </div>
          <div className="cash-kivo" aria-hidden="true">
            <span className="lp-belly"><span className="m0"><FishPic fish={KIVO} mood="smug" /></span><span className="m1"><FishPic fish={KIVO} mood="shout" /></span></span>
            <i className="lp-coin">${STAKE}</i>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/cert/medal.png" alt="" width={480} height={480} loading="lazy" />
          </div>
        </div>
      </section>

      {/* One phone. Its screen changes as you read. */}
      <section className="lp-pin lp-show" data-pin="3">
        <div className="pin-stage">
          <div className="lp-phone">
            <Shot src="class" alt="A live class in Kivora. Kivo asks a question out loud beside the page." />
            <Shot src="lesson" alt="A lesson page about the $1.5 billion Bybit theft of February 2025." />
            <Shot src="wrong" alt="A quiz question answered wrong, with Kivo explaining why." />
          </div>
          <ol className="lp-turns">
            <li><h2>He teaches out loud. You answer out loud.</h2><p>Raise your hand and ask him anything about the lesson. Would you rather read? Every class is a written lesson too.</p></li>
            <li><h2>Real events, not made-up ones</h2><p>The $1.5 billion Bybit theft. The songs that Myspace lost. Every one links to where we read about it.</p></li>
            <li><h2>He remembers what you got wrong</h2><p>Miss a question and it comes back, in this lesson or the next time you take it.</p></li>
          </ol>
        </div>
      </section>

      {/* The courses go by sideways. */}
      <section className="lp-pin lp-row" data-pin="1">
        <div className="pin-stage">
          <Lit>{`${COURSES.length} courses, ${lessons} lessons`}</Lit>
          <p className="lp-lead">Tell Kivo what you already know, and he gives you a path as a beginner, an intermediate or an expert.</p>
          <ul className="lp-courses" data-run="">
            {COURSES.map((c) => (
              <li key={c.id} className={`lk-${c.id}`}>
                {c.free ? <span className="cities">{YEARS.map((y) => <Poster key={y.year} name={y.picture} />)}</span> : <Art name={c.id} />}
                <strong>{c.name}</strong>
                <span>{c.about}</span>
                {c.free && <em>Free from start to finish</em>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="lp-sec lp-play">
        <div data-scroll=""><Icon3 name="bolt" /><h3>Battle a friend</h3><p>Send a link and they get the same five questions, with ten seconds for each. They don&apos;t need an account.</p></div>
        <div data-scroll=""><Icon3 name="bell" /><h3>Host a contest</h3><p>Pick a topic, a prize in test dollars and a closing time. Anyone with the link gets one try, and entering is free.</p></div>
      </section>

      <section className="lp-sui" data-scroll="">
        <div>
          <Lit>You do things on Sui, not just read about it</Lit>
          <p className="lp-lead">It all runs on Testnet, the practice network, where coins are free. Don&apos;t take our word for it.</p>
          <ul>
            <li data-scroll=""><Icon3 name="cap" /><div><h3>Your certificate is on Sui</h3><p>Finish a course and it goes to your wallet. Nobody can sell it or give it away.</p></div><Out href={onSui(PACKAGE)}>See the contract</Out></li>
            <li data-scroll=""><Icon3 name="lock" /><div><h3>Only you can open Kivo&apos;s memory</h3><p>If you turn it on, what you ask him is locked with Seal and stored on Walrus. Even we can&apos;t read the saved copy.</p></div><Out href={onSui(MEMORY_LOCK)}>See the lock</Out></li>
            <li data-scroll=""><Icon3 name="wallet" /><div><h3>You send your first SUI</h3><p>Kivora checks on the network that it really arrived, then shows you what the fee was for.</p></div><Out href={`https://suiscan.xyz/testnet/account/${KIVO_WALLET}`}>See Kivo&apos;s wallet</Out></li>
          </ul>
        </div>
      </section>

      <section className="lp-end main" data-scroll="">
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
// eslint-disable-next-line @next/next/no-img-element
const Shot = ({ src, alt }: { src: string; alt: string }) => <img src={`/landing/${src}.webp`} alt={alt} width={780} height={1560} loading="lazy" />;
/** A heading whose words light up one by one as it comes up the screen. */
const Lit = ({ children }: { children: string }) => {
  const words = children.split(" ");
  return <h2 className="lit" data-scroll="" style={{ "--n": words.length } as React.CSSProperties}>{words.map((w, i) => <span key={i} style={{ "--i": i } as React.CSSProperties}>{w} </span>)}</h2>;
};
