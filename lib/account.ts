// Accounts and saved progress, kept in Supabase. This key is made to be public: each player can only reach their own rows.
import { createClient } from "@supabase/supabase-js";
import type { Fish } from "./fish.ts";
import type { Ask } from "./kivo.ts";
import { keep, learn, memoryOf, recall } from "./memory.ts";
import type { HeldNow } from "./deposit.ts";
import type { Save } from "./save.ts";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://klwvtiarzddrjxhgemzo.supabase.co";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_KEY ?? "sb_publishable_SRqvRiSMwPWbvoe03dFX-g_XWfKtbpm";
// Read before Supabase clears it: a link from a "new password" email says so in the address.
const came = new URLSearchParams(typeof location === "undefined" ? "" : location.hash.slice(1));
/** Whether they got here by opening the link in a password email, or one that has run out. */
export const cameToReset = came.get("type") === "recovery" && came.has("access_token");
export const LINK_SAID = came.has("error_code") ? "That link has run out or was already used. Ask for a new one with \"Forgot password?\"" : "";
export const db = createClient(URL, KEY);

export type User = { id: string; email: string; /** Set for players who log in with a Sui wallet. */ wallet?: string };
const OFFLINE = "Couldn't reach Kivora. Check your internet and try again.";

/** Calls back with who is logged in, now and whenever it changes. */
export function watchUser(tell: (u: User | null) => void) {
  // Supabase asks that nothing else is called from inside this callback, hence the timeout.
  const { data } = db.auth.onAuthStateChange((_, s) => void setTimeout(() => tell(s ? { id: s.user.id, email: s.user.email ?? "", wallet: s.user.app_metadata?.wallet } : null)));
  return () => data.subscription.unsubscribe();
}

const SAID: Record<string, string> = {
  invalid_credentials: "That email and password don't match. Try again.",
  user_already_exists: "That email already has an account. Log in instead.",
  email_exists: "That email already has an account. Log in instead.",
  email_not_confirmed: "Open the link we emailed you first, then log in.",
  email_address_invalid: "That email address doesn't look right.",
  same_password: "That's your old password. Pick a different one.",
  weak_password: "Pick a stronger password. Longer is better.",
  email_address_not_authorized: "Kivora can't send emails to that address yet.",
  over_email_send_rate_limit: "Too many emails went out just now. Try again in an hour.",
  over_request_rate_limit: "Too many tries. Wait a few minutes.",
};
const say = (e: { code?: string; status?: number }) => SAID[e.code ?? ""] ?? (e.status ? "That didn't work. Try again in a moment." : OFFLINE);

/** Each of these gives back a message to show, or "" when it worked. */
export async function signUp(email: string, password: string): Promise<string> {
  const { data, error } = await db.auth.signUp({ email, password, options: { emailRedirectTo: location.origin } });
  if (error) return say(error);
  if (data.session) return "";
  return data.user?.identities?.length === 0 ? SAID.email_exists : "Almost there. Open the link we just emailed you.";
}
/** Players who joined a contest with only a name. The address is made up and gets no email. */
const GUEST = "@kivora-weld.vercel.app";
export const isGuest = (u: { email: string }) => u.email.startsWith("guest-") && u.email.endsWith(GUEST);
/** A player with no email or password to remember. They stay logged in on this device only. */
export async function playAsGuest(): Promise<string> {
  const { data, error } = await db.auth.signUp({ email: `guest-${crypto.randomUUID()}${GUEST}`, password: crypto.randomUUID() });
  return error ? say(error) : data.session ? "" : "That didn't work. Try again in a moment.";
}
/** Turns a guest into a real account. It's the same player, so their scores and prizes stay theirs. */
export async function keepGuest(email: string, password: string): Promise<string> {
  try {
    const r = await fetch(`${URL}/functions/v1/keep-guest`, { method: "POST", headers: { apikey: KEY, "content-type": "application/json", ...(await pass()) }, body: JSON.stringify({ email, password }) });
    const { problem } = await r.json();
    if (problem) return problem === "email_exists" ? "That email already has an account. Use another one to keep this score." : say({ code: problem, status: r.status });
  } catch {
    return OFFLINE;
  }
  // The new password ends the guest's login, so they come straight back in with it.
  return logIn(email, password);
}
/** Takes their name, or the nearest free one, so a taken name never stops anyone from playing. */
export async function claimNear(id: string, name: string, fish: Fish): Promise<string> {
  for (const n of [name, ...Array.from({ length: 4 }, () => `${name.slice(0, 12)}${10 + Math.floor(Math.random() * 90)}`)]) if (!(await claimName(id, n, fish))) return n;
  return "";
}
export async function logIn(email: string, password: string): Promise<string> {
  const { error } = await db.auth.signInWithPassword({ email, password });
  return error ? say(error) : "";
}
/** Off until Supabase has an email account to send from. Without one, only the team would get the link. */
export const CAN_EMAIL = false;
/** Emails a link for picking a new password. It never says whether the email has an account. */
export async function forgotPassword(email: string): Promise<string> {
  const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: location.origin });
  return error ? say(error) : "";
}
export async function newPassword(password: string): Promise<string> {
  const { error } = await db.auth.updateUser({ password });
  return error ? say(error) : "";
}
const askWallet = (body: object) =>
  fetch(`${URL}/functions/v1/wallet-login`, { method: "POST", headers: { apikey: KEY, "content-type": "application/json" }, body: JSON.stringify(body) });

