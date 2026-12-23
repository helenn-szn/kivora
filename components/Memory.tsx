"use client";
import { DAppKitProvider, useCurrentAccount, useDAppKit } from "@mysten/dapp-kit-react";
import { useState } from "react";
import { behind, keep, memoryOf, tuck, unlearn, unlock, unpack, type Locked, type Memory as Mind } from "@/lib/memory.ts";
import { kit, shortAddress } from "@/lib/sui.ts";
import { KEPT_DAYS, lockedFile, open } from "@/lib/vault.ts";
import { ConnectWallet } from "./Connect.tsx";
import { Icon, Icon3 } from "./bits.tsx";

type Props = { player: string; locked?: Locked; /** The new place of the locked copy, or an empty one when it's off. */ onLocked: (l: Locked) => void; onBack: () => void };
const when = (d: string | number) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const DAY = 86400000;

/** What Kivo remembers about a player, and the lock on it. */
export default function Memory(p: Props) {
  const [mind, setMind] = useState(() => memoryOf(p.player));
  const [sure, setSure] = useState(false);
  const change = (m: Mind) => setMind(keep(m));
  const notes = [...mind.notes].reverse();
  return (
    <div className="cpage">
      <section className="ctop2 main">
        <div className="cin">
          <button className="ico" aria-label="Back" onClick={p.onBack}><Icon name="left" /></button>
          <h1>What Kivo remembers</h1>
          <p>The questions you ask him, so he can build on them next time.</p>
        </div>
      </section>
      <div className="home">
        <DAppKitProvider dAppKit={kit}><Lock {...p} mind={mind} onChange={() => setMind(memoryOf(p.player))} /></DAppKitProvider>
        <div className="ohead"><h2>{notes.length ? `${notes.length} ${notes.length === 1 ? "thing" : "things"} on this device` : "Nothing yet"}</h2></div>
        <p className="mute">When you ask something, it goes to Groq with a few related things from here, because they run his AI.</p>
        {!notes.length && <p className="mute">{behind(mind, p.locked) ? "Your memory is locked. Open it with your wallet to see it here." : "Ask Kivo something and it'll show up here."}</p>}
        {!!notes.length && (
          <section className="card notes">
            <ul>
              {notes.map((n) => (
                <li key={n.day + n.q}>
                  <details><summary>{n.q}<small>{when(n.day)}</small></summary><p>{n.a}</p></details>
                  <button className="ico" aria-label={`Forget "${n.q}"`} onClick={() => change(unlearn(mind, n))}><Icon name="close" /></button>
                </li>
              ))}
            </ul>
          </section>
        )}
        {(!!notes.length || !!p.locked?.blob) && (sure ? (
          <section className="card sure">
            <strong>Make him forget everything?</strong>
            <p className="mute">{p.locked?.blob ? `This clears your memory here and stops saving it. The last locked copy stays on Walrus until it runs out, within ${KEPT_DAYS} days. Only your wallet could ever open it.` : "This can't be undone."}</p>
            <div className="acts">
              <button className="btn" onClick={() => { change({ ...mind, notes: [], base: "", saved: true }); if (p.locked?.blob) p.onLocked({ blob: "", address: "", at: Date.now() }); setSure(false); }}>Forget everything</button>
              <button className="btn alt" onClick={() => setSure(false)}>Keep it</button>
            </div>
          </section>
        ) : <button className="mute wipe" onClick={() => setSure(true)}>Forget everything</button>)}
      </div>
    </div>
  );
}

function Lock({ player, locked, mind, onLocked, onChange }: Props & { mind: Mind; onChange: () => void }) {
  const { signPersonalMessage, disconnectWallet } = useDAppKit();
  const account = useCurrentAccount();
  const [busy, setBusy] = useState("");
  const [problem, setProblem] = useState("");
  const [gone, setGone] = useState(false);
  const on = !!locked?.blob;
  const closed = behind(mind, locked) && !gone;

  const save = async (address: string) => {
    setBusy("Locking it…");
    setProblem("");
    try {
      onLocked(await tuck(player, address));
      onChange();
      setGone(false);
    } catch (e) {
      console.error("memory", e);
      setProblem("Couldn't save it to Walrus just now. It's still on this device, so try again in a moment.");
    }
    setBusy("");
  };
  const unlockIt = async () => {
    setBusy("Check your wallet…");
    setProblem("");
    try {
      const text = await open(account!.address, locked!.blob, async (message) => {
        try {
          const { signature } = await signPersonalMessage({ message });
          setBusy("Opening it…");
          return signature;
        } catch {
          throw new Error("unsigned");
        }
      });
      keep(unlock(memoryOf(player), unpack(text), locked!.blob));
      onChange();
    } catch (e) {
      // Seal sometimes throws nothing at all when it says no.
      const why = e instanceof Error ? e.message : "";
      console.error("memory", e);
      if (why === "gone") setGone(true);
      setProblem(why === "unsigned" ? "You didn't sign, so it's still locked. It's free to sign." : why === "gone" ? "The locked copy ran out, because it wasn't used for a long time. You can lock a new one." : "Couldn't open it just now. Try again in a moment.");
    }
    setBusy("");
  };

  const wrong = closed && account && account.address !== locked!.address;
  return (
    <section className="card claim vault">
      <span className={`seal ${on ? "shut" : ""}`}><Icon3 name="lock" /></span>
      <div>
        <h2>{closed ? "Open your memory" : on ? "Locked with your wallet" : "Lock it with your wallet"}</h2>
        <p>
          {closed
            ? mind.notes.length ? "You've talked to Kivo on another device since. Open the latest to bring it here." : "It was saved on another device. Your wallet is the only thing that opens it."
            : on
              ? `Kivo's memory is locked by Seal and kept on Walrus. Only ${shortAddress(locked!.address)} can open it. We can't.`
              : "Seal locks it so only your wallet can open it, and Walrus keeps it safe. Then he remembers you on any device. It's free, and even we can't read the saved copy."}
        </p>
        {closed || !on ? (
          !account ? <ConnectWallet onSay={setProblem} />
          : wrong ? <button className="btn" onClick={() => disconnectWallet()}>Use another wallet</button>
          : <button className="btn" disabled={!!busy} onClick={() => (closed ? unlockIt() : save(account.address))}>{busy || (closed ? "Open it" : `Lock it with ${shortAddress(account.address)}`)}</button>
        ) : (
          <div className="acts">
            {(!mind.saved || gone) && <button className="btn" disabled={!!busy} onClick={() => save(locked!.address)}>{busy || "Save the latest"}</button>}
            <a className="btn alt" href={lockedFile(locked!.blob)} target="_blank" rel="noreferrer">See the locked file</a>
          </div>
        )}
        {wrong && <p className="err" role="alert">This memory belongs to {shortAddress(locked!.address)}, and you&apos;ve connected {shortAddress(account.address)}.</p>}
        {problem && <p className="err" role="alert">{problem}</p>}
        <p className="mute small">
          {on && !closed ? `Saved ${when(locked!.at)}, and kept until ${when(locked!.at + KEPT_DAYS * DAY)}. It saves again after you ask him something.` : closed ? "Opening it asks for a signature. It's free and moves nothing." : "This is Testnet, so don't treat it as your only copy of anything."}
        </p>
      </div>
    </section>
  );
}
