// Locks what Lofi remembers with Seal, and keeps the locked file on Walrus. Runs in the player's browser.
import { SealClient, SessionKey } from "@mysten/seal";
import { SuiGrpcClient } from "@mysten/sui/grpc";
import { Transaction } from "@mysten/sui/transactions";

/** The rule Seal checks before it hands out a key. The code is in move-memory/. */
export const LOCK = "0x93d20f0c8c9d35ea838527ee6ce4d66d8065e7db2c0b7375b8aaa5040e00a912";
/** Any two of these three can open a file together. One alone can't, and one can be down. The first is run by five companies. */
const KEY_SERVERS = [
  { objectId: "0xb012378c9f3799fb5b1a7083da74a4069e3c3f1c93de0b27212a5799ce1e1e98", aggregatorUrl: "https://seal-aggregator-testnet.mystenlabs.com", weight: 1 },
  { objectId: "0x73d05d62c18d9374e3ea529e8e0ed6161da1a141a94d3f76ae3fe4e99356db75", weight: 1 },
  { objectId: "0x4cded1abeb52a22b6becb42a91d3686a4c901cf52eee16234214d0b5b2da4c46", weight: 1 },
];
const NEEDED = 2;
const PUBLISHER = "https://publisher.walrus-testnet.walrus.space";
const AGGREGATOR = "https://aggregator.walrus-testnet.walrus.space";
/** Walrus counts time in epochs. On Testnet one is a day, and this is the longest it will promise. */
export const KEPT_DAYS = 53;

const client = new SuiGrpcClient({ network: "testnet", baseUrl: "https://fullnode.testnet.sui.io:443" });
// A new one each time. It holds on to the keys it was given, and the next person on this device mustn't get them.
const seal = () => new SealClient({ suiClient: client, serverConfigs: KEY_SERVERS, verifyKeyServers: false, timeout: 15000 });

/** Rounds the size up, so the size of the file doesn't show how much is in it. */
const pad = (text: string) => {
  const bytes = new TextEncoder().encode(text);
  const out = new Uint8Array(Math.ceil((bytes.length + 1) / 2048) * 2048).fill(32);
  out.set(bytes);
  return out;
};

/** Puts bytes on Walrus for some days. Anyone can read them. Gives back the file's ID. */
export async function store(bytes: Uint8Array<ArrayBuffer>, days: number): Promise<string> {
  const r = await fetch(`${PUBLISHER}/v1/blobs?epochs=${days}`, { method: "PUT", body: bytes, signal: AbortSignal.timeout(45000) });
  if (!r.ok) throw new Error(`walrus ${r.status}`);
  const kept = await r.json();
  const id = kept.newlyCreated?.blobObject?.blobId ?? kept.alreadyCertified?.blobId;
  if (typeof id !== "string") throw new Error("walrus gave no ID");
  return id;
}
/** Where anyone can read a file. */
export const blobUrl = (blob: string) => `${AGGREGATOR}/v1/blobs/${blob}`;
export async function fetchBlob(blob: string): Promise<Uint8Array> {
  const r = await fetch(blobUrl(blob), { signal: AbortSignal.timeout(20000) });
  if (r.status === 404) throw new Error("gone");
  if (!r.ok) throw new Error(`walrus ${r.status}`);
  return new Uint8Array(await r.arrayBuffer());
}

/** Locks some text for one wallet and puts it on Walrus. Needs no signature and no coins. Gives back the file's ID. */
export async function lockAway(address: string, text: string, days = KEPT_DAYS): Promise<string> {
  const { encryptedObject } = await seal().encrypt({ threshold: NEEDED, packageId: LOCK, id: address.slice(2), data: pad(text) });
  return store(encryptedObject, days);
}

/** Fetches a locked file and opens it. `sign` asks the wallet to sign a message, which proves it's theirs. */
export async function open(address: string, blob: string, sign: (message: Uint8Array) => Promise<string>): Promise<string> {
  const data = await fetchBlob(blob);
  const sessionKey = await SessionKey.create({ address, packageId: LOCK, ttlMin: 10, suiClient: client });
  await sessionKey.setPersonalMessageSignature(await sign(sessionKey.getPersonalMessage()));
  const tx = new Transaction();
  tx.moveCall({ target: `${LOCK}::memory::seal_approve`, arguments: [tx.pure.vector("u8", [...address.slice(2).match(/../g)!].map((h) => parseInt(h, 16)))] });
  const txBytes = await tx.build({ client, onlyTransactionKind: true });
  return new TextDecoder().decode(await seal().decrypt({ data, sessionKey, txBytes })).trimEnd();
}

export const lockedFile = (blob: string) => `https://walruscan.com/testnet/blob/${blob}`;
