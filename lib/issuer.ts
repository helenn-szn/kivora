// Kivora's own Sui address, which issues certificates and pays the fee for them. Only the server uses this.
// Its key is worked out from a secret the server already has, so it's never written down or sent anywhere.
import { createHmac, hkdfSync } from "node:crypto";
import { cache } from "react";
import { bcs } from "@mysten/sui/bcs";
import { SuiGrpcClient } from "@mysten/sui/grpc";
import { Ed25519Keypair } from "@mysten/sui/keypairs/ed25519";
import { Transaction } from "@mysten/sui/transactions";
import { DEPOSITS, HOLD, depositFor, isDeposit, readDeposit, type HeldNow } from "./deposit.ts";
import { BOOK, CAP, ISSUED, PACKAGE, TYPE, isAddress, readCertificate, type Certificate } from "./certificate.ts";

export const chain = new SuiGrpcClient({ network: "testnet", baseUrl: "https://fullnode.testnet.sui.io:443" });

export function issuer(): Ed25519Keypair {
  const secret = process.env.CHALLENGE_SECRET;
  if (!secret) throw new Error("CHALLENGE_SECRET is not set");
  return Ed25519Keypair.fromSecretKey(new Uint8Array(hkdfSync("sha256", secret, "kivora", "sui-issuer-v1", 32)));
}

/** A player and course as one hash. Without the secret, nobody can work out whose it is. */
export const claimFor = (player: string, course: string) => new Uint8Array(createHmac("sha256", process.env.CHALLENGE_SECRET!).update(`certificate:${player}:${course}`).digest());

const CLAIM = bcs.vector(bcs.u8());
/** The certificate already given out for a claim, or null. */
export async function issuedFor(claim: Uint8Array): Promise<string | null> {
  try {
    const { dynamicField } = await chain.core.getDynamicField({ parentId: ISSUED, name: { type: "vector<u8>", bcs: CLAIM.serialize([...claim]).toBytes() } });
    return bcs.Address.parse(dynamicField.value.bcs);
  } catch (e) {
    if (/not.?found|does not exist/i.test(String(e))) return null;
    throw e;
  }
}

/** Issues a certificate and gives back its ID. */
export async function issue(claim: Uint8Array, c: { course: string; player: string; level: string }, to: string): Promise<string> {
  const key = issuer();
  const tx = new Transaction();
  // The most one certificate may cost, in MIST. Left to guess, the network asks for far more than it uses.
  tx.setGasBudget(50_000_000);
  tx.moveCall({
    target: `${PACKAGE}::certificate::issue`,
    arguments: [tx.object(CAP), tx.object(BOOK), tx.pure(CLAIM.serialize([...claim])), tx.pure.string(c.course), tx.pure.string(c.player), tx.pure.string(c.level), tx.pure.address(to), tx.object.clock()],
  });
  const r = await chain.core.signAndExecuteTransaction({ transaction: tx, signer: key, include: { effects: true, objectTypes: true } });
  const done = r.Transaction;
  if (!done) throw new Error(`refused: ${JSON.stringify(r.FailedTransaction!.status)}`);
  await chain.core.waitForTransaction({ digest: done.digest });
  const id = Object.entries(done.objectTypes).find(([, type]) => type === TYPE)?.[0];
  if (!id) throw new Error("no certificate in the result");
  return id;
}

/** Reads a certificate from Sui, and who holds it. Null when there's no such certificate of ours. */
export const find = cache(async (id: string): Promise<(Certificate & { owner: string }) | null> => {
  if (!isAddress(id)) return null;
  const { objects } = await chain.core.getObjects({ objectIds: [id], include: { content: true } });
  const o = objects[0];
  if (!o || o instanceof Error || o.type !== TYPE) return null;
  return { ...readCertificate(o.content), owner: o.owner.AddressOwner ?? "" };
});

/** Ties a deposit to a player and course. The player signs it, so it says nothing about who they are. */
export const depositClaim = (player: string, course: string) => createHmac("sha256", process.env.CHALLENGE_SECRET!).update(`deposit:${player}:${course}`).digest("hex");

/** Whether a deposit is there, was given back, or was never made. Sui is asked every time. */
export async function depositNow(claim: string): Promise<HeldNow> {
  const id = depositFor(claim);
  const { objects } = await chain.core.getObjects({ objectIds: [id], include: { content: true } });
  const o = objects[0];
  if (o && !(o instanceof Error)) return { id, claim, state: isDeposit(o.type) && readDeposit(o.content).amount >= HOLD ? "on" : "none" };
  if (o instanceof Error && !/not.?found|does not exist|deleted/i.test(String(o))) throw o;
  // The ledger still knows a claim after its coins have gone back.
  try {
    await chain.core.getDynamicField({ parentId: DEPOSITS.ledger, name: { type: "0x2::derived_object::Claimed", bcs: bcs.Address.serialize(id).toBytes() } });
    return { id, claim, state: "back" };
  } catch (e) {
    if (/not.?found|does not exist/i.test(String(e))) return { id, claim, state: "none" };
    throw e;
  }
}

/** Sends a deposit back to the player who made it. The code on Sui decides where it goes, not this. */
export async function giveBack(id: string): Promise<string> {
  const tx = new Transaction();
  tx.setGasBudget(50_000_000);
  tx.moveCall({ target: `${DEPOSITS.package}::deposit::give_back`, typeArguments: ["0x2::sui::SUI"], arguments: [tx.object(DEPOSITS.cap), tx.object(id)] });
  const r = await chain.core.signAndExecuteTransaction({ transaction: tx, signer: issuer(), include: { effects: true } });
  if (!r.Transaction) throw new Error(`refused: ${JSON.stringify(r.FailedTransaction!.status)}`);
  await chain.core.waitForTransaction({ digest: r.Transaction.digest });
  return r.Transaction.digest;
}
