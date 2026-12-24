import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/mona-sans/wdth.css";
import "./globals.css";
import "./look.css";
import "./landing.css";
import "./lessons.css";
import "./map.css";
import "./host.css";

const site = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(site ? `https://${site}` : "http://localhost:3000"),
  title: "Kivora: learn Sui, get roasted, beat your friends",
  description: "A full Sui course taught by a rude pufferfish. Read it, or join his live class and let him yell.",
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#f4f5f7" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
