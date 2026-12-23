"use client";
import { DAppKitProvider, useCurrentAccount, useDAppKit, useWallets, type UiWallet } from "@mysten/dapp-kit-react";
import { useEffect, useRef, useState } from "react";
import { walletLogin, walletMessage } from "@/lib/account.ts";
import { kit, shortAddress } from "@/lib/sui.ts";
import { Icon } from "./bits.tsx";

type Props = { onSay: (s: string) => void };

/** Logging in with a Sui wallet. Connecting shows who they are, and signing a free message proves it. */
export default function WalletLogin(p: Props) {
  return <DAppKitProvider dAppKit={kit}><Inside {...p} /></DAppKitProvider>;
}
const Inside = (p: Props) => {
  const account = useCurrentAccount();
  return account ? <Prove key={account.address} address={account.address} {...p} /> : <Pick {...p} />;
};

function Pick({ onSay }: Props) {
  const { connectWallet } = useDAppKit();
  const wallets = useWallets();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const connect = async (wallet: UiWallet) => {
    setBusy(true);
    onSay("");
    try {
      await connectWallet({ wallet });
    } catch {
      onSay("Nothing was connected. Try again when you're ready.");
      setBusy(false);
    }
  };
  if (open)
    return wallets.map((w) => (
      <button key={w.name} type="button" className="btn light" disabled={busy} onClick={() => connect(w)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={w.icon} alt="" />{w.name}
      </button>
    ));
  return (
    <button type="button" className="btn light" disabled={busy || !wallets.length} onClick={() => (wallets.length === 1 ? connect(wallets[0]) : setOpen(true))}>
      <Icon name="wallet" />{busy ? "Waiting for your wallet…" : "Connect Sui wallet"}
    </button>
  );
}

type Message = { code: string; message: string; at: number };

function Prove({ address, onSay }: Props & { address: string }) {
  const { signPersonalMessage, disconnectWallet } = useDAppKit();
  const [busy, setBusy] = useState(false);
  // Asked for early, so the wallet's window opens straight from the tap and isn't blocked as a pop-up.
  const ready = useRef<Promise<Message> | null>(null);
  const ask = () => (ready.current = walletMessage(address).then((m) => ({ ...m, at: Date.now() })));
  useEffect(() => void ask().catch(() => {}), []);
  const login = async () => {
    setBusy(true);
    onSay("");
    try {
      let m = await (ready.current ?? ask()).catch(ask);
      if (Date.now() - m.at > 4 * 60000) m = await ask();
      let signature: string;
      try {
        ({ signature } = await signPersonalMessage({ message: new TextEncoder().encode(m.message) }));
      } catch {
        onSay("You didn't sign, so you're not logged in. It's free to sign.");
        return setBusy(false);
      }
      const no = await walletLogin(address, m.code, signature);
      if (!no) return; // The page moves on by itself.
      onSay(no);
      ask().catch(() => {});
    } catch {
      onSay("Couldn't reach Kivora. Check your internet and try again.");
    }
    setBusy(false);
  };
  return (
    <>
      <button type="button" className="btn light" disabled={busy} onClick={login}><Icon name="wallet" />{busy ? "Waiting for your wallet…" : `Log in as ${shortAddress(address)}`}</button>
      <p className="hint">Your wallet will ask you to sign a message. It&apos;s free, and no money moves. <button type="button" onClick={() => disconnectWallet()}>Use another wallet</button></p>
    </>
  );
}
