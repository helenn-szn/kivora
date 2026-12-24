"use client";
import { DAppKitProvider, useCurrentAccount, useCurrentClient, useDAppKit } from "@mysten/dapp-kit-react";
import { useEffect, useState } from "react";
import { publishDeposit, published } from "@/lib/publish.ts";
import { kit, shortAddress } from "@/lib/sui.ts";
import { ConnectWallet } from "./Connect.tsx";

/** What the wallet needs. Sui charges about 1.04 SUI to publish, whatever the size, and the free page may give less than that at once. */
const NEED = 1_160_000_000n;

export default function PublishStep() {
  return <DAppKitProvider dAppKit={kit}><Step /></DAppKitProvider>;
}

function Step() {
  const me = useCurrentAccount()?.address;
  const client = useCurrentClient();
  const { signAndExecuteTransaction } = useDAppKit();
  const [balance, setBalance] = useState<bigint | null>(null);
  const [busy, setBusy] = useState("");
  const [problem, setProblem] = useState("");
  const [done, setDone] = useState<{ package: string; ledger: string; cap: string; tx: string } | null>(null);
  const look = () => {
    if (me) client.core.getBalance({ owner: me }).then((r) => setBalance(BigInt(r.balance.balance)), () => setProblem("Couldn't reach Sui. Try again in a moment."));
  };
  useEffect(() => {
    look();
    const back = () => void (document.visibilityState === "visible" && look());
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, [me]);
  const publish = async () => {
    setProblem("");
    setBusy("Check your wallet…");
    try {
      const r = await signAndExecuteTransaction({ transaction: publishDeposit(me!) });
      const digest = (r.Transaction ?? r.FailedTransaction)!.digest;
      setBusy("Waiting for Sui…");
      const seen = await client.core.waitForTransaction({ digest, timeout: 30000, include: { effects: true, objectTypes: true } });
      if (!seen.Transaction) setProblem("Sui refused it. Send Claude a screenshot of this page.");
      else setDone({ ...published(seen.Transaction.objectTypes, seen.Transaction.effects.changedObjects), tx: digest });
    } catch (e) {
      console.error("publish", e);
      setProblem("It didn't go through. Check that your wallet is on Testnet, then try again.");
    }
    setBusy("");
  };
  if (done)
    return (
      <div className="hold">
        <h2>It&apos;s on Sui</h2>
        <p>Copy this and paste it to Claude. None of it is secret.</p>
        <textarea readOnly rows={6} value={`Deposit published\npackage ${done.package}\nledger ${done.ledger}\ncap ${done.cap}\ntransaction ${done.tx}`} onFocus={(e) => e.target.select()} />
        <button className="btn light" onClick={(e) => { navigator.clipboard.writeText(e.currentTarget.parentElement!.querySelector("textarea")!.value); e.currentTarget.textContent = "Copied"; }}>Copy</button>
      </div>
    );
  return (
    <div className="hold">
      {!me ? <ConnectWallet onSay={setProblem} />
        : balance === null ? <button className="btn light" disabled>Checking your balance…</button>
        : balance > NEED ? <button className="btn light" disabled={!!busy} onClick={publish}>{busy || "Publish it"}</button>
        : <><a className="btn light" href={`https://faucet.sui.io/?address=${me}&network=testnet`} target="_blank" rel="noreferrer">Get free test SUI</a><button className="btn alt" onClick={look}>I&apos;ve got it, check again</button></>}
      {problem && <p className="err" role="alert">{problem}</p>}
      <p className="test">{me ? `From ${shortAddress(me)}, with ${Number(balance ?? 0n) / 1e9} test SUI. It needs 1.16, so you may have to ask for free coins more than once.` : "Set your wallet to Testnet first."}</p>
    </div>
  );
}
