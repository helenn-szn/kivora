"use client";
import { DAppKitProvider, useCurrentAccount, useCurrentClient, useDAppKit } from "@mysten/dapp-kit-react";
import { useEffect, useState } from "react";
import { cantSend, fromMist, mostOut, sending, toMist } from "@/lib/send.ts";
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
  const { disconnectWallet, signAndExecuteTransaction } = useDAppKit();
  const client = useCurrentClient();
  const [sui, setSui] = useState<bigint | null>(null);
  const [problem, setProblem] = useState("");
  const look = async () => {
    setProblem("");
    try {
      const { balance } = await client.core.getBalance({ owner: address });
      setSui(BigInt(balance.balance));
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
  const send = async (to: string, amount: bigint): Promise<Sent> => {
    let digest = "";
    try {
      const r = await signAndExecuteTransaction({ transaction: sending(address, to, amount) });
      digest = (r.Transaction ?? r.FailedTransaction)!.digest;
      // Asked from Sui itself. What the wallet says isn't taken as proof.
      const seen = await client.core.waitForTransaction({ digest, timeout: 30000, include: { effects: true } });
      if (!seen.Transaction) return { problem: "Sui turned it down, so nothing was sent." };
      look();
      return { digest };
    } catch (e) {
      console.error("withdraw", e);
      // It went out, but Sui was slow to answer. Saying it failed could make them send it twice.
      if (digest) return { digest, unsure: true };
      return { problem: /reject|denied|cancel|closed/i.test(String((e as Error)?.message ?? e)) ? "You turned it down in your wallet, so nothing was sent." : "It didn't go through. Check your wallet is on Testnet and your balance here, then try again." };
    }
  };
  return <Purse address={address} sui={sui} problem={problem} onLook={look} onSend={send} onLeave={() => disconnectWallet()} />;
}

export type Sent = { digest: string; /** Sent, but Sui hasn't confirmed it yet. */ unsure?: boolean } | { problem: string };
type PurseProps = { address: string; /** In MIST. Null until Sui answers. */ sui: bigint | null; problem: string; onLook: () => void; onSend: (to: string, amount: bigint) => Promise<Sent>; onLeave: () => void };

/** The balance, with a way in and a way out. */
export function Purse({ address, sui, problem, onLook, onSend, onLeave }: PurseProps) {
  const [open, setOpen] = useState<"in" | "out" | null>(null);
  return (
    <>
      <div className="suib"><strong>{sui === null ? "…" : (Number(sui) / 1e9).toLocaleString("en", { maximumFractionDigits: 3 })} SUI</strong><span className="mute">{shortAddress(address)}</span></div>
      {problem && <p className="err" role="alert">{problem}</p>}
      <div className="two">
        <button className={open === "in" ? "btn" : "btn alt"} aria-expanded={open === "in"} onClick={() => setOpen(open === "in" ? null : "in")}>Deposit</button>
        <button className={open === "out" ? "btn" : "btn alt"} aria-expanded={open === "out"} onClick={() => setOpen(open === "out" ? null : "out")}>Withdraw</button>
      </div>
      {open === "in" && <Deposit address={address} />}
      {open === "out" && <Withdraw me={address} balance={sui} onSend={onSend} />}
      <div className="row">
        <button className="chip" onClick={onLook}><Icon name="again" />Check again</button>
        <button className="chip" onClick={onLeave}>Disconnect</button>
      </div>
    </>
  );
}

function Deposit({ address }: { address: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="moves">
      <p><strong>Send Testnet SUI to this address</strong></p>
      <code>{address}</code>
      <button className="btn" onClick={() => copyText(address).then(setCopied)}>{copied ? "Copied" : "Copy address"}</button>
      <a className="btn alt" href={`https://faucet.sui.io/?address=${address}&network=testnet`} target="_blank" rel="noreferrer">Get free test SUI</a>
      <p className="mute">Testnet coins are free practice coins. Don&apos;t send real money here.</p>
    </div>
  );
}

function Withdraw({ me, balance, onSend }: { me: string; balance: bigint | null; onSend: PurseProps["onSend"] }) {
  const [to, setTo] = useState("");
  const [text, setText] = useState("");
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState("");
  const [sent, setSent] = useState<{ digest: string; unsure?: boolean; amount: string } | null>(null);
  const amount = toMist(text);
  if (sent)
    return (
      <div className="moves" role="status">
        <p><strong>{sent.unsure ? "Sent, waiting for Sui" : `${sent.amount} SUI sent`}</strong></p>
        {sent.unsure && <p className="mute">Look it up before you try again, so you don&apos;t send it twice.</p>}
        <a className="btn alt" href={`https://suiscan.xyz/testnet/tx/${sent.digest}`} target="_blank" rel="noreferrer">See it on Sui</a>
        <button className="btn alt" onClick={() => { setSent(null); setTo(""); setText(""); setSure(false); }}>Send more</button>
      </div>
    );
  if (sure)
    return (
      <div className="moves">
        <p><strong>Send {fromMist(amount!)} SUI?</strong></p>
        <p className="mute">To this address. Check it, because nobody can undo this.</p>
        <code>{to.trim().toLowerCase()}</code>
        {said && <p className="err" role="alert">{said}</p>}
        <button className="btn" disabled={busy} onClick={async () => {
          setBusy(true);
          setSaid("");
          const r = await onSend(to, amount!);
          setBusy(false);
          if ("problem" in r) setSaid(r.problem);
          else setSent({ ...r, amount: fromMist(amount!) });
        }}>{busy ? "Sending…" : "Yes, send it"}</button>
        <button className="btn alt" disabled={busy} onClick={() => { setSure(false); setSaid(""); }}>Change it</button>
      </div>
    );
  return (
    <form className="moves wform" onSubmit={(e) => {
      e.preventDefault();
      const no = balance === null ? "Your balance hasn't loaded yet. Press Check again." : cantSend(to, amount, me, balance);
      setSaid(no);
      setSure(!no);
    }}>
      <label>Send to<input type="text" value={to} onChange={(e) => setTo(e.target.value)} placeholder="0x…" autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} required /></label>
      <label>Amount in SUI<span className="most"><input type="text" inputMode="decimal" value={text} onChange={(e) => setText(e.target.value)} placeholder="0.0" autoComplete="off" required /><button type="button" className="chip" disabled={!balance || !mostOut(balance)} onClick={() => setText(fromMist(mostOut(balance!)))}>Max</button></span></label>
      {said && <p className="err" role="alert">{said}</p>}
      <button className="btn">Continue</button>
      <p className="mute">This sends Testnet SUI. Your test dollars aren&apos;t coins, so they can&apos;t be withdrawn.</p>
    </form>
  );
}
