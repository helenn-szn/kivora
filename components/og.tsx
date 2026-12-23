import { ImageResponse } from "next/og";
import { drawFish, KIVO } from "@/lib/fish.ts";

export const OG_SIZE = { width: 1200, height: 630 };

/** The picture X shows under a Kivora link. */
export function ogImage(title: string, line: string) {
  const fish = `data:image/svg+xml;base64,${Buffer.from(
    drawFish(KIVO, "shout").replace("<svg ", '<svg width="520" height="520" '),
  ).toString("base64")}`;
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: "#0e1015", color: "#fff", alignItems: "center", padding: "0 40px 0 72px" }}>
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ display: "flex", fontSize: 38 }}>Kivora</div>
        <div style={{ display: "flex", fontSize: 76, lineHeight: 1.08, marginTop: 28 }}>{title}</div>
        <div style={{ display: "flex", fontSize: 36, marginTop: 28 }}>{line}</div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={fish} width={520} height={520} alt="" />
    </div>,
    OG_SIZE,
  );
}
