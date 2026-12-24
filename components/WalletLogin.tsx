"use client";
import { DAppKitProvider, useCurrentAccount, useCurrentWallet, useDAppKit } from "@mysten/dapp-kit-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { walletLogin, walletMessage } from "@/lib/account.ts";
import { isGoogleWallet, kit, shortAddress } from "@/lib/sui.ts";
import { GoogleMark, Icon } from "./bits.tsx";
import { useConnect } from "./Connect.tsx";

type Props = { onSay: (s: string) => void; /** The button for using an email, which sits between the two. */ email: ReactNode };

/** Logging in with a Sui wallet. Connecting shows who they are, and signing a free message proves it. */
export default function WalletLogin(p: Props) {
  return <DAppKitProvider dAppKit={kit}><Inside {...p} /></DAppKitProvider>;
}
const Inside = (p: Props) => {
  const account = useCurrentAccount();
  const wallet = useCurrentWallet();
  return account ? <Prove key={account.address} address={account.address} google={!!wallet && isGoogleWallet(wallet)} {...p} /> : <Pick {...p} />;
};

// Set by the tap on Google, so coming back to this page later doesn't log anyone in by itself.
let tapped = false;

function Pick({ onSay, email }: Props) {
  const { connect, busy, google, others } = useConnect(onSay, (w) => { tapped = isGoogleWallet(w); });
  const [open, setOpen] = useState(false);
  return (
    <>
      {google && <button type="button" className="btn" disabled={!!busy} onClick={() => connect(google)}><span className="gmark"><GoogleMark /></span>{busy === google.name ? "Waiting for Google…" : "Continue with Google"}</button>}
      {email}
      {open ? others.map((w) => (
        <button key={w.name} type="button" className="btn alt" disabled={!!busy} onClick={() => connect(w)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={w.icon} alt="" />{w.name}
        </button>
      )) : (
        <button type="button" className="btn alt" disabled={!!busy || !others.length} onClick={() => (others.length === 1 ? connect(others[0]) : setOpen(true))}>
          <Icon name="wallet" />{busy && busy !== google?.name ? "Waiting for your wallet…" : "Use a Sui wallet"}
        </button>
      )}
    </>
  );
}

type Message = { code: string; message: string; at: number };

function Prove({ address, google, onSay, email }: Props & { address: string; google: boolean }) {
  const { signPersonalMessage, disconnectWallet } = useDAppKit();
  const [busy, setBusy] = useState(false);
  // Asked for early, so the wallet's window opens straight from the tap and isn't blocked as a pop-up.
  const ready = useRef<Promise<Message> | null>(null);
  const ask = () => (ready.current = walletMessage(address).then((m) => ({ ...m, at: Date.now() })));
  useEffect(() => {
    if (google && !tapped) return void disconnectWallet(); // Left over from someone who didn't log out.
    ask().catch(() => {});
    if (google) void login();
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
        onSay(google ? "Google let you in, but Sui didn't answer. Try again in a moment." : "You didn't sign, so you're not logged in. It's free to sign.");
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
      <button type="button" className="btn" disabled={busy} onClick={login}>{google ? <span className="gmark"><GoogleMark /></span> : <Icon name="wallet" />}{busy ? (google ? "Making your wallet…" : "Waiting for your wallet…") : `Log in as ${shortAddress(address)}`}</button>
      <p className="hint">{google ? "Google opened a Sui wallet for you. The first time takes a few seconds." : <>Your wallet will ask you to sign a message. It&apos;s free, and no money moves.</>} <button type="button" onClick={() => disconnectWallet()}>Use another wallet</button></p>
      {email}
    </>
  );
}
