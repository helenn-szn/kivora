"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { createPortal } from "react-dom";
import type { Nft } from "@/lib/nfts.ts";
import { Avatar, Icon, Logo, type Player } from "./bits.tsx";
import { Pop } from "./Pop.tsx";

// Wallets only exist in the browser, so this part loads there.
const NftPick = dynamic(() => import("./NftPick.tsx"), { ssr: false, loading: () => <p className="mute">Getting it ready…</p> });

/** The name of Lofi's own collection, as lib/nfts.ts gives it. */
export const isYeti = (n?: Nft | null) => n?.collection === "Mystic Yetis";
type Props = { player: Player; /** Whose account this is. */ id: string; wallet?: string; now?: Nft | null; onPick: (n: Nft | null) => void };

/** A row that opens a window for wearing a Lofi NFT as your face. */
export function WearYeti({ player, id, wallet, now, onPick }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="wearrow" onClick={() => setOpen(true)}>
        {now ? <Avatar player={player} /> : <span className="wlogo"><Logo /></span>}
        <span><strong>{now ? now.name : "Use your Lofi NFT"}</strong><small>{now ? "Your face now. Tap to change" : "Own a Mystic Yeti? Wear it"}</small></span>
        <Icon name="right" />
      </button>
      {/* Put outside the sign-up form, or its buttons would send the form. */}
      {open && createPortal(
        <Pop label="Use your Lofi NFT" className="wearbox" onClose={() => setOpen(false)}>
          <div className="wearme">{now ? <Avatar player={player} big /> : <span className="wlogo big"><Logo /></span>}</div>
          <h2>{now ? `You're ${now.name}` : "Use your Lofi NFT"}</h2>
          <p className="wsay">{isYeti(now) ? "A Yeti in my class. Sit at the front." : now ? "Not a Yeti. I'll let it slide." : "Mystic Yetis are Lofi's own collection. Wear yours, and every player sees it: in contests, battles and on the leaderboard."}</p>
          <NftPick player={id} wallet={wallet} now={now} onPick={onPick} />
        </Pop>,
        document.body,
      )}
    </>
  );
}
