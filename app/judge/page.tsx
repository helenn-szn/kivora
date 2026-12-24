import type { Metadata } from "next";
import { Game } from "@/components/Game.tsx";

export const metadata: Metadata = { title: "Kivora for judges", robots: "noindex" };

/** Straight to the end of a course, so nobody has to do nine lessons to see it. */
export default function Page() {
  return <Game judge />;
}
