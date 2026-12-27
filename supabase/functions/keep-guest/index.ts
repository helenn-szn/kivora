// Turns a contest guest into a real account with an email and password. It stays the same player, so scores and prizes stay theirs.
import { createClient } from "npm:@supabase/supabase-js@2.121.0";

const db = createClient(Deno.env.get("SUPABASE_URL")!, JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")!)["default"], { auth: { persistSession: false, autoRefreshToken: false } });
const GUEST = /^guest-[0-9a-f-]{36}@kivora-weld\.vercel\.app$/;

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
    // Who is asking comes from their login, never from what they send.
    const { data: who, error: lost } = await db.auth.getUser((req.headers.get("authorization") ?? "").replace(/^Bearer /i, ""));
    if (lost || !who.user) return say(401, { problem: "login" });
    // Real accounts can't change their email here.
    if (!GUEST.test(who.user.email ?? "")) return say(403, { problem: "not-guest" });
    const { email, password } = await req.json();
    if (typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.toLowerCase().endsWith("@kivora-weld.vercel.app")) return say(400, { problem: "email_address_invalid" });
    if (typeof password !== "string" || password.length < 8 || password.length > 72) return say(400, { problem: "weak_password" });
    const { error } = await db.auth.admin.updateUserById(who.user.id, { email, password, email_confirm: true });
    if (error) return say(400, { problem: error.code ?? "server" });
    return say(200, { ok: true });
  } catch (e) {
    console.error(e instanceof Error ? e.message : "failed");
    return say(500, { problem: "server" });
  }
});
