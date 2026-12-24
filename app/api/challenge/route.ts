import { pictureOf } from "@/lib/player.ts";
import { buildChallenge, toToken } from "@/lib/challenge.ts";

export async function POST(request: Request) {
  const text = await request.text();
  if (text.length > 4000) return Response.json({ error: "Too much data" }, { status: 413 });
  let input: unknown;
  try {
    input = JSON.parse(text);
  } catch {
    return Response.json({ error: "Not valid JSON" }, { status: 400 });
  }
  const challenge = buildChallenge(input);
  if (!challenge) return Response.json({ error: "Not a finished battle" }, { status: 400 });
  // Only a logged-in player's own picture, and only one the server has already checked.
  const img = await pictureOf(request).catch(() => "");
  if (img) challenge.img = img;
  return Response.json({ path: `/b/${toToken(challenge)}`, points: challenge.points });
}
