import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { dayOn, type Certificate } from "@/lib/certificate.ts";
import { certLines, certLook, shortId } from "@/lib/certlook.ts";
import { OG_SIZE } from "./og.tsx";

const file = (path: string) => readFile(join(process.cwd(), path));
/** The picture of a certificate that wallets and X show. It matches CertCard. */
export async function certImage(c: Certificate & { owner: string }) {
  const { art, deep } = certLook(c.course, c.level);
  const lines = certLines(c);
  const [bg, lofi, mid, bold] = await Promise.all([file(`public/cert/${art}.jpg`), file("public/cert/lofi.png"), file("app/c/fonts/mona-sans-latin-600-normal.woff"), file("app/c/fonts/mona-sans-latin-800-normal.woff")]);
  const abs = (s: object) => ({ position: "absolute" as const, display: "flex", ...s });
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: deep, color: "#fff", fontFamily: "Mona", fontWeight: 600, position: "relative" }}>
      {/* eslint-disable @next/next/no-img-element */}
      <img src={`data:image/jpeg;base64,${bg.toString("base64")}`} width={840} height={720} alt="" style={abs({ right: -30, top: -20 })} />
      <div style={abs({ left: 0, top: 0, width: 900, height: 630, backgroundImage: `linear-gradient(90deg, ${deep} 43%, ${deep}00)` })} />
      <div style={abs({ left: 0, top: 330, width: 1200, height: 300, backgroundImage: `linear-gradient(180deg, ${deep}00, ${deep})` })} />
      <img src={`data:image/png;base64,${lofi.toString("base64")}`} width={380} height={380} alt="" style={abs({ left: 700, top: 262 })} />
      <div style={abs({ left: 64, top: 52, fontSize: 36, fontWeight: 800 })}>Kivora</div>
      <div style={abs({ right: 56, top: 54, fontSize: 28 })}>{`No. ${c.number}`}</div>
      <div style={abs({ left: 64, top: 176, width: 640, flexDirection: "column" })}>
        <div style={{ display: "flex", fontSize: c.player.length > 10 ? 78 : 104, fontWeight: 800, letterSpacing: -3, lineHeight: 1 }}>{c.player}</div>
        <div style={{ display: "flex", fontSize: lines.did.length > 40 ? 36 : 46, marginTop: 14, letterSpacing: -1 }}>{lines.did}</div>
        <div style={{ display: "flex", fontSize: 28, marginTop: 20, color: "#ffffffd9" }}>{`${lines.note}, ${dayOn(c.finished)}`}</div>
      </div>
      <div style={abs({ left: 64, bottom: 52, alignItems: "center", background: "#fff", color: "#0a0d1c", borderRadius: 99, padding: "14px 26px 14px 20px", fontSize: 27 })}>
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#0a0d1c" strokeWidth="2.6"><rect x="5" y="11" width="14" height="9" rx="2.5" fill="#0a0d1c" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
        <span style={{ marginLeft: 12, fontWeight: 800 }}>Soulbound</span><span style={{ marginLeft: 9 }}>{`to ${shortId(c.owner)}`}</span>
      </div>
    </div>,
    { ...OG_SIZE, fonts: [{ name: "Mona", data: mid, weight: 600 }, { name: "Mona", data: bold, weight: 800 }] },
  );
}
