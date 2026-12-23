// Logs a player in with their Sui wallet. The wallet signs a one-time message, and Sui checks the signature.
import { createClient } from "npm:@supabase/supabase-js@2.121.0";
import { SuiGrpcClient } from "npm:@mysten/sui@3.2.0/grpc";
import { isValidPersonalMessageSignature } from "npm:@mysten/sui@3.2.0/verify";

const db = createClient(Deno.env.get("SUPABASE_URL")!, JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")!)["default"], { auth: { persistSession: false, autoRefreshToken: false } });
// The app asks wallets to sign for Testnet, and a Google-made wallet's signature only counts on the network it was made for.
const sui = new SuiGrpcClient({ network: "testnet", baseUrl: "https://fullnode.testnet.sui.io:443" });
const FRESH = 5 * 60 * 1000;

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
    const { address, code, signature } = await req.json();
    if (typeof address !== "string" || !/^0x[0-9a-f]{64}$/.test(address)) return say(400, { problem: "address" });
    const old = new Date(Date.now() - FRESH).toISOString();

    if (!signature) {
      // Step one: a message only this wallet can use, once.
      await db.from("wallet_codes").delete().lt("made", old);
      const fresh = crypto.randomUUID();
      const message = `${new URL(origin).host} wants you to log in with your Sui wallet.\n\nThis is free. It doesn't send a transaction or move any money.\n\nWallet: ${address}\nCode: ${fresh}`;
      const { error } = await db.from("wallet_codes").insert({ code: fresh, address, message });
      if (error) throw error;
      return say(200, { code: fresh, message });
    }

    // Step two: use up the message first, so it can't be tried twice.
    if (typeof code !== "string" || typeof signature !== "string" || signature.length > 10000) return say(400, { problem: "signature" });
    const { data: used, error: lost } = await db.from("wallet_codes").delete().eq("code", code).eq("address", address).gte("made", old).select("message").maybeSingle();
    if (lost) throw lost;
    if (!used) return say(400, { problem: "old" });
    const good = await isValidPersonalMessageSignature(new TextEncoder().encode(used.message), signature, { client: sui, address });
    if (!good) return say(401, { problem: "signature" });

    const { data: known, error: e1 } = await db.from("wallets").select("player").eq("address", address).maybeSingle();
    if (e1) throw e1;
    let player = known?.player as string | undefined;
    if (!player) {
      // A made-up email nobody can guess or receive. Accounts are found by wallet, never by this.
      const { data, error } = await db.auth.admin.createUser({ email: `${crypto.randomUUID()}@wallet.invalid`, email_confirm: true, app_metadata: { wallet: address } });
      if (error) throw error;
      player = data.user.id;
      const { error: e2 } = await db.from("wallets").insert({ address, player });
      if (e2) {
        // Two tabs at once: keep the first account.
        await db.auth.admin.deleteUser(player);
        const { data: first } = await db.from("wallets").select("player").eq("address", address).single();
        player = first!.player as string;
      }
    }
    const { data: who, error: e3 } = await db.auth.admin.getUserById(player);
    if (e3) throw e3;
    const { data: link, error: e4 } = await db.auth.admin.generateLink({ type: "magiclink", email: who.user.email! });
    if (e4) throw e4;
    return say(200, { token: link.properties.hashed_token });
  } catch (e) {
    console.error(e);
    return say(500, { problem: "server" });
  }
});

