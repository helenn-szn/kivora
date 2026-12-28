"use client";
import { useState } from "react";
import { certLines, isWin } from "@/lib/certlook.ts";
import { copyText } from "@/lib/copy.ts";

type Props = { id: string; course: string; level: string; /** Looking at their own, so it speaks as them. */ mine?: string };
/** Posting a certificate, copying its link, and saving its picture. Nothing is posted until they press Post on X. */
export function CertActs({ id, course, level, mine }: Props) {
  const win = isWin(level);
  const [copied, setCopied] = useState<boolean>();
  const path = `/c/${id}`;
  const text = win ? (mine ? `I ${certLines({ course, level }).did} on Kivora with ${certLines({ course, level }).note}. The badge is on Sui, and nobody can buy one:` : `A winner's badge on Sui, for ${level.slice(0, 3)} place in ${course} on Kivora:`) : mine ? `I finished ${course} on Kivora, and Lofi the Yeti had to put it in writing. It's soulbound on Sui, so I can't even sell it:` : `A soulbound certificate on Sui, for finishing ${course} with Lofi the Yeti:`;
  return (
    <div className="acts">
      <a className="btn" href={`https://x.com/intent/post?text=${encodeURIComponent(text)}`} onClick={(e) => { e.currentTarget.href = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(location.origin + path)}`; }} target="_blank" rel="noreferrer">Post on X</a>
      <button className="btn alt" onClick={() => copyText(location.origin + path).then(setCopied)}>{copied ? "Copied" : "Copy link"}</button>
      <a className="btn alt" href={`${path}/opengraph-image`} download={`Kivora ${win ? "winner badge" : `${course} certificate`}.png`}>Save picture</a>
      {copied === false && <label className="mute small linkbox">Your browser won&apos;t let us copy. Here&apos;s the link:<input type="text" readOnly autoFocus value={location.origin + path} onFocus={(e) => e.target.select()} /></label>}
    </div>
  );
}