/** A one-time message for this wallet to sign. It lasts five minutes. */
export async function walletMessage(address: string): Promise<{ code: string; message: string }> {
  const r = await askWallet({ address });
  if (!r.ok) throw new Error("no message");
  return r.json();
}
/** Swaps the signed message for a login. New wallets get a new account. */
export async function walletLogin(address: string, code: string, signature: string): Promise<string> {
  const r = await askWallet({ address, code, signature });
  if (!r.ok) return r.status === 401 ? "Sui couldn't confirm that signature. Check your wallet is on Testnet and try again." : r.status === 400 ? "That took a little too long. Try again." : "That didn't work. Try again in a moment.";
  const { token } = await r.json();
  const { error } = await db.auth.verifyOtp({ token_hash: token, type: "email" });
  return error ? say(error) : "";
}
/** Headers that say who is asking, or none for a guest. */
export async function pass(): Promise<Record<string, string>> {
  const { data } = await db.auth.getSession().catch(() => ({ data: { session: null } }));
  return data.session ? { authorization: `Bearer ${data.session.access_token}` } : {};
}
export const logOut = () => db.auth.signOut({ scope: "local" });

/** Takes a username. No two players can have the same one. */
export async function claimName(id: string, name: string, fish: Fish): Promise<string> {
  const { error, status } = await db.from("profiles").upsert({ id, name, fish });
  if (!error) return "";
  return error.code === "23505" ? "Someone already has that name. Pick another." : status ? "That name didn't save. Try another." : OFFLINE;
}

/** Which of these names other players already have. Empty when it can't be checked: claimName has the last word. */
export async function namesTaken(names: string[]): Promise<string[]> {
  const { data } = await db.rpc("names_taken", { names });
  return data ?? [];
}

/** Asks Lofi's live AI, with what he remembers about them. A question he answers joins his memory. */
export async function askKivo(ask: Ask): Promise<{ said: string; left: number; /** Lets his own voice read it out. */ voice?: string } | { problem: string }> {
  try {
    const { data } = await db.auth.getSession();
    if (!data.session) return { problem: "login" };
    const me = data.session.user.id;
    // In class, a job is him teaching. Only what they ask is worth remembering.
    const question = ask.job ? "" : ask.turns.at(-1)!.text;
    const past = question ? recall(memoryOf(me), question, ask.turns.filter((t) => t.me).map((t) => t.text)) : undefined;
    const r = await fetch("/api/kivo", { method: "POST", headers: { authorization: `Bearer ${data.session.access_token}`, "content-type": "application/json" }, body: JSON.stringify({ ...ask, past }) });
    const got = await r.json();
    if (question && got.said) keep(learn(memoryOf(me), { q: question, a: got.said, day: new Date().toISOString().slice(0, 10) }));
    return got;
  } catch {
    return { problem: "down" };
  }
}

/** Asks Kivora to put a course certificate, or a contest's winner's badge, in this Sui wallet. Gives back its ID, or what went wrong. */
export async function claimCertificate(what: { course: string } | { contest: string }, to: string): Promise<{ id: string } | { problem: string }> {
  const { data } = await db.auth.getSession();
  if (!data.session) return { problem: "login" };
  try {
    const r = await fetch("/api/certificate", { method: "POST", headers: { authorization: `Bearer ${data.session.access_token}`, "content-type": "application/json" }, body: JSON.stringify({ ...what, to }) });
    return await r.json();
  } catch {
    return { problem: "down" };
  }
}

type Wear = { nft: string; owner: string; at?: number; signature?: string } | { again: true } | { off: true };
/** Shows an NFT to other players, checks it again, or takes it off. The server asks Sui who owns it. */
export async function wear(what: Wear): Promise<{ shown: boolean; gone?: boolean } | { problem: string }> {
  try {
    const { data } = await db.auth.getSession();
    if (!data.session) return { problem: "login" };
    const r = await fetch(`${URL}/functions/v1/wear`, { method: "POST", headers: { apikey: KEY, authorization: `Bearer ${data.session.access_token}`, "content-type": "application/json" }, body: JSON.stringify(what) });
    return await r.json();
  } catch {
    return { problem: "down" };
  }
}

/** Asks Kivora about this player's deposit on Sui. If the course is finished, this is also what sends it back. */
export async function askDeposit(course: string): Promise<HeldNow | { problem: string }> {
  const { data } = await db.auth.getSession();
  if (!data.session) return { problem: "login" };
  try {
    const r = await fetch("/api/deposit", { method: "POST", headers: { authorization: `Bearer ${data.session.access_token}`, "content-type": "application/json" }, body: JSON.stringify({ course }) });
    return await r.json();
  } catch {
    return { problem: "down" };
  }
}

/** The saved progress, or null for a new player. Throws when it can't be reached. */
export async function pull(id: string): Promise<Partial<Save> | null> {
  const { data, error } = await db.from("saves").select("data").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data?.data ?? null;
}
/** Pictures are left out: they stay on the device. */
export async function push(id: string, save: Save) {
  const { error } = await db.from("saves").upsert({ id, data: { ...save, img: "" } });
  if (error) throw new Error(error.message);
}
