"use client";
import { useState, type ReactNode } from "react";

/** A picture that steps aside for the drawn face when it doesn't load. */
export function Photo({ src, children }: { src: string; children: ReactNode }) {
  const [lost, setLost] = useState("");
  // eslint-disable-next-line @next/next/no-img-element
  return lost === src ? children : <img src={src} alt="" onError={() => setLost(src)} />;
}
