"use client";
import { DAppKitProvider, useCurrentAccount, useDAppKit } from "@mysten/dapp-kit-react";
import { useEffect, useState } from "react";
import { COLLECTION_NAMES, nftsOf, type Nft } from "@/lib/nfts.ts";
import { kit, shortAddress } from "@/lib/sui.ts";
import { ConnectWallet } from "./Connect.tsx";

type Props = { now?: Nft | null; onPick: (n: Nft | null) => void };
const LIST = `${COLLECTION_NAMES.slice(0, -1).join(", ")} and ${COLLECTION_NAMES.at(-1)}`;

/** Use an NFT you own as your picture. It reads Mainnet, where the real ones are, and signs nothing. */
export default function NftPick(p: Props) {
  return (
    <div className="nftbox">
      <span className="f">Your Sui NFT</span>
      <DAppKitProvider dAppKit={kit}><Inside {...p} /></DAppKitProvider>
    </div>
  );
}

function Inside({ now, onPick }: Props) {
  const account = useCurrentAccount();
  const { disconnectWallet } = useDAppKit();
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

  if (!address)
    return (
      <>
        <p className="mute">{now ? `You're using ${now.name}. Connect your wallet to change it.` : `Own a Mystic Yeti? Wear it. ${LIST} all work.`}</p>
        <ConnectWallet onSay={setProblem} />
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
              <button aria-pressed={now?.id === n.id} onClick={() => onPick(now?.id === n.id ? null : n)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={n.image} alt="" loading="lazy" />
                <span>{n.name}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mute">No match in this wallet. For now it works with {LIST}.</p>
      )}
      <p className="mute small">We only look at what this wallet owns on Sui. Nothing is signed or moved. <button className="swap" onClick={() => disconnectWallet()}>Use another wallet</button></p>
    </>
  );
}
