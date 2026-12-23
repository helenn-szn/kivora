import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { OG_SIZE, ogImage } from "@/components/og.tsx";
import { dayOn } from "@/lib/certificate.ts";
import { find } from "@/lib/issuer.ts";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A Kivora course certificate";

/** The picture wallets and X show for a certificate. */
export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const c = await find((await params).id).catch(() => null);
  if (!c) return ogImage("Kivora certificate", "Learn Sui from a rude pufferfish");
  const medal = `data:image/png;base64,${(await readFile(join(process.cwd(), "public/cert/medal.png"))).toString("base64")}`;
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: "linear-gradient(120deg,#5c8dff,#2a55ea 45%,#1d3cc0)", color: "#fff", alignItems: "center", padding: "0 40px 0 76px", position: "relative" }}>
      {[300, 900].map((x) => <div key={x} style={{ position: "absolute", left: x, top: 0, width: 300, height: 630, background: "#ffffff12" }} />)}
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ display: "flex", fontSize: 34 }}>Kivora</div>
        <div style={{ display: "flex", fontSize: 88, lineHeight: 1.05, marginTop: 44 }}>{c.player}</div>
        <div style={{ display: "flex", fontSize: 52, lineHeight: 1.15, marginTop: 10 }}>finished {c.course}</div>
        <div style={{ display: "flex", fontSize: 30, marginTop: 40, color: "#ffffffde" }}>{`${c.level} level, ${dayOn(c.finished)}`}</div>
        <div style={{ display: "flex", fontSize: 30, marginTop: 8, color: "#ffffffde" }}>{`Certificate no. ${c.number}, on Sui`}</div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={medal} width={440} height={440} alt="" />
    </div>,
    OG_SIZE,
  );
}
