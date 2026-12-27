import type { Metadata } from "next";
import { Stuck } from "@/components/Stuck.tsx";

export const metadata: Metadata = { title: "Signing you in", robots: "noindex", referrer: "no-referrer" };

/** Where Google sends its small window back to. The page that opened it reads the answer and closes this one straight away. */
export default function Page() {
  return <main className="gback main"><Stuck /></main>;
}
