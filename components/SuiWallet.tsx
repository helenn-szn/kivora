"use client";
import { DAppKitProvider, useCurrentAccount, useCurrentClient, useDAppKit } from "@mysten/dapp-kit-react";
import { useEffect, useState } from "react";
import { kit, shortAddress } from "@/lib/sui.ts";
import { Icon } from "./bits.tsx";
import { copyText } from "@/lib/copy.ts";
import { ConnectWallet } from "./Connect.tsx";

/** The player's own wallet on Sui's practice network. Loaded in the browser only, because that's where wallets live. */
export default function SuiWallet() {
  return (
    <DAppKitProvider dAppKit={kit}>
      <section className="card suiw">
        <div className="chead"><h2>Your Sui wallet</h2><span className="chips">Testnet</span></div>
        <Inside />
      </section>
    </DAppKitProvider>
  );
}

const Inside = () => {
  const account = useCurrentAccount();
  return account ? <Connected key={account.address} address={account.address} /> : <Connect />;
};

function Connect() {
  const [problem, setProblem] = useState("");
  return (
    <>
      <p className="mute">Testnet is Sui&apos;s practice network. The money there is free and pretend.</p>
      <ConnectWallet onSay={setProblem} />
      {problem && <p className="err" role="alert">{problem}</p>}
      <p className="mute">No wallet yet? Signing in with Google makes one, with nothing to install and no recovery phrase. Kivora never sees your Google password.</p>
    </>
  );
}

function Connected({ address }: { address: string }) {
  const { disconnectWallet } = useDAppKit();
  const client = useCurrentClient();
  const [sui, setSui] = useState<number | null>(null);
  const [problem, setProblem] = useState("");
  const [said, setSaid] = useState("");
  const look = async () => {
    setProblem("");
    try {
      const { balance } = await client.core.getBalance({ owner: address });
      setSui(Number(balance.balance) / 1e9);
    } catch {
      setProblem("Couldn't reach Sui. Try again in a moment.");
    }
  };
  // Free SUI arrives while they're on the faucet's page, so look again when they come back.
  useEffect(() => {
    look();
    const back = () => void (document.visibilityState === "visible" && look());
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, []);
  const copy = () => copyText(address).then((ok) => setSaid(ok ? "Address copied." : address));
  return (
    <>
      <div className="suib">
        <strong>{sui === null ? "…" : sui.toLocaleString("en", { maximumFractionDigits: 3 })} SUI</strong>
        <button className="chip" onClick={copy} aria-label={`Copy your address, ${address}`}>{shortAddress(address)}</button>
      </div>
      {problem && <p className="err" role="alert">{problem}</p>}
      <a className="btn" href="https://faucet.sui.io/" target="_blank" rel="noreferrer" onClick={copy}>Get free test SUI</a>
      <p className="mute" aria-live="polite">{said || "We'll copy your address. On the next page, pick Testnet and paste it."}</p>
      <div className="row">
        <button className="chip" onClick={look}><Icon name="again" />Check again</button>
        <button className="chip" onClick={() => disconnectWallet()}>Disconnect</button>
      </div>
    </>
  );
}
