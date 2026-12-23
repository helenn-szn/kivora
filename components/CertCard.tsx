import { dayOn, type Certificate } from "@/lib/certificate.ts";

/** The certificate itself, as it looks in the app and on its own page. */
export const CertCard = ({ c }: { c: Omit<Certificate, "id"> }) => (
  <div className="cert">
    <span>Kivora</span>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/cert/medal.png" alt="" width={480} height={480} />
    <p>{c.player}</p>
    <h2>finished {c.course}</h2>
    <small>{c.level} level, {dayOn(c.finished)}</small>
    {c.number !== "0" && <small className="no">No. {c.number}</small>}
  </div>
);
