"use client";
import { DAppKitProvider, useCurrentAccount, useCurrentClient, useDAppKit } from "@mysten/dapp-kit-react";
import { Transaction } from "@mysten/sui/transactions";
import { useEffect, useState, type ReactNode } from "react";
import { kit, KIVO_WALLET, shortAddress } from "@/lib/sui.ts";
import { receiptFor, TASK_XP, type Receipt, type Task } from "@/lib/tasks.ts";
import { blobUrl, fetchBlob, lockAway, lockedFile, open, store } from "@/lib/vault.ts";
import { ConnectWallet } from "./Connect.tsx";
import { Icon, Icon3 } from "./bits.tsx";

type Props = { task: Task; /** The transaction or file, once it's done. */ proof?: string; onDone: (proof: string) => void; onBack: () => void };
const SEND = 100_000_000n; // 0.1 SUI
const sui = (mist: number) => `${(mist / 1e9).toLocaleString("en", { maximumFractionDigits: 9 })} SUI`;
const onSui = (digest: string) => `https://suiscan.xyz/testnet/tx/${digest}`;

/** Something to do for real on Testnet, with Kivora checking the network to see that it happened. */
export default function Doing(p: Props) {
  const Steps = { send: Send, store: Store, seal: SealIt }[p.task.id];
  return (
    <div className="cpage">
      <section className="ctop2 main taskhead">
        <div className="cin">
          <button className="ico" aria-label="Back" onClick={p.onBack}><Icon name="left" /></button>
          <Icon3 name={p.task.icon} />
          <h1>{p.task.title}</h1>
          <p>{p.task.learns}</p>
          <div className="facts"><span>Sui Testnet, so it&apos;s free</span><span>{p.proof ? "Done" : `+${TASK_XP} XP`}</span></div>
        </div>
      </section>
      <div className="home">
        <DAppKitProvider dAppKit={kit}><Steps {...p} /></DAppKitProvider>
      </div>
    </div>
  );
}

/** One numbered step. It's a real sequence: each opens when the last is finished. */
const Step = ({ n, title, state, children }: { n: number; title: string; state: "done" | "now" | "later"; children?: ReactNode }) => (
  <section className={`card step ${state}`}>
    <span className={state === "done" ? "num ok" : state === "now" ? "num on" : "num"}>{state === "done" ? <Icon name="tick" color="#157a3e" /> : n}</span>
    <div><h2>{title}</h2>{state !== "later" && children}</div>
  </section>
);
const Row = ({ k, v }: { k: string; v: string }) => <div><dt>{k}</dt><dd>{v}</dd></div>;

/** Whether a wallet turned it down, rather than something breaking. */
const said = (e: unknown) => /reject|denied|cancel|closed/i.test(String((e as Error)?.message ?? e));

