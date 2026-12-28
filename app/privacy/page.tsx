import type { Metadata } from "next";
import Link from "next/link";
import { Brand } from "@/components/bits.tsx";

export const metadata: Metadata = { title: "Privacy at Kivora", description: "What Kivora keeps about you, who else sees it, and how to have it deleted." };
const MAIL = "tunmisealabi62@gmail.com";

/** The privacy policy. Keep it true: change it whenever what we store or who we send it to changes. */
export default function Page() {
  return (
    <div className="legal">
      <header className="main"><Link href="/" aria-label="Kivora home"><Brand /></Link><h1>Privacy</h1><p>Last changed 24 December 2026</p></header>
      <main>
        <p>Kivora is a free Sui course made by a team of two for a hackathon. We don&apos;t show ads, we don&apos;t sell anything about you, and we don&apos;t track you on other sites.</p>
        <h2>What we keep</h2>
        <ul>
          <li><b>Your account.</b> Your username, your character, and either your email or your Sui wallet&apos;s address. If you use an email, your password is stored scrambled, so we can&apos;t read it. If you join a contest as a guest, it&apos;s only the name you type and your character.</li>
          <li><b>Your progress.</b> Lessons, answers, XP, badges, contests and your test dollars, so they&apos;re there when you come back.</li>
          <li><b>What you make.</b> Contests you host, and any flyer you upload. Anyone with the contest&apos;s link can see those.</li>
        </ul>
        <h2>If you sign in with Google</h2>
        <p>Google tells us one thing: an ID that stands for your account. We don&apos;t ask for your name, email, contacts or files. Your browser passes that ID to Enoki, a service by Mysten Labs, which turns it into your Sui wallet&apos;s address. We keep the address, not your Google ID. We use it only to let you in and to give you a wallet.</p>
        <h2>Who else sees something</h2>
        <ul>
          <li><b>Supabase and Vercel</b> store our data and run the site.</li>
          <li><b>Groq</b> runs Lofi&apos;s AI. What you say to him in class or ask him goes there, with your username and a few related things he remembers.</li>
          <li><b>ElevenLabs</b> makes Lofi&apos;s voice. When he answers you out loud, the words of his answer go there. Your question and your name don&apos;t, unless he repeats them.</li>
          <li><b>Your browser&apos;s maker</b> may turn your speech into text when you use the microphone. We never receive or keep the sound.</li>
          <li><b>Other players</b> see your username, character, XP and contest scores.</li>
        </ul>
        <h2>What&apos;s public for good</h2>
        <p>Sui is a public record. If you claim a certificate, your username and level are on it. A winner&apos;s badge shows your username, the contest&apos;s name, your place and your points. Nobody can remove either one, not even us. If you turn on Lofi&apos;s memory, a locked copy is kept on Walrus until its time runs out. Only your wallet can open it.</p>
        <h2>On your device</h2>
        <p>We save your progress and your login in your browser. There are no advertising cookies.</p>
        <h2>Seeing it or deleting it</h2>
        <p>Write to <a href={`mailto:${MAIL}`}>{MAIL}</a> with your username. We&apos;ll send you what we have, or delete your account and everything in it. To take away Kivora&apos;s access to your Google account, open <a href="https://myaccount.google.com/connections" target="_blank" rel="noreferrer">your Google connections</a>.</p>
      </main>
    </div>
  );
}
