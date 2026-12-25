import { OG_SIZE, ogImage } from "@/components/og.tsx";
import { fromToken } from "@/lib/challenge.ts";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A Kivora battle challenge";

export default async function Image({ params }: { params: Promise<{ token: string }> }) {
  const c = fromToken((await params).token);
  return c
    ? ogImage(`${c.name} scored ${c.points}. Beat it.`, `${c.right} of ${c.questions.length} right about Sui`)
    : ogImage("Think you know Sui?", "Ten questions. One grumpy yeti.");
}
