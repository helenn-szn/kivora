import type { Metadata } from "next";

export const metadata: Metadata = { title: "Signing you in", robots: "noindex", referrer: "no-referrer" };

/** Where Google sends its small window back to. The page that opened it reads the answer and closes this one straight away. */
export default function Page() {
  return <main className="gback main"><p>Signing you in…</p><p className="small">This window closes by itself. If it doesn&apos;t, close it and try again.</p></main>;
}
