import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/rubik";
import "./globals.css";

const site = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(site ? `https://${site}` : "http://localhost:3000"),
  title: "Kivora: learn Sui, get roasted, beat your friends",
  description: "Dive through five levels, answer against the clock, and try not to annoy the pufferfish.",
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#2457ff" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
