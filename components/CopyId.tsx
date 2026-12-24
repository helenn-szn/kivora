"use client";
import { useState } from "react";
import { copyText } from "@/lib/copy.ts";

/** A long Sui ID, cut short on the page and copied whole. */
export function CopyId({ id }: { id: string }) {
  const [done, setDone] = useState("");
  return <button className="cid" aria-label={`Copy ${id}`} onClick={() => copyText(id).then((ok) => { setDone(ok ? "Copied" : "Blocked"); setTimeout(() => setDone(""), 1800); })}><code>{id.slice(0, 8)}…{id.slice(-4)}</code><span aria-live="polite">{done || "Copy"}</span></button>;
}
