import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const OG_SIZE = { width: 1200, height: 630 };

/** The picture X shows under a Kivora link. */
export async function ogImage(title: string, line: string) {
  const face = `data:image/png;base64,${(await readFile(join(process.cwd(), "public/teacher/share.png"))).toString("base64")}`;
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: "#0e1015", color: "#fff", alignItems: "center", padding: "0 40px 0 72px" }}>
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ display: "flex", fontSize: 38 }}>Kivora</div>
        <div style={{ display: "flex", fontSize: 76, lineHeight: 1.08, marginTop: 28 }}>{title}</div>
        <div style={{ display: "flex", fontSize: 36, marginTop: 28 }}>{line}</div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={face} width={520} height={520} alt="" />
    </div>,
    OG_SIZE,
  );
}
