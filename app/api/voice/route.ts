import { mayBeSaid } from "../../../lib/speech.ts";
import { speakable } from "../../../lib/voice.ts";

const VOICES = process.env.ELEVENLABS_URL ?? "https://api.elevenlabs.io/v1/text-to-speech";
export const maxDuration = 15;
const no = (problem: string, status: number) => Response.json({ problem }, { status });

/** One line of a live answer, in Lofi's own voice. Anything else gets refused, and the page falls back to the browser's voice. */
export async function POST(request: Request) {
  const { ELEVENLABS_API_KEY: key, ELEVENLABS_VOICE_ID: voice, ELEVENLABS_MODEL: model = "eleven_flash_v2_5" } = process.env;
  if (!key || !voice) return no("off", 503);
  const text = await request.text();
  if (text.length > 8000) return no("bad", 413);
  let ask: unknown = null;
  try {
    ask = JSON.parse(text);
  } catch {
    // Refused below.
  }
  if (!mayBeSaid(key, ask)) return no("bad", 403);
  try {
    const r = await fetch(`${VOICES}/${encodeURIComponent(voice)}?output_format=mp3_44100_64`, {
      method: "POST",
      headers: { "xi-api-key": key, "content-type": "application/json" },
      body: JSON.stringify({ text: speakable(ask.line), model_id: model }),
      signal: AbortSignal.timeout(9000),
    });
    if (r.ok) return new Response(r.body, { headers: { "content-type": "audio/mpeg", "cache-control": "no-store" } });
    // The reason only: a wrong key, or no credits left.
    const why = (await r.json().catch(() => null)) as { detail?: { status?: string } } | null;
    console.error("voice", r.status, why?.detail?.status ?? "");
    return no(r.status === 429 ? "busy" : "off", r.status === 429 ? 429 : 503);
  } catch (e) {
    console.error("voice", (e as Error).name);
    return no("down", 502);
  }
}
