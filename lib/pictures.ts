"use client";
// The NFTs other players wear, by player name. The database only has ones the server has checked.
import { useEffect, useState } from "react";
import { db, wear } from "./account.ts";
import { pictureUrl } from "./nfts.ts";

const known = new Map<string, string>();
const asked = new Set<string>();

/** Pictures for these players. It starts empty and fills in, so nobody waits for it. */
export function usePictures(names: string[]): Record<string, string> {
  const [, draw] = useState(0);
  const key = [...new Set(names)].sort().join("\n");
  useEffect(() => {
    const fresh = key.split("\n").filter((n) => n && !asked.has(n)).slice(0, 60);
    if (!fresh.length) return;
    fresh.forEach((n) => asked.add(n));
    let live = true;
    db.rpc("pictures_of", { names: fresh }).then(({ data, error }) => {
      // Asked again next time. Until then they have the face they picked.
      if (error) return fresh.forEach((n) => asked.delete(n));
      for (const [name, image] of Object.entries(data ?? {})) known.set(name, pictureUrl(image));
      if (live) draw((n) => n + 1);
    });
    return () => {
      live = false;
    };
  }, [key]);
  return Object.fromEntries(names.map((n) => [n, known.get(n) ?? ""]));
}

const DAY = "kivora-nft-checked";
/** Once a day, asks whether they still own the NFT they wear. When it can't tell, it says yes. */
export async function stillTheirs(): Promise<boolean> {
  const today = new Date().toDateString();
  try {
    if (localStorage.getItem(DAY) === today) return true;
    const r = await wear({ again: true });
    if ("problem" in r) return true;
    localStorage.setItem(DAY, today);
    return !r.gone;
  } catch {
    return true;
  }
}
