import type { Metadata } from "next";
import { Game } from "@/components/Game.tsx";

export const metadata: Metadata = { title: "Join a contest on Kivora", description: "Type the code, pick a name and play. No sign-up." };

/** For people who have a contest's code but not its link. */
export default function Page() {
  return <Game invite="" />;
}
