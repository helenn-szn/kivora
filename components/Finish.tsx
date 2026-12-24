"use client";
import dynamic from "next/dynamic";
import { STAKE, dealFor, stakeIn, type Course } from "@/lib/courses.ts";
import type { Save } from "@/lib/save.ts";
import { certLevel } from "@/lib/certlook.ts";
import { Icon, Teacher } from "./bits.tsx";
import { CertCard } from "./CertCard.tsx";

// Wallets only exist in the browser, so this part loads there.
const Claim = dynamic(() => import("./Claim.tsx"), { ssr: false, loading: () => <section className="card claim"><p className="mute">Loading your certificate…</p></section> });

type Props = {
  course: Course;
  save: Save;
  /** What the last battle or lesson earned, in words. */
  line?: string;
  /** Playing without an account yet. */
  guest: boolean;
  onClaim: (to: string) => Promise<string>;
  onJoin: () => void;
  onHome: () => void;
};

/** The end of a course: the money and the certificate, together. */
export function Finish({ course, save, line, guest, onClaim, onJoin, onHome }: Props) {
  const deal = dealFor(save, course);
  const held = save.held[course.id];
  const back = deal === "back";
  return (
    <section className="mid done">
      <header>
        <span className="kivo"><Teacher mood="flat" /></span>
        <div>
          <h1>You finished {course.name}</h1>
          <p>{line ?? "You kept your word. I had money on you quitting."}</p>
        </div>
      </header>
      {deal !== "free" && deal !== "none" && (
        <div className={back ? "refund" : "refund wait"} role="status">
          <b>+{held ? stakeIn(save, course) : `$${STAKE}`}</b>
          <span>
            <strong>{back ? "Back in your wallet" : "On its way back to your wallet"}</strong>
            {held ? (held.back && held.back !== "yes" ? <a href={`https://suiscan.xyz/testnet/tx/${held.back}`} target="_blank" rel="noreferrer">See it on Sui</a> : back ? "All of it, as promised" : "Sui usually needs a few seconds") : `All of it, as promised. You have $${save.wallet}.`}
          </span>
        </div>
      )}
      {guest ? (
        <section className="card claim">
          <CertCard c={{ course: course.name, player: save.name.trim() || "Your name", level: certLevel(save), finished: Date.now() }} />
          <div>
            <h2>Your certificate is waiting</h2>
            <p>Make a free account so we know who earned it. Then it goes to your Sui wallet, and we pay the fee.</p>
            <button className="btn" onClick={onJoin}>Save it and get the certificate</button>
          </div>
        </section>
      ) : (
        <Claim course={course.name} player={save.name.trim() || "You"} level={certLevel(save)} mine={save.certificates[course.id]} onClaim={onClaim} />
      )}
      <button className="btn plain" onClick={onHome}><Icon name="home" />{guest ? "Back to the start" : "Back home"}</button>
    </section>
  );
}

/** What judges see first: what this is, and two ways in. */
export function Judge({ taken, onBattle, onLesson, onHome }: { /** Someone is logged in on this device, and their progress is left alone. */ taken: boolean; onBattle: () => void; onLesson: () => void; onHome: () => void }) {
  return (
    <section className="commit main judge">
      <div className="cin">
        <div className="note"><span className="kivo"><Teacher mood="smug" /></span><p>{taken ? "You already have an account here. I'm not touching it." : "Judging me? Bold. Go on, then."}</p></div>
        <h1>{taken ? "Open this in a private window" : "Skip to the end of a course"}</h1>
        {taken ? (
          <p>This shortcut starts a fresh player, and it won&apos;t replace the one you&apos;re logged in as.</p>
        ) : (
          <>
            <p>We&apos;ve marked the nine lessons of Sui from zero as done and put $20 in test dollars down. Win one last battle and you&apos;ll see how a course ends. No account needed.</p>
            <ol>
              <li><b>Battle</b>Five questions. Lose, and you can try again.</li>
              <li><b>Finish</b>The $20 comes back, and your certificate is ready.</li>
              <li><b>Claim</b>An email and a Sui wallet put it on Testnet.</li>
            </ol>
          </>
        )}
        {taken ? <button className="btn light" onClick={onHome}>Go to Kivora</button> : (
          <>
            <button className="btn light" onClick={onLesson}><Icon name="mic" />Take a class with Lofi first</button>
            <button className="btn ghosty" onClick={onBattle}>Fight the last battle</button>
            <a className="swap" href="/sui">Check what&apos;s on Sui</a>
          </>
        )}
      </div>
    </section>
  );
}
