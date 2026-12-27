"use client";
import { DAppKitProvider, useCurrentAccount, useCurrentWallet, useDAppKit } from "@mysten/dapp-kit-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { walletLogin, walletMessage } from "@/lib/account.ts";
import { FROM, insideApp } from "@/lib/home.ts";
import { isGoogleWallet, kit, shortAddress } from "@/lib/sui.ts";
import { GoogleMark } from "./bits.tsx";
import { useConnect } from "./Connect.tsx";

type Props = { onSay: (s: string) => void; /** The button for using an email, which sits between the two. */ email: ReactNode };

/** Logging in with Google, which opens a Sui wallet. Connecting shows who they are, and signing a free message proves it. */
export default function WalletLogin(p: Props) {
  return <DAppKitProvider dAppKit={kit}><Inside {...p} /></DAppKitProvider>;
}
const Inside = (p: Props) => {
  const account = useCurrentAccount();
  const wallet = useCurrentWallet();
  return account && wallet && isGoogleWallet(wallet) ? <Prove key={account.address} address={account.address} {...p} /> : <Pick {...p} />;
};

// Set by the tap on Google, so coming back to this page later doesn't log anyone in by itself.
let tapped = false;

function Pick({ onSay, email }: Props) {
  const { connect, busy, google } = useConnect(onSay, () => {
    tapped = true;
    try { localStorage.setItem(FROM, location.pathname); } catch {} // Only a help for the way back.
  });
  if (insideApp(navigator.userAgent)) return <>{email}<p className="hint">Google can&apos;t open inside this app. To use it, open Kivora in Chrome or Safari.</p></>;
  return (
    <>
      {google && <button type="button" className="btn" disabled={!!busy} onClick={() => connect(google)}><span className="gmark"><GoogleMark /></span>{busy ? "Waiting for Google…" : "Continue with Google"}</button>}
      {email}
    </>
  );
}

type Message = { code: string; message: string; at: number };

function Prove({ address, onSay, email }: Props & { address: string }) {
  const { signPersonalMessage, disconnectWallet } = useDAppKit();
  const [busy, setBusy] = useState(false);
  // Asked for early, so the wallet's window opens straight from the tap and isn't blocked as a pop-up.
  const ready = useRef<Promise<Message> | null>(null);
  const ask = () => (ready.current = walletMessage(address).then((m) => ({ ...m, at: Date.now() })));
  useEffect(() => {
    if (!tapped) return void disconnectWallet(); // Left over from someone who didn't log out.
    ask().catch(() => {});
    void login();
    tapped = false;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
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
        onSay("Google let you in, but Sui didn't answer. Try again in a moment.");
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
      <button type="button" className="btn" disabled={busy} onClick={login}><span className="gmark"><GoogleMark /></span>{busy ? "Signing you in…" : `Log in as ${shortAddress(address)}`}</button>
      <p className="hint">Your Google account opens the same Sui wallet every time. <button type="button" onClick={() => disconnectWallet()}>Use another account</button></p>
      {email}
    </>
  );
}
