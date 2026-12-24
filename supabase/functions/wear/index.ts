// Lets other players see the NFT someone wears. The wallet signs a free message, and Sui is asked who owns the NFT.
import { createClient } from "npm:@supabase/supabase-js@2.121.0";
import { SuiGrpcClient } from "npm:@mysten/sui@3.2.0/grpc";
import { isValidPersonalMessageSignature } from "npm:@mysten/sui@3.2.0/verify";
import { nftsOf, wearMessage } from "./nfts.ts";

const db = createClient(Deno.env.get("SUPABASE_URL")!, JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")!)["default"], { auth: { persistSession: false, autoRefreshToken: false } });
// The app asks wallets to sign for Testnet. The NFTs themselves are on Mainnet, where nftsOf looks.
const sui = new SuiGrpcClient({ network: "testnet", baseUrl: "https://fullnode.testnet.sui.io:443" });
const FRESH = 5 * 60 * 1000;
const isId = (x: unknown): x is string => typeof x === "string" && /^0x[0-9a-f]{64}$/.test(x);

// Only Kivora's own pages: the live site, its test copies, and a developer's machine.
const OURS = [/^https:\/\/kivora-weld\.vercel\.app$/, /^https:\/\/kivora-[a-z0-9-]+-tunmises-projects-c0039212\.vercel\.app$/, /^http:\/\/localhost:\d+$/];

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") ?? "";
  const ours = OURS.some((o) => o.test(origin));
  const headers = { "content-type": "application/json", vary: "origin", ...(ours ? { "access-control-allow-origin": origin, "access-control-allow-headers": "authorization, x-client-info, apikey, content-type", "access-control-allow-methods": "POST" } : {}) };
  const say = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (!ours || req.method !== "POST") return say(403, { problem: "not-ours" });
  try {
    const { data: who } = await db.auth.getUser((req.headers.get("authorization") ?? "").replace(/^Bearer /, ""));
    if (!who?.user) return say(401, { problem: "login" });
    const player = who.user.id;
    const body = await req.json();

    if (body.off) {
      const { error } = await db.from("pictures").delete().eq("id", player);
      if (error) throw error;
      return say(200, { shown: false });
    }

    let { nft, owner } = body;
    if (body.again) {
      // A look at what was proved before: does that wallet still have it?
      const { data, error } = await db.from("pictures").select("nft, owner").eq("id", player).maybeSingle();
      if (error) throw error;
      if (!data) return say(200, { shown: false });
      ({ nft, owner } = data);
    } else {
      if (!isId(nft) || !isId(owner)) return say(400, { problem: "bad" });
      // Someone who logged in with this wallet has already proved it's theirs.
      if (who.user.app_metadata?.wallet !== owner) {
        const { at, signature } = body;
        if (typeof at !== "number" || Math.abs(Date.now() - at) > FRESH || typeof signature !== "string" || signature.length > 10000) return say(400, { problem: "old" });
        // The message names the player and the NFT, so it's no use to anyone else, or for anything else.
        const good = await isValidPersonalMessageSignature(new TextEncoder().encode(wearMessage(nft, player, at)), signature, { client: sui, address: owner });
        if (!good) return say(401, { problem: "signature" });
      }
    }

    const mine = (await nftsOf(owner)).find((n) => n.id === nft);
    if (!mine) {
      const { error } = await db.from("pictures").delete().eq("id", player);
      if (error) throw error;
      return say(200, { shown: false, gone: true });
    }
    // It may still be on the player who owned it before.
    const { error: e1 } = await db.from("pictures").delete().eq("nft", nft).neq("id", player);
    if (e1) throw e1;
    const { error: e2 } = await db.from("pictures").upsert({ id: player, nft, owner, name: mine.name, image: mine.image, checked: new Date().toISOString() });
    if (e2) throw e2;
    return say(200, { shown: true });
  } catch (e) {
    console.error(e);
    return say(500, { problem: "server" });
  }
});
