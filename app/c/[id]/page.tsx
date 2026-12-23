import type { Metadata } from "next";
import Link from "next/link";
import { CertCard } from "@/components/CertCard.tsx";
import { onSui } from "@/lib/certificate.ts";
import { find } from "@/lib/issuer.ts";

type Props = { params: Promise<{ id: string }> };
/** null means there isn't one. undefined means Sui didn't answer. */
const look = async (id: string) => find(id).catch(() => undefined);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await look((await params).id);
  return c ? { title: `${c.player} finished ${c.course} on Kivora`, description: "A certificate on Sui. Anyone can check it, and nobody can buy it." } : { title: "Kivora certificate" };
}

/** A certificate anyone can open. Everything on it is read from Sui, not from Kivora. */
export default async function Page({ params }: Props) {
  const { id } = await params;
  const c = await look(id);
  return (
    <main className="certpage">
      {c ? (
        <>
          <CertCard c={c} />
          <div className="card about">
            <h1>This one is real</h1>
            <p>This page read it from Sui just now. It was given to one wallet, and it can&apos;t be sold or passed on.</p>
            <dl>
              <dt>Held by</dt><dd>{c.owner}</dd>
              <dt>Certificate</dt><dd>{c.id}</dd>
              <dt>Network</dt><dd>Sui Testnet, the practice network</dd>
            </dl>
            <div className="acts"><a className="btn alt" href={onSui(c.id)} target="_blank" rel="noreferrer">Check it on Sui</a><Link className="btn" href="/">Learn Sui with Kivo</Link></div>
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
