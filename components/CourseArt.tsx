/**
 * The official mascot or logo that goes in front of a course's picture. These are the owners' own files, from their
 * public projects (MystenLabs/walrus and MystenLabs/seal). Don't redraw, recolour or crop them.
 */
const MARK: Record<string, { file: string; alt: string; note: string }> = {
  walrus: { file: "walrus-mascot.webp", alt: "The Walrus mascot", note: "The Walrus name and mascot belong to the Walrus team. Kivora is independent and isn't made by them." },
  seal: { file: "seal-logo.svg", alt: "The Seal logo", note: "The Seal name and logo belong to Mysten Labs. Kivora is independent and isn't made by them." },
};
/** Who the teacher belongs to. */
export const LOFI_NOTE = "Lofi the Yeti belongs to the Lofi team and teaches here with their permission. Kivora is independent and isn't made by them.";
/** Said on the course page, so nobody takes it for the official course. */
export const ownerNote = (name: string) => MARK[name]?.note;

/* eslint-disable @next/next/no-img-element -- already small and the right size, so Next's image tool has nothing to add. */
/** Our own 3D graphics, one for each course. The files are in public/art, and the scenes that made them are in art/. */
export const Art = ({ name }: { name: string }) => (
  <span className={`art1 a-${name}`}>
    <img src={`/art/${name}.webp`} alt="" width={1260} height={1080} loading="lazy" />
    {MARK[name] && <img className="mark" src={`/brand/${MARK[name].file}`} alt={MARK[name].alt} loading="lazy" />}
  </span>
);
