import { brief, readAsk, tidy } from "../../../lib/kivo.ts";
import { sealAnswer } from "../../../lib/speech.ts";

const DB = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://klwvtiarzddrjxhgemzo.supabase.co";
const DB_KEY = process.env.NEXT_PUBLIC_SUPABASE_KEY ?? "sb_publishable_SRqvRiSMwPWbvoe03dFX-g_XWfKtbpm";
const AI = process.env.GROQ_URL ?? "https://api.groq.com/openai/v1/chat/completions";
/** The better one first. Each has its own free daily limit, so the second takes over when the first runs out. */
const MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];

export const maxDuration = 30;
const no = (problem: string, status: number) => Response.json({ problem }, { status });

/** One answer from Lofi's live AI. Players only, 60 a day each. */
export async function POST(request: Request) {
  const text = await request.text();
  if (text.length > 16000) return no("bad", 413);
  let ask;
  try {
    ask = readAsk(JSON.parse(text));
  } catch {
    ask = null;
  }
  if (!ask) return no("bad", 400);
  const pass = request.headers.get("authorization");
  if (!pass) return no("login", 401);
  if (!process.env.GROQ_API_KEY) return no("off", 503);

  // The database checks who they are and counts the question, in one go.
  const turn = await fetch(`${DB}/rest/v1/rpc/kivo_turn`, { method: "POST", headers: { apikey: DB_KEY, authorization: pass, "content-type": "application/json" }, body: "{}" });
  if (!turn.ok) return (await turn.text()).includes("enough") ? no("enough", 429) : no("login", 401);
  const left = Number(await turn.text());

  const messages = [{ role: "system", content: brief(ask) }, ...ask.turns.map((t) => ({ role: t.me ? "user" : "assistant", content: t.text }))];
  // In class he may speak without being asked anything.
  if (ask.job && messages.at(-1)!.role !== "user") messages.push({ role: "user", content: "Go on." });
  let busy = false;
  for (const model of MODELS) {
    try {
      const r = await fetch(AI, {
        method: "POST",
        headers: { authorization: `Bearer ${process.env.GROQ_API_KEY}`, "content-type": "application/json" },
        body: JSON.stringify({ model, messages, max_completion_tokens: 700, reasoning_effort: "low", include_reasoning: false }),
        signal: AbortSignal.timeout(12000),
      });
      if (!r.ok) {
        busy ||= r.status === 429;
        // The reason only, never what the player wrote.
        console.error("kivo", model, r.status);
        continue;
      }
      const said = tidy((await r.json()).choices?.[0]?.message?.content ?? "");
      // Answers to a question can be read out in his own voice. Whole lessons can't, because that would use up the credits.
      const voice = !ask.job && process.env.ELEVENLABS_API_KEY && process.env.ELEVENLABS_VOICE_ID ? sealAnswer(process.env.ELEVENLABS_API_KEY, said) : undefined;
      if (said) return Response.json({ said, left, voice });
    } catch (e) {
      console.error("kivo", model, (e as Error).name);
    }
  }
  return busy ? no("busy", 429) : no("down", 502);
}
