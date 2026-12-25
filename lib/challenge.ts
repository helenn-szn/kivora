// A battle link carries the whole challenge: its questions, who set it and
// their score. It is signed, so changing the score in the link breaks it.
import { createHmac, timingSafeEqual } from "node:crypto";
import { readFish, type Fish } from "./fish.ts";
import { OLD_RUN, PER_RUN, score, type Answer } from "./game.ts";
import { pictureUrl } from "./nfts.ts";
import { questionAt } from "./questions.ts";

export type Challenge = { questions: number[]; name: string; fish: Fish; points: number; right: number; /** The NFT they wear, once the server has checked it. */ img?: string };

function secret(): string {
  const s = process.env.CHALLENGE_SECRET;
  if (s) return s;
  if (process.env.NODE_ENV === "production") throw new Error("CHALLENGE_SECRET is not set");
  return "local-development-only";
}

const sign = (body: string) => createHmac("sha256", secret()).update(body).digest("base64url").slice(0, 22);

const cleanName = (v: unknown) =>
  (typeof v === "string" ? v : "").replace(/[\p{C}\p{Zl}\p{Zp}]/gu, "").trim().slice(0, 14) || "Someone";

function readQuestions(v: unknown): number[] | null {
  if (!Array.isArray(v) || ![PER_RUN, OLD_RUN].includes(v.length) || new Set(v).size !== v.length) return null;
  return v.every((q) => Number.isInteger(q) && q >= 0 && !!questionAt(q)) ? v : null;
}

/** Builds a challenge from what a player's page sent. The score is worked out here, not taken from the page. */
export function buildChallenge(input: unknown): Challenge | null {
  const v = (input ?? {}) as { questions?: unknown; answers?: unknown; name?: unknown; fish?: unknown };
  const questions = readQuestions(v.questions);
  const fish = readFish(v.fish);
  if (!questions || !fish || !Array.isArray(v.answers) || v.answers.length !== questions.length) return null;
  const answers = v.answers as Answer[];
  const valid = answers.every(
    (a) => a && Number.isInteger(a.picked) && a.picked >= -1 && a.picked <= 3 && Number.isFinite(a.left),
  );
  if (!valid) return null;
  const { points, right } = score(answers);
  return { questions, name: cleanName(v.name), fish, points, right };
}

export function toToken(c: Challenge): string {
  const { c: skin, w, e, x } = c.fish;
  const body = Buffer.from(JSON.stringify([c.questions, c.name, [skin, w, e, x], c.points, c.right, ...(c.img ? [c.img] : [])])).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function fromToken(token: string): Challenge | null {
  const [body, mark, extra] = token.split(".");
  if (!body || !mark || extra !== undefined) return null;
  const good = Buffer.from(sign(body));
  const given = Buffer.from(mark);
  if (good.length !== given.length || !timingSafeEqual(good, given)) return null;
  try {
    const [questions, name, [c, w, e, x], points, right, img] = JSON.parse(Buffer.from(body, "base64url").toString());
    const fish = readFish({ c, w, e, x });
    // Questions can be removed later, so an old signed link is still checked.
    return readQuestions(questions) && fish ? { questions, name, fish, points, right, ...(img && { img: pictureUrl(img) }) } : null;
  } catch {
    return null;
  }
}
