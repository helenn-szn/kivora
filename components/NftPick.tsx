"use client";
import { DAppKitProvider, useCurrentAccount, useDAppKit } from "@mysten/dapp-kit-react";
import { useEffect, useState } from "react";
import { wear } from "@/lib/account.ts";
import { COLLECTION_NAMES, nftsOf, wearMessage, type Nft } from "@/lib/nfts.ts";
import { kit, shortAddress } from "@/lib/sui.ts";
import { ConnectWallet } from "./Connect.tsx";

type Props = { player: string; /** The wallet they logged in with, which needs no second signature. */ wallet?: string; now?: Nft | null; onPick: (n: Nft | null) => void };
const [YETIS, ...REST] = COLLECTION_NAMES;
const OTHERS = `${REST.slice(0, -1).join(", ")} and ${REST.at(-1)}`;

/** Use an NFT you own as your picture. It reads Mainnet, where the real ones are. Signing a free message lets everyone else see it. */
export default function NftPick(p: Props) {
  return (
    <div className="nftbox">
      <DAppKitProvider dAppKit={kit}><Inside {...p} /></DAppKitProvider>
    </div>
  );
}

function Inside({ player, wallet, now, onPick }: Props) {
  const account = useCurrentAccount();
  const { disconnectWallet, signPersonalMessage } = useDAppKit();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [mine, setMine] = useState<Nft[] | null>(null);
  const [problem, setProblem] = useState("");
  const [again, setAgain] = useState(0);
  const address = account?.address;
  useEffect(() => {
    if (!address) return;
    let old = false;
    setMine(null);
    setProblem("");
    nftsOf(address).then(
      (list) => {
        if (old) return;
        setMine(list);
        // Sold or sent away since. It stops being their picture.
        if (now?.owner === address && !list.some((n) => n.id === now.id)) onPick(null);
      },
      (e) => {
        console.error("nfts", e);
        if (!old) setProblem("Couldn't reach Sui. Try again in a moment.");
      },
    );
    return () => {
      old = true;
    };
  }, [address, again]);

  /** It's their picture straight away. Other players see it once the server has checked who owns it. */
  const choose = async (n: Nft | null) => {
    onPick(n);
    setNote("");
    if (!n) return void wear({ off: true });
    setBusy(true);
    const at = Date.now();
    let signature: string | undefined;
    try {
      if (wallet !== n.owner) ({ signature } = await signPersonalMessage({ message: new TextEncoder().encode(wearMessage(n.id, player, at)) }));
      const r = await wear({ nft: n.id, owner: n.owner, at, signature });
      if ("problem" in r) setNote("It's your picture, but we couldn't check it for other players just now. Pick it again to retry.");
      else if (r.gone) onPick(null);
      else setNote("Everyone sees it now: in contests, on the leaderboard and in your battle links.");
    } catch {
      setNote("It's your picture, but only you can see it. Pick it again and sign to show everyone.");
    }
    setBusy(false);
  };

  if (!address)
    return (
      <>
        <p className="mute">{now ? `You're using ${now.name}. Connect your wallet to change it.` : "Connect the wallet it's in."}</p>
        <ConnectWallet onSay={setProblem} own />
        {!now && <p className="mute small">{OTHERS} work too. We only look at what you own. Nothing is moved.</p>}
        {problem && <p className="err" role="alert">{problem}</p>}
      </>
    );
  return (
    <>
      {problem ? (
        <><p className="err" role="alert">{problem}</p><button className="btn alt" onClick={() => setAgain(again + 1)}>Try again</button></>
      ) : !mine ? (
        <p className="mute" role="status">Looking through {shortAddress(address)}…</p>
      ) : mine.length ? (
        <ul className="nfts">
          {mine.map((n) => (
            <li key={n.id}>
              <button aria-pressed={now?.id === n.id} disabled={busy} onClick={() => choose(n)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={n.image} alt="" loading="lazy" />
                <span>{n.name}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mute">No {YETIS} in {shortAddress(address)}. If yours is in another wallet, switch below.</p>
      )}
      {(busy || note) && <p role="status">{busy ? "Check your wallet. Signing is free, and nothing moves." : note}</p>}
      {now && !busy && <button className="btn alt" onClick={() => choose(null)}>Go back to my character</button>}
      <p className="mute small">We only look at what this wallet owns on Sui. Nothing is moved. <button className="swap" onClick={() => disconnectWallet()}>Use another wallet</button></p>
    </>
  );
}
