import type { Metadata } from "next";
import { Game } from "@/components/Game.tsx";
import { fromToken } from "@/lib/challenge.ts";

type Props = { params: Promise<{ token: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = fromToken((await params).token);
  if (!c) return { title: "Kivora" };
  return {
    title: `${c.name} scored ${c.points} on Kivora. Beat it.`,
    description: "Same five questions about Sui, ten seconds each. The pufferfish is not on your side.",
  };
}

export default async function Page({ params }: Props) {
  const challenge = fromToken((await params).token);
  return <Game challenge={challenge} brokenLink={!challenge} />;
}
