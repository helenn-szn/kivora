"use client";
import { useDAppKit, useWallets, type UiWallet } from "@mysten/dapp-kit-react";
import { useState } from "react";
import { isGoogleWallet } from "@/lib/sui.ts";
import { GoogleMark, Icon } from "./bits.tsx";

/** The ways to get a wallet: Google, which makes one, or a wallet they already have. */
export function useConnect(onSay: (problem: string) => void, onDone?: (w: UiWallet) => void) {
  const { connectWallet } = useDAppKit();
  const wallets = useWallets();
  const [busy, setBusy] = useState("");
  const connect = async (wallet: UiWallet) => {
    setBusy(wallet.name);
    onSay("");
    try {
      onDone?.(wallet);
      await connectWallet({ wallet });
    } catch (e) {
      onSay(/popup/i.test(String(e)) && !/closed/i.test(String(e)) ? "Your browser blocked Google's window. Allow pop-ups for Kivora and try again." : "Nothing was connected. Try again when you're ready.");
    }
    setBusy("");
  };
  const google = wallets.find((w) => isGoogleWallet(w));
  return { connect, busy, google, others: wallets.filter((w) => w !== google) };
}

/** Google first, because most people have it. The list of wallets only opens when there's more than one. */
export function ConnectWallet({ onSay, own }: { onSay: (problem: string) => void; /** Only wallets they already have. A new one from Google would be empty. */ own?: boolean }) {
  const { connect, busy, google: found, others } = useConnect(onSay);
  const google = own ? undefined : found;
  const [open, setOpen] = useState(false);
  return (
    <>
      {google && <button className="btn" disabled={!!busy} onClick={() => connect(google)}><span className="gmark"><GoogleMark /></span>{busy === google.name ? "Waiting for Google…" : "Sign in with Google"}</button>}
      {open ? others.map((w) => (
        <button key={w.name} className="btn alt" disabled={!!busy} onClick={() => connect(w)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={w.icon} alt="" />{w.name}
        </button>
      )) : (
        <button className={google ? "btn alt" : "btn"} disabled={!!busy || !others.length} onClick={() => (others.length === 1 ? connect(others[0]) : setOpen(true))}><Icon name="wallet" />{busy && busy !== google?.name ? "Waiting for your wallet…" : google ? "Use a Sui wallet" : "Connect Sui wallet"}</button>
      )}
    </>
  );
}
