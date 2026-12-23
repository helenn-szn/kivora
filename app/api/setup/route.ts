// TEMPORARY: publishes the memory lock once, from a private preview. Deleted before this goes live.
import { Ed25519Keypair } from "@mysten/sui/keypairs/ed25519";
import { Transaction } from "@mysten/sui/transactions";
import { chain, issuer } from "../../../lib/issuer.ts";
import { lockAway, open } from "../../../lib/vault.ts";
export const maxDuration = 60;
export const dynamic = "force-dynamic";
const CODE = "oRzrCwcAAAUIAQAGAgYEAwoPBRkQBylBCGpABqoBRAzuAR8AAgEBAQYCAAIAAAMAAQABBQMEAAIEAgMAAgoCBggAAAEGCAABBQEKAglUeENvbnRleHQHYWRkcmVzcwZtZW1vcnkMc2VhbF9hcHByb3ZlBnNlbmRlcgh0b19ieXRlcwp0eF9jb250ZXh0AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgoCCglFTm90WW91cnMKAjQzT25seSB0aGUgd2FsbGV0IHRoYXQgbG9ja2VkIHRoaXMgbWVtb3J5IGNhbiBvcGVuIGl0AAAEAAEKCwALARECEQEhBAcFCQYBAAAADQD/wCcCAAA=";
export async function GET(request: Request) {
  if (process.env.VERCEL_ENV !== "preview") return new Response("Not found", { status: 404 });
  const key = issuer();
  const me = key.toSuiAddress();
  const step = new URL(request.url).searchParams.get("step");
  try {
    const sui = Number((await chain.core.getBalance({ owner: me })).balance.balance) / 1e9;
    if (step === "publish") {
      const tx = new Transaction();
      tx.setGasBudget(1_300_000_000);
      const [cap] = tx.publish({ modules: [CODE], dependencies: ["0x1", "0x2"] });
      // Gives up the right to change it, for good.
      tx.moveCall({ target: "0x2::package::make_immutable", arguments: [cap] });
      const r = await chain.core.signAndExecuteTransaction({ transaction: tx, signer: key, include: { effects: true, objectTypes: true } });
      const t = r.Transaction ?? r.FailedTransaction!;
      return Response.json({ ok: !!r.Transaction, digest: t.digest, status: t.status, types: t.objectTypes });
    }
    if (step === "try") {
      const helen = new Ed25519Keypair();
      const thief = new Ed25519Keypair();
      const at = Date.now();
      const text = JSON.stringify({ notes: ["What is gas? é 🐡"] });
      const blob = await lockAway(helen.toSuiAddress(), text);
      const locked = Date.now() - at;
      // The thief goes first, before anyone has a key.
      const early = await open(thief.toSuiAddress(), blob, async (m) => (await thief.signPersonalMessage(m)).signature).catch((e) => String(e));
      const back = await open(helen.toSuiAddress(), blob, async (m) => (await helen.signPersonalMessage(m)).signature);
      const opened = Date.now() - at - locked;
      const theft = await open(thief.toSuiAddress(), blob, async (m) => (await thief.signPersonalMessage(m)).signature).catch((e) => String(e));
      const liar = await open(helen.toSuiAddress(), blob, async (m) => (await thief.signPersonalMessage(m)).signature).catch((e) => String(e));
      return Response.json({ blob, locked, opened, same: back === text, early, theft, liar });
    }
    return Response.json({ me, sui });
  } catch (e) {
    return Response.json({ error: String(e), at: (e as Error).stack?.slice(0, 600) }, { status: 500 });
  }
}
