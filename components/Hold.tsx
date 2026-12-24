"use client";
import { DAppKitProvider, useCurrentAccount, useCurrentClient, useDAppKit } from "@mysten/dapp-kit-react";
import { useEffect, useState } from "react";
import { HOLD, HOLD_SAID, putDown, type HeldNow } from "@/lib/deposit.ts";
import { kit, shortAddress } from "@/lib/sui.ts";
import { ConnectWallet } from "./Connect.tsx";

type Props = {
  course: { id: string; name: string };
  /** Asks the server about this deposit. */
  onAsk: () => Promise<HeldNow | { problem: string }>;
  /** Sui has it, or already gave it back. */
  onHeld: (now: HeldNow) => void;
};

/** Putting a real deposit down on Testnet. One button, which changes as they get closer. */
export default function Hold(p: Props) {
  return <DAppKitProvider dAppKit={kit}><Put {...p} /></DAppKitProvider>;
}

function Put({ course, onAsk, onHeld }: Props) {
  const account = useCurrentAccount();
  const client = useCurrentClient();
  const { signAndExecuteTransaction, disconnectWallet } = useDAppKit();
  const me = account?.address;
  const [balance, setBalance] = useState<bigint | null>(null);
  const [busy, setBusy] = useState("");
  const [problem, setProblem] = useState("");
  const look = () => {
    if (me) client.core.getBalance({ owner: me }).then((r) => { setBalance(BigInt(r.balance.balance)); setProblem(""); }, () => setProblem("Couldn't reach Sui. Try again in a moment."));
  };
  // Free coins arrive while they're on the faucet's page, so look again when they come back.
  useEffect(() => {
    setBalance(null);
    look();
    const back = () => void (document.visibilityState === "visible" && look());
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, [me]);
  const enough = balance !== null && balance > HOLD + 20_000_000n;

  const put = async () => {
    setProblem("");
    setBusy("Checking…");
    let signed = false;
    try {
      // Asked first, in case it's already there from a try that was cut off.
      const now = await onAsk();
      if ("problem" in now) throw new Error(now.problem);
      if (now.state !== "none") return onHeld(now);
      setBusy("Check your wallet…");
      const r = await signAndExecuteTransaction({ transaction: putDown(me!, course.name, now.claim) });
      signed = true;
      setBusy("Waiting for Sui…");
      await client.core.waitForTransaction({ digest: (r.Transaction ?? r.FailedTransaction)!.digest, timeout: 30000 });
      // What the wallet says isn't taken as proof. The server looks on Sui itself.
      const after = await onAsk();
      if (!("problem" in after) && after.state !== "none") return onHeld(after);
      setProblem("Sui doesn't show it yet. Tap again in a moment. You won't be charged twice.");
    } catch (e) {
      console.error("deposit", e);
      setProblem(
        signed ? "It was sent, but we lost touch with Sui. Tap again and we'll look for it. You won't be charged twice."
        : /reject|denied|cancel|closed/i.test(String((e as Error)?.message ?? e)) ? "You turned it down in your wallet, so nothing moved."
        : (e as Error)?.message === "login" ? "Your login ran out. Log in again, then come back."
        : "It didn't go through, and nothing moved. Check that your wallet is on Testnet, then try again.");
    }
    setBusy("");
  };

  return (
    <div className="hold">
      {!me ? <ConnectWallet onSay={setProblem} />
        : balance === null && !problem ? <button className="btn light" disabled>Checking your balance…</button>
        : enough ? <button className="btn light" disabled={!!busy} onClick={put}>{busy || `Put ${HOLD_SAID} down`}</button>
        : (
          <>
            <a className="btn light" href={`https://faucet.sui.io/?address=${me}&network=testnet`} target="_blank" rel="noreferrer">Get free test SUI</a>
            <button className="btn alt" onClick={look}>I&apos;ve got it, check again</button>
          </>
        )}
      {problem && <p className="err" role="alert">{problem}</p>}
      <p className="test">
        {me ? <>From {shortAddress(me)}. <button className="swap" onClick={() => disconnectWallet()}>Use another wallet</button></> : "These are free practice coins, not real money. Using your own wallet? Set it to Testnet first."}
      </p>
    </div>
  );
}
