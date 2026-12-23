"use client";
import { createDAppKit, DAppKitProvider, useCurrentAccount, useCurrentClient, useDAppKit, useWallets } from "@mysten/dapp-kit-react";
import { SuiGrpcClient } from "@mysten/sui/grpc";
import { useEffect, useState } from "react";
import { Icon } from "./bits.tsx";

// Testnet only for now. Mainnet joins this list when there's something of ours on it.
const kit = createDAppKit({
  networks: ["testnet"],
  createClient: (network) => new SuiGrpcClient({ network, baseUrl: "https://fullnode.testnet.sui.io:443" }),
  slushWalletConfig: { appName: "Kivora" },
});
declare module "@mysten/dapp-kit-react" {
  interface Register {
    dAppKit: typeof kit;
  }
}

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
  const { connectWallet } = useDAppKit();
  const wallets = useWallets();
  const [busy, setBusy] = useState("");
  const [problem, setProblem] = useState("");
  return (
    <>
      <p className="mute">Testnet is Sui&apos;s practice network. The money there is free and pretend.</p>
      {wallets.map((w) => (
        <button
          key={w.name}
          className="btn"
          disabled={!!busy}
          onClick={async () => {
            setBusy(w.name);
            setProblem("");
            try {
              await connectWallet({ wallet: w });
            } catch {
              setProblem("Nothing was connected. Try again when you're ready.");
            }
            setBusy("");
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={w.icon} alt="" />{busy === w.name ? "Waiting for your wallet…" : `Connect ${w.name}`}
        </button>
      ))}
      {problem && <p className="err" role="alert">{problem}</p>}
      <p className="mute">No wallet yet? Slush is free, and you can make one with your Google account. Kivora never sees your recovery phrase, and never asks for it.</p>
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
  const copy = () => navigator.clipboard.writeText(address).then(() => setSaid("Address copied."), () => setSaid(address));
  return (
    <>
      <div className="suib">
        <strong>{sui === null ? "…" : sui.toLocaleString("en", { maximumFractionDigits: 3 })} SUI</strong>
        <button className="chip" onClick={copy} aria-label={`Copy your address, ${address}`}>{address.slice(0, 6)}…{address.slice(-4)}</button>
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
