"use client";
import { DAppKitProvider, useCurrentAccount, useDAppKit } from "@mysten/dapp-kit-react";
import { useState } from "react";
import { onSui } from "@/lib/certificate.ts";
import { kit, shortAddress } from "@/lib/sui.ts";
import { ConnectWallet } from "./Connect.tsx";

type Props = {
  course: string;
  /** Its ID, once they have it. */
  mine?: string;
  /** Asks for it. Gives back what to say when it didn't work, or "". */
  onClaim: (to: string) => Promise<string>;
};

/** Getting the certificate for a finished course: connect a wallet, and tap once. */
export default function Claim(p: Props) {
  return (
    <section className="card claim">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/cert/medal.png" alt="" width={480} height={480} />
      <div>
        {p.mine ? <Got {...p} id={p.mine} /> : <DAppKitProvider dAppKit={kit}><Get {...p} /></DAppKitProvider>}
      </div>
    </section>
  );
}

function Got({ course, id }: Props & { id: string }) {
  const link = `${location.origin}/c/${id}`;
  const text = `I finished ${course} on Kivora, and a rude pufferfish had to put it in writing. My certificate is on Sui:`;
  return (
    <>
      <h2>Your certificate is on Sui</h2>
      <p>It&apos;s in your wallet for good. Nobody can sell it, take it or copy it.</p>
      <div className="acts">
        <a className="btn" href={link} target="_blank">See it</a>
        <a className="btn alt" href={`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(link)}`} target="_blank" rel="noreferrer">Post on X</a>
      </div>
      <a className="mute" href={onSui(id)} target="_blank" rel="noreferrer">Check it on Sui yourself</a>
    </>
  );
}

function Get({ course, onClaim }: Props) {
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
      <h2>Get your certificate</h2>
      <p>You finished {course}. We&apos;ll put the proof in your Sui wallet. It&apos;s free, and we pay the fee.</p>
      {account ? (
        <button className="btn" disabled={busy} onClick={claim}>{busy ? "Putting it on Sui…" : `Send it to ${shortAddress(account.address)}`}</button>
      ) : (
        <ConnectWallet onSay={setProblem} />
      )}
      {problem && <p className="err" role="alert">{problem}</p>}
      <p className="mute small">
        {account ? <>Your username and level will be on it, and anyone can see them. You can&apos;t move it to another wallet later. <button className="swap" onClick={() => disconnectWallet()}>Use another wallet</button></> : "No wallet yet? Signing in with Google makes one. There's nothing to install."}
      </p>
    </>
  );
}
