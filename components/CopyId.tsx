"use client";
import { useState } from "react";

/** A long Sui ID, cut short on the page and copied whole. */
export function CopyId({ id }: { id: string }) {
  const [done, setDone] = useState(false);
  return <button className="cid" aria-label={`Copy ${id}`} onClick={() => navigator.clipboard.writeText(id).then(() => { setDone(true); setTimeout(() => setDone(false), 1800); }, () => {})}><code>{id.slice(0, 8)}…{id.slice(-4)}</code><span aria-live="polite">{done ? "Copied" : "Copy"}</span></button>;
}