function Send({ proof, onDone }: Props) {
  const account = useCurrentAccount();
  const client = useCurrentClient();
  const { signAndExecuteTransaction } = useDAppKit();
  const [balance, setBalance] = useState<bigint | null>(null);
  const [busy, setBusy] = useState("");
  const [problem, setProblem] = useState("");
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const me = account?.address;
  const look = () => {
    setProblem("");
    if (me) client.core.getBalance({ owner: me }).then((r) => setBalance(BigInt(r.balance.balance)), () => setProblem("Couldn't reach Sui. Try again in a moment."));
  };
  // Free coins arrive while they're on the faucet's page, so look again when they come back.
  useEffect(() => {
    look();
    const back = () => void (document.visibilityState === "visible" && look());
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, [me]);
  const enough = balance !== null && balance > SEND + 20_000_000n;

  const send = async () => {
    setProblem("");
    setBusy("Check your wallet…");
    try {
      const tx = new Transaction();
      tx.setSender(me!);
      tx.transferObjects([tx.splitCoins(tx.gas, [SEND])[0]], KIVO_WALLET);
      const r = await signAndExecuteTransaction({ transaction: tx });
      const digest = (r.Transaction ?? r.FailedTransaction)!.digest;
      setBusy("Checking it on Sui…");
      // Asked from Sui itself. What the wallet says isn't taken as proof.
      const seen = await client.core.waitForTransaction({ digest, timeout: 30000, include: { balanceChanges: true, effects: true, transaction: true } });
      const paid = seen.Transaction && receiptFor(seen.Transaction, me!, KIVO_WALLET);
      if (!paid) setProblem("Sui has that transaction, but the 0.1 SUI didn't arrive. Nothing counts yet, so try once more.");
      else {
        setReceipt(paid);
        onDone(digest);
      }
    } catch (e) {
      console.error("send", e);
      setProblem(said(e) ? "You turned it down in your wallet, so nothing was sent." : "It didn't go through. Check that your wallet is on Testnet, then try again.");
    }
    setBusy("");
  };
  const done = !!proof;
  return (
    <>
      <Step n={1} title="Connect your wallet" state={me ? "done" : "now"}>
        {me ? <p className="mute">{shortAddress(me)}</p> : <><p>Sign in with Google and you have one. If you use Slush, switch it to Testnet in its settings.</p><ConnectWallet onSay={setProblem} /></>}
      </Step>
      <Step n={2} title="Get practice coins" state={!me ? "later" : enough || done ? "done" : "now"}>
        <p>{balance === null ? (problem ? "" : "Checking your balance…") : `You have ${sui(Number(balance))} on Testnet.`}</p>
        {!enough && !done && (balance !== null || problem) && (
          <div className="acts">
            <a className="btn" href={`https://faucet.sui.io/?address=${me}&network=testnet`} target="_blank" rel="noreferrer">Get free test SUI</a>
            <button className="btn alt" onClick={look}>Check again</button>
          </div>
        )}
      </Step>
      <Step n={3} title="Send 0.1 SUI to Kivora" state={done ? "done" : me && enough ? "now" : "later"}>
        {!receipt && !done && <p>Your wallet shows what will happen before you sign. Read it. That habit saves people money. Kivora&apos;s wallet uses these coins to pay for certificates.</p>}
        {(!done || receipt) && <button className={receipt ? "btn alt" : "btn"} disabled={!!busy || !enough} onClick={send}>{busy || (receipt ? "Send another" : "Send 0.1 SUI")}</button>}
        {done && !receipt && <a className="btn alt" href={onSui(proof)} target="_blank" rel="noreferrer">See your transaction</a>}
      </Step>
      {problem && <p className="err" role="alert">{problem}</p>}
      {receipt && (
        <section className="card receipt">
          <h2>Sui says you did it</h2>
          <dl>
            <Row k="Kivora received" v={sui(receipt.sent)} />
            <Row k="Computation" v={sui(receipt.computation)} />
            <Row k="Storage" v={sui(receipt.storage)} />
            <Row k="Storage given back" v={`-${sui(receipt.back)}`} />
            <Row k="Fee you really paid" v={sui(receipt.fee)} />
          </dl>
          <p>{receipt.fee < 0 ? "Your fee came out below zero. You cleared more storage than you used, so Sui paid you back." : "Most of a fee is storage, and you get part of that back when data is removed. This is the gas lesson, on your own transaction."}</p>
          <a className="btn alt" href={onSui(receipt.digest)} target="_blank" rel="noreferrer">Check it on Sui yourself</a>
        </section>
      )}
    </>
  );
}

const scrambled = (b: Uint8Array) => [...b.slice(0, 96)].map((x) => x.toString(16).padStart(2, "0")).join(" ");

function Store({ proof, onDone }: Props) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState("");
  const [problem, setProblem] = useState("");
  const [kept, setKept] = useState<{ blob: string; back: string } | null>(null);
  const put = async () => {
    setBusy("Storing it on Walrus…");
    setProblem("");
    try {
      const bytes = new TextEncoder().encode(text.trim());
      const blob = await store(bytes, 2);
      setBusy("Reading it back…");
      const back = new TextDecoder().decode(await fetchBlob(blob));
      if (back !== text.trim()) throw new Error("not the same");
      setKept({ blob, back });
      onDone(blob);
    } catch (e) {
      console.error("store", e);
      setProblem("Walrus didn't answer in time. Your note is still here, so try again.");
    }
    setBusy("");
  };
  const blob = kept?.blob ?? proof;
  return (
    <>
      <Step n={1} title="Write a note" state={kept ? "done" : "now"}>
        {!kept && (
          <>
            <p>Anyone in the world will be able to read this. Don&apos;t write anything private.</p>
            <textarea aria-label="Your note" maxLength={200} rows={3} placeholder="Something you don't mind strangers reading" value={text} onChange={(e) => setText(e.target.value)} />
            <button className="btn" disabled={!!busy || !text.trim()} onClick={put}>{busy || "Store it on Walrus"}</button>
          </>
        )}
      </Step>
      {problem && <p className="err" role="alert">{problem}</p>}
      <Step n={2} title="Read it as a stranger" state={blob ? "done" : "later"}>
        {kept && <blockquote>{kept.back}</blockquote>}
        <p>{kept ? "That came back from Walrus, not from this page. No password, no wallet, no permission. Anyone with the link sees the same thing for about two days." : "You've done this one. Your last note may be gone by now, because it was stored for about two days."}</p>
        <div className="acts">
          <a className="btn alt" href={blobUrl(blob ?? "")} target="_blank" rel="noreferrer">Open the raw file</a>
          <a className="btn alt" href={lockedFile(blob ?? "")} target="_blank" rel="noreferrer">See it on Walrus</a>
        </div>
      </Step>
    </>
  );
}

