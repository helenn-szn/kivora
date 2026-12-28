import { isAddress } from "../../../lib/certificate.ts";
import { certLevel, winLevel } from "../../../lib/certlook.ts";
import { badgePlace } from "../../../lib/contest.ts";
import { COURSES, finished } from "../../../lib/courses.ts";
import { claimFor, issue, issuedFor } from "../../../lib/issuer.ts";
import { boardOf, playerOf } from "../../../lib/player.ts";

export const maxDuration = 45;
const no = (problem: string, status: number) => Response.json({ problem }, { status });

export const POST = (request: Request) => claim(request).catch((e) => {
  console.error("certificate", String(e).slice(0, 300));
  return no("down", 502);
});

/** Puts a course certificate, or a winner's badge from a contest, in a player's Sui wallet. They must be logged in, and the database must show they earned it. */
async function claim(request: Request) {
  const body = await request.json().catch(() => null);
  if (!isAddress(body?.to)) return no("bad", 400);
  if (body.contest !== undefined) return badge(request, body.contest, body.to);
  const course = COURSES.find((c) => c.id === body.course);
  if (!course) return no("bad", 400);
  const who = await playerOf(request);
  if (who === "login") return no("login", 401);
  if (who === "down") return no("down", 502);
  const { id, name, save: s } = who;
  if (!s || !name || !finished(s, course)) return no("unfinished", 403);
  return give(claimFor(id, course.id), { course: course.name, player: name, level: certLevel(s) }, body.to);
}

/** Their place and points come from the database, which marked the answers. Nothing they send can change them. */
async function badge(request: Request, contest: unknown, to: string) {
  if (typeof contest !== "string" || !/^[0-9a-f-]{36}$/.test(contest)) return no("bad", 400);
  const who = await playerOf(request);
  if (who === "login") return no("login", 401);
  if (who === "down") return no("down", 502);
  if (who.guest) return no("guest", 403);
  const b = await boardOf(request, contest);
  if (b === "down") return no("down", 502);
  const place = b && b.id === contest && who.name ? badgePlace(b, b.now) : 0;
  if (!b || !place) return no("no-win", 403);
  return give(claimFor(who.id, `contest:${b.id}`), { course: b.title, player: who.name, level: winLevel(place, b.mine!.points) }, to);
}

async function give(key: Uint8Array, c: { course: string; player: string; level: string }, to: string) {
  // Two at the same moment can collide, because both use Kivora's one key. The second just goes again.
  for (let go = 0; go < 4; go++) {
    try {
      const had = await issuedFor(key);
      if (had) return Response.json({ id: had });
      return Response.json({ id: await issue(key, c, to) });
    } catch (e) {
      console.error("certificate", go, String(e).slice(0, 300));
      if (/balance|insufficient|gas/i.test(String(e))) return no("empty", 503);
      await new Promise((r) => setTimeout(r, 400 + Math.random() * 900));
    }
  }
  return no("down", 502);
}
