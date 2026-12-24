// Finds the NFTs a wallet owns on Mainnet that can be used as a player picture. It only looks. Nothing is signed or moved.
import { bcs } from "@mysten/sui/bcs";
import { SuiGrpcClient } from "@mysten/sui/grpc";

/** The collections allowed as pictures. Each is a known one, so no rude surprises turn up in battles. */
const COLLECTIONS: Record<string, string> = {
  "0xb07b09b016d28f989b6adda8069096da0c0a0ff6490f6e0866858c023b061bee::mystic_yeti::MysticYeti": "Mystic Yetis",
  "0xb908f3c6fea6865d32e2048c520cdfe3b5c5bbcebb658117c41bad70f52b7ccc::popkins_nft::Popkins": "Popkins",
  "0x62c6963357419ab135aa060e2ad2efca9eb663e8e8bd5d23191a5860bb193267::suiball::Suiball": "Suiball",
  "0x141d8a2333f9369452fe075331924bb98d2abf0ee98de941db85aaf809c4ef54::aeon::Aeon": "Aeon",
};
export const COLLECTION_NAMES = Object.values(COLLECTIONS);
export type Nft = { id: string; name: string; image: string; collection: string; owner: string };

/** What a wallet signs to show its NFT to other players. The server builds the same words, so nothing in it can be changed. */
export const wearMessage = (nft: string, player: string, at: number) =>
  `Show this NFT on my Kivora player.\n\nThis is free. It doesn't send a transaction or move anything.\n\nNFT: ${nft}\nPlayer: ${player}\nTime: ${new Date(at).toISOString()}`;

const client = new SuiGrpcClient({ network: "mainnet", baseUrl: "https://fullnode.mainnet.sui.io:443" });
const OWNER_CAP = bcs.struct("KioskOwnerCap", { id: bcs.Address, for: bcs.Address });
/** Two kinds of key to a kiosk: the plain one, and the kind that can't be sold. */
const CAPS = {
  "0x2::kiosk::KioskOwnerCap": (b: Uint8Array) => OWNER_CAP.parse(b).for,
  "0x0cb4bcc0560340eb1a1b929cabe56b33fc6449820ec8c1980d69bb98b649b802::personal_kiosk::PersonalKioskCap": (b: Uint8Array) => bcs.struct("PersonalKioskCap", { id: bcs.Address, cap: bcs.option(OWNER_CAP) }).parse(b).cap?.for,
};

/** A web address for a picture, or "" when it isn't one a browser should open. */
export const pictureUrl = (u: unknown): string => {
  const s = typeof u === "string" ? u.trim().replace(/^ipfs:\/\/(ipfs\/)?/, "https://ipfs.io/ipfs/") : "";
  return /^https:\/\/[^\s"'()<>]+$/.test(s) && s.length < 500 ? s : "";
};

type Found = { objectId: string; type: string; display?: { output: Record<string, unknown> | null } | null } | Error;
/** Turns what Sui says about an object into a picture, or null when it isn't one of ours. */
export const readNft = (o: Found, owner: string): Nft | null => {
  if (o instanceof Error || !COLLECTIONS[o.type]) return null;
  const shown = o.display?.output;
  const image = pictureUrl(shown?.image_url ?? shown?.img_url);
  return image ? { id: o.objectId, name: String(shown?.name ?? COLLECTIONS[o.type]).slice(0, 60), image, collection: COLLECTIONS[o.type], owner } : null;
};

/** Everything on the list that this wallet owns, loose or in its kiosks. */
export async function nftsOf(owner: string): Promise<Nft[]> {
  const loose = Object.keys(COLLECTIONS).map(async (type) => (await client.core.listOwnedObjects({ owner, type, limit: 50, include: { display: true } })).objects);
  const kiosks = Object.entries(CAPS).map(async ([type, open]) => (await client.core.listOwnedObjects({ owner, type, limit: 20, include: { content: true } })).objects.map((o) => open(o.content)));
  // Both run together. If one fails, the other's failure is already accounted for.
  const outside = Promise.all(loose);
  outside.catch(() => {});
  const inside = (await Promise.all(kiosks)).flat().filter((k) => k !== undefined).map(async (parentId) => {
    const ids: string[] = [];
    let cursor: string | null = null;
    // A big collector can have thousands, so stop after a few pages.
    for (let page = 0; page < 6; page++) {
      const r: Awaited<ReturnType<typeof client.core.listDynamicFields>> = await client.core.listDynamicFields({ parentId, cursor, limit: 100 });
      for (const f of r.dynamicFields) if (COLLECTIONS[f.valueType]) ids.push(bcs.Address.parse(f.name.bcs));
      if (!r.hasNextPage) break;
      cursor = r.cursor;
    }
    return ids.length ? (await client.core.getObjects({ objectIds: ids.slice(0, 50), include: { display: true } })).objects : [];
  });
  const all = (await Promise.all([outside.then((x) => x.flat()), ...inside])).flat();
  const mine = [...new Map(all.map((o) => readNft(o, owner)).filter((n) => n !== null).map((n) => [n.id, n])).values()];
  // In the order of the list above, so Lofi's own come first.
  return mine.sort((a, b) => COLLECTION_NAMES.indexOf(a.collection) - COLLECTION_NAMES.indexOf(b.collection));
}
