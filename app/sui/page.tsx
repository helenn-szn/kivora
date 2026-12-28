import type { Metadata } from "next";
import Link from "next/link";
import { Brand, Icon3 } from "@/components/bits.tsx";
import { CopyId } from "@/components/CopyId.tsx";
import { ownerNote } from "@/components/CourseArt.tsx";
import { BOOK, KIVO_WALLET, PACKAGE, onSui } from "@/lib/certificate.ts";
import { DEPOSITS, canHold } from "@/lib/deposit.ts";
import { LOCK } from "@/lib/vault.ts";

export const metadata: Metadata = { title: "Kivora on Sui: check it yourself", description: "Every program, wallet and record Kivora has on Sui Testnet, with links to look at each one." };
const CODE = "https://github.com/helenn-szn/kivora/tree/main";

type Item = { icon: "cap" | "wallet" | "lock"; name: string; does: string; cant: string; ids: [string, string, string][]; code: string };
const ITEMS: Item[] = [
  { icon: "cap", name: "Certificates", does: "Finish a course and one goes to your wallet. Kivora pays the fee.", cant: "It's soulbound, so nobody can sell it or send it on.", ids: [["Program", PACKAGE, onSui(PACKAGE)], ["Every one given out", BOOK, onSui(BOOK)]], code: "move" },
  ...(canHold ? [{ icon: "wallet" as const, name: "Course deposits", does: "You put 0.5 SUI down, and it's held until you finish.", cant: "It can only go back to the wallet it came from. Nobody can change that, us included.", ids: [["Program", DEPOSITS.package, onSui(DEPOSITS.package)], ["Every deposit made", DEPOSITS.ledger, onSui(DEPOSITS.ledger)]] as Item["ids"], code: "move-deposit" }] : []),
  { icon: "lock", name: "Lofi's memory", does: "The rule Seal checks before it unlocks what you've asked Lofi.", cant: "Only your wallet passes. Nobody can change that, us included.", ids: [["Program", LOCK, onSui(LOCK)]], code: "move-memory" },
];
const STEPS = [
  { who: "You", what: "Ask Lofi something", text: "It stays on your device unless you turn the lock on." },
  { who: "Seal", logo: "seal-logo.svg", what: "Locks it", text: "In your browser, before it goes anywhere." },
  { who: "Walrus", logo: "walrus-mascot.webp", what: "Stores the locked file", text: "Anyone can download it. All they get is scrambled." },
  { who: "Your wallet", what: "Opens it again", text: "Two of three separate key services must agree it's you." },
];

/** Everything Kivora has on Sui, in one place, for anyone who'd rather check than believe. */
export default function Page() {
  return (
    <div className="legal suipage">
      <header className="main"><Link href="/" aria-label="Kivora home"><Brand /></Link><h1>Check it yourself</h1><p>Everything Kivora has on Sui Testnet, the practice network. Open any of it.</p></header>
      <main>
        <ul className="onsui">
          {ITEMS.map((x) => (
            <li key={x.name}>
              <Icon3 name={x.icon} />
              <div><h2>{x.name}</h2><p>{x.does} <b>{x.cant}</b></p></div>
              <dl>
                {x.ids.map(([what, id, href]) => <div key={id}><dt>{what}</dt><dd><CopyId id={id} /><a href={href} target="_blank" rel="noreferrer">See it on Sui</a></dd></div>)}
                <div><dt>The code</dt><dd><a href={`${CODE}/${x.code}`} target="_blank" rel="noreferrer">Read it on GitHub</a></dd></div>
              </dl>
            </li>
          ))}
        </ul>

        <h2>How Lofi remembers you, and we can&apos;t read it</h2>
        <ol className="flow">
          {STEPS.map((s, i) => (
            <li key={s.who}>
              {/* The owners' own files. Don't redraw, recolour or crop them. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="fmark">{s.logo ? <img src={`/brand/${s.logo}`} alt="" /> : <Icon3 name={s.who === "You" ? "mic" : "wallet"} />}</span>
              <small>{i + 1}. {s.who}</small><strong>{s.what}</strong><p>{s.text}</p>
            </li>
          ))}
        </ol>
        <p>Lofi&apos;s live answers come from an AI company called Groq, so they see a question when you ask it. The saved copy is what nobody else can open.</p>

        <h2>Also on Sui</h2>
        <ul>
          <li><b>Sign in with Google.</b> zkLogin turns it into a Sui wallet. There&apos;s nothing to install and no recovery phrase.</li>
          <li><b>Your Lofi NFT.</b> Wear a Mystic Yeti as your face. Kivora asks Sui Mainnet who owns it, and only looks.</li>
          <li><b>Kivora&apos;s wallet.</b> It gives out certificates and winners&apos; badges, sends deposits back and pays those fees. <a href={`https://suiscan.xyz/testnet/account/${KIVO_WALLET}`} target="_blank" rel="noreferrer">See what it has done</a></li>
        </ul>
        <div className="acts"><Link className="btn" href="/">Learn Sui with Lofi</Link><a className="btn alt" href="https://github.com/helenn-szn/kivora" target="_blank" rel="noreferrer">Read all the code</a></div>
        <p className="mute small">{ownerNote("walrus")} {ownerNote("seal")}</p>
      </main>
    </div>
  );
}
