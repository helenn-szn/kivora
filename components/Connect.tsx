"use client";
import { useDAppKit, useWallets } from "@mysten/dapp-kit-react";
import { useState } from "react";
import { Icon } from "./bits.tsx";

/** One button that connects a Sui wallet. It shows a list only when there's more than one to pick from. */
export function ConnectWallet({ onSay }: { onSay: (problem: string) => void }) {
  const { connectWallet } = useDAppKit();
  const wallets = useWallets();
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const connect = async (wallet: (typeof wallets)[number]) => {
    setBusy(true);
    onSay("");
    try {
      await connectWallet({ wallet });
    } catch {
      onSay("Nothing was connected. Try again when you're ready.");
    }
    setBusy(false);
  };
  if (open)
    return wallets.map((w) => (
      <button key={w.name} className="btn alt" disabled={busy} onClick={() => connect(w)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={w.icon} alt="" />{w.name}
      </button>
    ));
  return <button className="btn" disabled={busy || !wallets.length} onClick={() => (wallets.length === 1 ? connect(wallets[0]) : setOpen(true))}><Icon name="wallet" />{busy ? "Waiting for your wallet…" : "Connect Sui wallet"}</button>;
}
