import type { Metadata } from "next";
import { Game } from "@/components/Game.tsx";
import { cleanCode } from "@/lib/contest.ts";

export const metadata: Metadata = { title: "You're invited to a contest on Kivora", description: "Same questions about Sui for everyone, one try, free to enter. The best score wins." };

/** A contest's invite link. New players sign up first, then land on the contest. */
export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  return <Game invite={cleanCode((await params).code)} />;
}
