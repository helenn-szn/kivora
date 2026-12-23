/** Our own 3D graphics, one for each course. The files are in public/art, and the scenes that made them are in art/. */
export const Art = ({ name, alt = "" }: { name: string; alt?: string }) => (
  // Already small and the right size, so Next's image tool has nothing to add.
  // eslint-disable-next-line @next/next/no-img-element
  <span className="art1"><img src={`/art/${name}.webp`} alt={alt} width={1400} height={700} loading="lazy" /></span>
);
