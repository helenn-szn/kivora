"use client";
import { useState } from "react";

type Props = { id: string; course: string; /** Looking at their own, so it speaks as them. */ mine?: string };
/** Posting a certificate, copying its link, and saving its picture. Nothing is posted until they press Post on X. */
export function CertActs({ id, course, mine }: Props) {
  const [copied, setCopied] = useState(false);
  const path = `/c/${id}`;
  const text = mine ? `I finished ${course} on Kivora, and Lofi the Yeti had to put it in writing. It's soulbound on Sui, so I can't even sell it:` : `A soulbound certificate on Sui, for finishing ${course} with Lofi the Yeti:`;
  return (
    <div className="acts">
      <a className="btn" href={`https://x.com/intent/post?text=${encodeURIComponent(text)}`} onClick={(e) => { e.currentTarget.href = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(location.origin + path)}`; }} target="_blank" rel="noreferrer">Post on X</a>
      <button className="btn alt" onClick={() => navigator.clipboard.writeText(location.origin + path).then(() => setCopied(true), () => {})}>{copied ? "Copied" : "Copy link"}</button>
      <a className="btn alt" href={`${path}/opengraph-image`} download={`Kivora ${course} certificate.png`}>Save picture</a>
    </div>
  );
}
