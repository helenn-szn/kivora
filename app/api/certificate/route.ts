import { isAddress } from "../../../lib/certificate.ts";
import { KNOW } from "../../../lib/course.ts";
import { COURSES, finished } from "../../../lib/courses.ts";
import { claimFor, issue, issuedFor } from "../../../lib/issuer.ts";
import { fill } from "../../../lib/save.ts";

const DB = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://klwvtiarzddrjxhgemzo.supabase.co";
const DB_KEY = process.env.NEXT_PUBLIC_SUPABASE_KEY ?? "sb_publishable_SRqvRiSMwPWbvoe03dFX-g_XWfKtbpm";

export const maxDuration = 45;
const no = (problem: string, status: number) => Response.json({ problem }, { status });

export const POST = (request: Request) => claim(request).catch((e) => {
  console.error("certificate", String(e).slice(0, 300));
  return no("down", 502);
});

/** Puts a course certificate in a player's Sui wallet. They must be logged in, and their saved progress must show the course is finished. */
async function claim(request: Request) {
  const body = await request.json().catch(() => null);
  const course = COURSES.find((c) => c.id === body?.course);
  if (!course || !isAddress(body.to)) return no("bad", 400);
  const pass = request.headers.get("authorization");
  if (!pass) return no("login", 401);

  // Asked with the player's own login, so they can only ever claim for themselves.
  const ask = (path: string) => fetch(`${DB}${path}`, { headers: { apikey: DB_KEY, authorization: pass }, cache: "no-store" });
  const who = await ask("/auth/v1/user");
  if (!who.ok) return no("login", 401);
  const { id } = await who.json();
  const [saves, names] = await Promise.all([ask(`/rest/v1/saves?select=data&id=eq.${id}`), ask(`/rest/v1/profiles?select=name&id=eq.${id}`)]);
  if (!saves.ok || !names.ok) return no("down", 502);
  const [save, name] = [(await saves.json())[0]?.data, (await names.json())[0]?.name];
  if (!save || !name) return no("unfinished", 403);
  const s = fill(save);
  if (!finished(s, course)) return no("unfinished", 403);

  const key = claimFor(id, course.id);
  // Two at the same moment can collide, because both use Kivora's one key. The second just goes again.
  for (let go = 0; go < 4; go++) {
    try {
      const had = await issuedFor(key);
      if (had) return Response.json({ id: had });
      return Response.json({ id: await issue(key, { course: course.name, player: name, level: KNOW.find((k) => k.id === s.know)!.name }, body.to) });
    } catch (e) {
      console.error("certificate", go, String(e).slice(0, 300));
      if (/balance|insufficient|gas/i.test(String(e))) return no("empty", 503);
      await new Promise((r) => setTimeout(r, 400 + Math.random() * 900));
    }
  }
  return no("down", 502);
}
