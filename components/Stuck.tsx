"use client";
import { useEffect, useState } from "react";
import { FROM, backTo } from "@/lib/home.ts";

/** The way out when Google's window doesn't close by itself, which happens inside apps like X. */
export function Stuck() {
  const [to, setTo] = useState("");
  useEffect(() => {
    const t = setTimeout(() => {
      let from: string | null = null;
      try { from = localStorage.getItem(FROM); } catch {} // Then it's the front page.
      setTo(backTo(from));
    }, 4000);
    return () => clearTimeout(t);
  }, []);
  if (!to) return <><p>Signing you in…</p><p className="small">This window closes by itself.</p></>;
  return (
    <>
      <p>Google got stuck</p>
      <p className="small">This happens inside apps like X. Go back and use your email, or open Kivora in Chrome or Safari.</p>
      <a className="btn" href={to}>Go back to Kivora</a>
    </>
  );
}
