import { COURSES, finished } from "../../../lib/courses.ts";
import { canHold } from "../../../lib/deposit.ts";
import { depositClaim, depositNow, giveBack } from "../../../lib/issuer.ts";
import { playerOf } from "../../../lib/player.ts";

export const maxDuration = 45;
const no = (problem: string, status: number) => Response.json({ problem }, { status });

export const POST = (request: Request) => look(request).catch((e) => {
  console.error("deposit", String(e).slice(0, 300));
  return no("down", 502);
});

/** Says where a player's deposit for a course is. If they've finished the course, it's sent back first. */
async function look(request: Request) {
  const body = await request.json().catch(() => null);
  const course = COURSES.find((c) => c.id === body?.course);
  if (!canHold || !course || course.free) return no("bad", 400);
  const who = await playerOf(request);
  if (who === "login") return no("login", 401);
  if (who === "down") return no("down", 502);
  const claim = depositClaim(who.id, course.id);
  const done = !!who.save && finished(who.save, course);
  // Two at the same moment can collide, because both use Kivora's one key. The second just goes again.
  for (let go = 0; go < 4; go++) {
    const now = await depositNow(claim);
    if (now.state !== "on" || !done) return Response.json(now);
    try {
      return Response.json({ ...now, state: "back", tx: await giveBack(now.id) });
    } catch (e) {
      console.error("deposit", go, String(e).slice(0, 300));
      await new Promise((r) => setTimeout(r, 400 + Math.random() * 900));
    }
  }
  return no("down", 502);
}