function SealIt({ proof, onDone }: Props) {
  const account = useCurrentAccount();
  const { signPersonalMessage } = useDAppKit();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState("");
  const [problem, setProblem] = useState("");
  const [locked, setLocked] = useState<{ blob: string; bytes: string } | null>(null);
  const [opened, setOpened] = useState("");
  const me = account?.address;
  const run = async (doing: string, job: () => Promise<void>, failed: string) => {
    setBusy(doing);
    setProblem("");
    try {
      await job();
    } catch (e) {
      console.error("seal", e);
      setProblem(said(e) ? "You didn't sign, so it's still locked. It's free to sign." : failed);
    }
    setBusy("");
  };
  const lock = () => run("Locking it…", async () => {
    const blob = await lockAway(me!, text.trim(), 2);
    setLocked({ blob, bytes: scrambled(await fetchBlob(blob)) });
  }, "Couldn't lock it just now. Try again in a moment.");
  const unlock = () => run("Check your wallet…", async () => {
    setOpened(await open(me!, locked!.blob, async (message) => (await signPersonalMessage({ message })).signature));
    onDone(locked!.blob);
  }, "The key servers didn't answer in time. Try again in a moment.");
  return (
    <>
      <Step n={1} title="Connect your wallet" state={me ? "done" : "now"}>
        {me ? <p className="mute">{shortAddress(me)} will be the only one that can open it</p> : <><p>The lock is tied to a wallet, so you need one. Nothing is spent.</p><ConnectWallet onSay={setProblem} /></>}
      </Step>
      <Step n={2} title="Write a secret and lock it" state={!me ? "later" : locked ? "done" : "now"}>
        {!locked && (
          <>
            <p>It&apos;s locked here in your browser, before it goes anywhere. Still, this is practice, so skip real passwords and recovery phrases.</p>
            <textarea aria-label="Your secret" maxLength={200} rows={3} placeholder="A secret, but not a real one" value={text} onChange={(e) => setText(e.target.value)} />
            <button className="btn" disabled={!!busy || !text.trim()} onClick={lock}>{busy || "Lock it with Seal"}</button>
          </>
        )}
      </Step>
      <Step n={3} title="See what everyone else sees" state={locked ? "done" : "later"}>
        <pre className="scramble">{locked?.bytes} …</pre>
        <p>The file is public on Walrus, but this is all anyone gets.</p>
      </Step>
      <Step n={4} title="Open it with your wallet" state={opened ? "done" : locked ? "now" : "later"}>
        {opened ? <><blockquote>{opened}</blockquote><p>Your signature proved the wallet is yours. The key servers checked that against a rule on Sui, then handed over the key.</p></> : <button className="btn" disabled={!!busy} onClick={unlock}>{busy || "Open it"}</button>}
      </Step>
      {problem && <p className="err" role="alert">{problem}</p>}
      {proof && !locked && <p className="mute">You&apos;ve done this one. Lock another if you like.</p>}
    </>
  );
}
