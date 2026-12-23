// TEMPORARY: publishes the certificate package once, from a private preview. Deleted before this goes live.
import { FaucetRateLimitError, getFaucetHost, requestSuiFromFaucetV2 } from "@mysten/sui/faucet";
import { bcs } from "@mysten/sui/bcs";
import { BOOK } from "../../../lib/certificate.ts";
import { SuiGrpcClient } from "@mysten/sui/grpc";
import { Transaction } from "@mysten/sui/transactions";
import { chain, claimFor, find, issue, issuedFor, issuer } from "../../../lib/issuer.ts";

export const maxDuration = 60;
export const dynamic = "force-dynamic";
const CODE = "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";

export async function GET(request: Request) {
  if (process.env.VERCEL_ENV !== "preview") return new Response("Not found", { status: 404 });
  const key = issuer();
  const me = key.toSuiAddress();
  const step = new URL(request.url).searchParams.get("step");
  try {
    const owned = async () => (await chain.core.listOwnedObjects({ owner: me })).objects.map((o) => ({ id: o.objectId, type: o.type }));
    const run = async (tx: Transaction) => {
      tx.setGasBudget(step === "publish" ? 1_300_000_000 : 100_000_000);
      const r = await chain.core.signAndExecuteTransaction({ transaction: tx, signer: key, include: { effects: true, objectTypes: true } });
      const t = r.Transaction ?? r.FailedTransaction!;
      await chain.core.waitForTransaction({ digest: t.digest });
      return Response.json({ ok: !!r.Transaction, digest: t.digest, status: t.status, types: t.objectTypes, changed: t.effects?.changedObjects.map((c) => ({ id: c.objectId, state: c.outputState, how: c.inputState })) });
    };
    if (step === "price") {
      const out: Record<string, unknown> = {};
      for (const [network, baseUrl] of Object.entries({ testnet: "https://fullnode.testnet.sui.io:443", mainnet: "https://fullnode.mainnet.sui.io:443", devnet: "https://fullnode.devnet.sui.io:443" })) {
        out[network] = await new SuiGrpcClient({ network, baseUrl }).core.getReferenceGasPrice().then((r) => r.referenceGasPrice, String);
      }
      return Response.json(out);
    }
    if (step === "book") {
      const { objects } = await chain.core.getObjects({ objectIds: [BOOK], include: { content: true } });
      const o = objects[0];
      if (o instanceof Error) throw o;
      return Response.json(bcs.struct("Book", { id: bcs.Address, version: bcs.u64(), issued: bcs.Address, size: bcs.u64() }).parse(o.content));
    }
    if (step === "test") {
      const claim = claimFor("test", "sui");
      const before = await issuedFor(claim);
      const id = before ?? (await issue(claim, { course: "Sui basics", player: "Kivo", level: "Expert" }, me));
      const again = before ? await issue(claim, { course: "Sui basics", player: "Kivo", level: "Expert" }, me).catch(String) : "";
      return Response.json({ before, id, after: await issuedFor(claim), again, read: await find(id) });
    }
    if (step === "fund") {
      try {
        return Response.json(await requestSuiFromFaucetV2({ host: getFaucetHost("testnet"), recipient: me }));
      } catch (e) {
        return Response.json({ faucet: e instanceof FaucetRateLimitError ? "limit" : String(e), me });
      }
    }
    if (step === "publish") {
      if ((await owned()).some((o) => o.type.endsWith("::certificate::IssuerCap"))) return Response.json({ already: await owned() });
      const tx = new Transaction();
      const [cap] = tx.publish({ modules: [CODE], dependencies: ["0x1", "0x2"] });
      tx.transferObjects([cap], me);
      return await run(tx);
    }
    if (step === "display") {
      const all = await owned();
      if (all.some((o) => o.type.includes("DisplayCap"))) return Response.json({ already: all });
      const pack = all.find((o) => o.type.endsWith("::certificate::IssuerCap"))!.type.split("::")[0];
      const type = `${pack}::certificate::Certificate`;
      const tx = new Transaction();
      const [display, cap] = tx.moveCall({ target: "0x2::display_registry::new_with_publisher", typeArguments: [type], arguments: [tx.object("0xd"), tx.object(all.find((o) => o.type.endsWith("::package::Publisher"))!.id)] });
      const fields = {
        name: "{course}, Kivora certificate",
        description: "{player} finished {course} on Kivora, at {level} level. Certificate number {number}. It can't be sold or passed on.",
        image_url: "https://kivora-weld.vercel.app/c/{id}/opengraph-image",
        link: "https://kivora-weld.vercel.app/c/{id}",
        project_url: "https://kivora-weld.vercel.app",
        creator: "Kivora",
      };
      for (const [k, v] of Object.entries(fields)) tx.moveCall({ target: "0x2::display_registry::set", typeArguments: [type], arguments: [display, cap, tx.pure.string(k), tx.pure.string(v)] });
      tx.moveCall({ target: "0x2::display_registry::share", typeArguments: [type], arguments: [display] });
      tx.transferObjects([cap], me);
      return await run(tx);
    }
    return Response.json({ me, sui: Number((await chain.core.getBalance({ owner: me })).balance.balance) / 1e9, owned: await owned() });
  } catch (e) {
    return Response.json({ error: String(e), more: (e as Error).cause ? String((e as Error).cause) : "", at: (e as Error).stack?.slice(0, 600), me }, { status: 500 });
  }
}
