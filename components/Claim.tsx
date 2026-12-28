"use client";
import { DAppKitProvider, useCurrentAccount, useDAppKit } from "@mysten/dapp-kit-react";
import { useState } from "react";
import { onSui } from "@/lib/certificate.ts";
import { kit, shortAddress } from "@/lib/sui.ts";
import { certLines, isWin } from "@/lib/certlook.ts";
import { CertActs } from "./CertActs.tsx";
import { CertCard } from "./CertCard.tsx";
import { ConnectWallet } from "./Connect.tsx";

type Props = {
  /** The course they finished, or the contest they won. */
  course: string;
  /** What goes on it. */
  player: string;
  level: string;
  /** Its ID, once they have it. */
  mine?: string;
  /** Asks for it. Gives back what to say when it didn't work, or "". */
  onClaim: (to: string) => Promise<string>;
};

/** Getting the certificate for a finished course: connect a wallet, and tap once. */
export default function Claim(p: Props) {
  return (
    <section className={p.mine ? "card claim have" : "card claim"}>
      {p.mine
        // The real one, drawn from what's on Sui.
        // eslint-disable-next-line @next/next/no-img-element
        ? <a className="cpic" href={`/c/${p.mine}`} target="_blank"><img src={`/c/${p.mine}/opengraph-image`} alt={`${p.player} ${certLines(p).did}`} width={1200} height={630} /></a>
        : <CertCard c={{ course: p.course, player: p.player, level: p.level, finished: Date.now() }} />}
      <div>
        {p.mine ? <Got {...p} id={p.mine} /> : <DAppKitProvider dAppKit={kit}><Get {...p} /></DAppKitProvider>}
      </div>
    </section>
  );
}

const Got = ({ course, level, id }: Props & { id: string }) => (
  <>
    <h2>It&apos;s yours, and it&apos;s on Sui</h2>
    <p>It&apos;s soulbound: locked to your wallet for good. Nobody can sell it, send it or copy it.</p>
    <CertActs id={id} course={course} level={level} mine={id} />
    <a className="mute" href={onSui(id)} target="_blank" rel="noreferrer">Check it on Sui yourself</a>
  </>
);

function Get({ course, level, onClaim }: Props) {
  const win = isWin(level);
  const { disconnectWallet } = useDAppKit();
  const account = useCurrentAccount();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const claim = async () => {
    setBusy(true);
    setProblem("");
    setProblem(await onClaim(account!.address));
    setBusy(false);
  };
  return (
    <>
      <h2>{win ? "Get your winner's badge" : "Get your certificate"}</h2>
      <p>You {certLines({ course, level }).did}. We&apos;ll lock this to your Sui wallet, and we pay the fee.</p>
      {account ? (
        <button className="btn" disabled={busy} onClick={claim}>{busy ? "Putting it on Sui…" : `Send it to ${shortAddress(account.address)}`}</button>
      ) : (
        <ConnectWallet onSay={setProblem} />
      )}
      {problem && <p className="err" role="alert">{problem}</p>}
      <p className="mute small">
        {account ? <>Your username and {win ? "score" : "level"} will be on it, and anyone can see them. You can&apos;t move it to another wallet later. <button className="swap" onClick={() => disconnectWallet()}>Use another wallet</button></> : "No wallet yet? Signing in with Google makes one. There's nothing to install."}
      </p>
    </>
  );
}
