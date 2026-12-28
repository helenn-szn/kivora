// Finds out who is asking, for the parts of the server that put things on Sui. Only the server uses this.
import type { Board } from "./contest.ts";
import { pictureUrl } from "./nfts.ts";
import { fill, type Save } from "./save.ts";

const DB = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://klwvtiarzddrjxhgemzo.supabase.co";
const DB_KEY = process.env.NEXT_PUBLIC_SUPABASE_KEY ?? "sb_publishable_SRqvRiSMwPWbvoe03dFX-g_XWfKtbpm";

/** The player behind a request, with their saved progress, or what's wrong. */
export async function playerOf(request: Request): Promise<{ id: string; name: string; save: Save | null; /** Joined a contest with only a name. */ guest: boolean } | "login" | "down"> {
  const pass = request.headers.get("authorization");
  if (!pass) return "login";
  // Asked with the player's own login, so they can only ever act for themselves.
  const ask = (path: string) => fetch(`${DB}${path}`, { headers: { apikey: DB_KEY, authorization: pass }, cache: "no-store" });
  const who = await ask("/auth/v1/user");
  if (!who.ok) return "login";
  const { id, email } = await who.json();
  const [saves, names] = await Promise.all([ask(`/rest/v1/saves?select=data&id=eq.${id}`), ask(`/rest/v1/profiles?select=name&id=eq.${id}`)]);
  if (!saves.ok || !names.ok) return "down";
  const save = (await saves.json())[0]?.data;
  return { id, name: (await names.json())[0]?.name ?? "", save: save ? fill(save) : null, guest: /^guest-.*@kivora-weld\.vercel\.app$/.test(email ?? "") };
}

/** The NFT the player behind a request wears, or "". */
export async function pictureOf(request: Request): Promise<string> {
  const who = request.headers.get("authorization") ? await playerOf(request) : "login";
  if (typeof who === "string" || !who.name) return "";
  const r = await fetch(`${DB}/rest/v1/rpc/pictures_of`, { method: "POST", headers: { apikey: DB_KEY, authorization: request.headers.get("authorization")!, "content-type": "application/json" }, body: JSON.stringify({ names: [who.name] }), cache: "no-store" });
  return r.ok ? pictureUrl((await r.json())[who.name]) : "";
}

/** A contest as the player behind a request sees it, with their own place, straight from the database. Null when there isn't one. */
export async function boardOf(request: Request, contest: string): Promise<(Board & { now: number }) | null | "down"> {
  const r = await fetch(`${DB}/rest/v1/rpc/contest_board`, { method: "POST", headers: { apikey: DB_KEY, authorization: request.headers.get("authorization")!, "content-type": "application/json" }, body: JSON.stringify({ k: contest }), cache: "no-store" });
  return r.ok ? r.json() : "down";
}
