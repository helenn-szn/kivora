// A photo for each course, from Unsplash. Their rules: load it from them, and name the photographer.
const PHOTO: Record<string, { id: string; by: string; page: string; /** Shows until the photo loads. */ tint: string }> = {
  zero: { id: "photo-1488272690691-2636704d6000", by: "JJ Ying", page: "PDxYfXVlK2M", tint: "#5d93b3" },
  safe: { id: "photo-1768839722988-91767bb82b10", by: "Sasun Bughdaryan", page: "cX8kNl8X0Ys", tint: "#c9a98e" },
  walrus: { id: "photo-1558494949-ef010cbdcc31", by: "Taylor Vick", page: "M5tzZtFCOfs", tint: "#2b2a2e" },
  seal: { id: "photo-1573046171946-cd2fc7594af9", by: "Natasya Chen", page: "86rFYHziFi4", tint: "#e08a90" },
  money: { id: "photo-1534951009808-766178b47a4f", by: "Ibrahim Rifath", page: "OApHds2yEGQ", tint: "#e9e6e3" },
  nft: { id: "photo-1767243304026-219d0acb7c6b", by: "You Le", page: "R1E0uHaAMW8", tint: "#4a1826" },
  agents: { id: "photo-1485827404703-89b55fcc595e", by: "Alex Knight", page: "2EJCSULRwC8", tint: "#8a6a52" },
  move: { id: "photo-1555066931-4365d14bab8c", by: "Arnold Francisca", page: "f77Bh3inUpE", tint: "#10233c" },
};

/** The photo for a course. It fills whatever holds it. The course page also names the photographer. */
export function CourseArt({ id, credit }: { id: string; credit?: boolean }) {
  const p = PHOTO[id] ?? PHOTO.zero;
  return (
    <span className="art1" style={{ background: p.tint }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`https://images.unsplash.com/${p.id}?auto=format&fit=crop&w=900&h=440&q=72`} alt="" />
      {credit && <small>Photo: <a href={`https://unsplash.com/photos/${p.page}?utm_source=kivora&utm_medium=referral`} target="_blank" rel="noreferrer">{p.by} on Unsplash</a></small>}
    </span>
  );
}
