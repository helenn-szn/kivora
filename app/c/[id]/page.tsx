import type { Metadata } from "next";
import Link from "next/link";
import { CertActs } from "@/components/CertActs.tsx";
import { CertCard } from "@/components/CertCard.tsx";
import { PACKAGE, onSui } from "@/lib/certificate.ts";
import { certLines, isWin, shortId } from "@/lib/certlook.ts";
import { find } from "@/lib/issuer.ts";

type Props = { params: Promise<{ id: string }> };
/** null means there isn't one. undefined means Sui didn't answer. */
const look = async (id: string) => find(id).catch(() => undefined);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await look((await params).id);
  return c ? { title: `${c.player} ${certLines(c).did} on Kivora`, description: `A soulbound ${isWin(c.level) ? "winner's badge" : "certificate"} on Sui. Anyone can check it, and nobody can buy it.` } : { title: "Kivora certificate" };
}

/** A certificate anyone can open. Everything on it is read from Sui, not from Kivora. */
export default async function Page({ params }: Props) {
  const { id } = await params;
  const c = await look(id);
  return (
    <main className="certpage">
      {c ? (
        <>
          <CertCard c={c} owner={c.owner} />
          <div className="card about">
            <h1>This one is real</h1>
            <p>We read it from Sui just now. It&apos;s <b>soulbound</b>, which means it&apos;s locked to one wallet for good. The owner can throw it away, and nobody can sell it, send it or copy it, Kivora included.</p>
            <CertActs id={c.id} course={c.course} level={c.level} />
            <ul className="proof">
              <li><span>{isWin(c.level) ? "Winner's badge" : "Certificate"}</span><a href={onSui(c.id)} target="_blank" rel="noreferrer">{shortId(c.id)}</a></li>
              <li><span>Locked to</span><a href={`https://suiscan.xyz/testnet/account/${c.owner}`} target="_blank" rel="noreferrer">{shortId(c.owner)}</a></li>
              <li><span>The rule that locks it</span><a href={onSui(PACKAGE)} target="_blank" rel="noreferrer">{shortId(PACKAGE)}</a></li>
              <li><span>Network</span>Sui Testnet, for practice</li>
            </ul>
            <Link className="btn plain" href="/">Earn your own with Lofi</Link>
          </div>
        </>
      ) : (
        <div className="card about">
          <h1>{c === null ? "No such certificate" : "Sui isn't answering"}</h1>
          <p>{c === null ? "Kivora never issued one with this ID, or its owner threw it away." : "Try again in a moment."}</p>
          <Link className="btn" href="/">Go to Kivora</Link>
        </div>
      )}
    </main>
  );
}
