"use client";
import type { CSSProperties, PointerEvent } from "react";
import { dayOn, type Certificate } from "@/lib/certificate.ts";
import { certLook, shortId } from "@/lib/certlook.ts";
import { Icon } from "./bits.tsx";

type Props = {
  c: Pick<Certificate, "course" | "player" | "level" | "finished"> & { /** Missing until it's on Sui. */ number?: string };
  /** The wallet it's locked to. */
  owner?: string;
};

/** The certificate itself, as it looks in the app and on its own page. It leans towards the pointer, and the light moves with it. */
export function CertCard({ c, owner }: Props) {
  const { art, deep } = certLook(c.course);
  const lean = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", String((e.clientX - r.left) / r.width));
    e.currentTarget.style.setProperty("--y", String((e.clientY - r.top) / r.height));
  };
  const rest = (e: PointerEvent<HTMLElement>) => ["--x", "--y"].forEach((v) => e.currentTarget.style.removeProperty(v));
  return (
    /* eslint-disable @next/next/no-img-element -- already the right size */
    <article className="cert" style={{ "--deep": deep } as CSSProperties} onPointerMove={lean} onPointerLeave={rest}>
      <div className="cface">
        <img className="cart" src={`/cert/${art}.jpg`} alt="" width={980} height={840} />
        <img className="clofi" src="/cert/lofi.png" alt="Lofi the Yeti, pointing with his stick" width={512} height={512} />
        <header><b>Kivora</b><span>{c.number && c.number !== "0" ? `No. ${c.number}` : "Not claimed yet"}</span></header>
        <div className="cwho">
          <h2>{c.player}</h2>
          <p>finished {c.course}</p>
          <small>{c.level === "Judge's preview" ? c.level : `${c.level} level`}, {dayOn(c.finished)}</small>
        </div>
        <footer><Icon name="lock" />{owner ? <span><b>Soulbound</b> to {shortId(owner)}</span> : <span><b>Soulbound</b> once you claim it</span>}</footer>
      </div>
    </article>
  );
}
