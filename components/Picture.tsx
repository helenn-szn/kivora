import type { PictureName } from "@/lib/course.ts";

// Small drawings for lessons. All share a 240 by 130 frame.
const INK = "#12131a", SEA = "#2457ff", SUN = "#ffd33d", RED = "#e0503f", PALE = "#bfd0ff";

const box = (x: number, y: number, w: number, h: number, fill: string, r = 8) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const dot = (x: number, y: number, r: number, fill: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const line = (d: string, color = INK, w = 4) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const words = (x: number, y: number, t: string, fill = INK, size = 15) =>
  `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="700" text-anchor="middle" font-family="inherit">${t}</text>`;
const page = (x: number, y: number) => box(x, y, 46, 58, "#fff", 6) + [16, 28, 40].map((d) => line(`M${x + 10} ${y + d}h26`, SEA, 4)).join("");
const padlock = (x: number, y: number, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${line("M-14 0v-14a14 14 0 0 1 28 0V0", INK, 7)}${box(-24, -2, 48, 38, SUN, 8)}${dot(0, 14, 5, INK)}${line("M0 14v9", INK, 5)}</g>`;
const key = (x: number, y: number, fill: string) =>
  `<g transform="translate(${x} ${y})"><circle r="11" fill="none" stroke="${fill}" stroke-width="7"/>${line("M12 0h32M34 0v10M44 0v12", fill, 7)}</g>`;
const coin = (x: number, y: number, r: number, t: string) => dot(x, y, r, "#c98a00") + dot(x, y - 4, r, SUN) + words(x, y + 1, t, INK, r > 24 ? 15 : 11);
const photo = (x: number, y: number) => box(x, y, 66, 50, "#fff") + `<path d="M${x + 6} ${y + 42}l16-20 12 13 8-8 18 15Z" fill="${SEA}"/>` + dot(x + 48, y + 14, 6, SUN);

const ART: Record<Exclude<PictureName, City>, string> = {
  record: line("M66 65h108M120 40v50", PALE, 5) + page(24, 36) + page(97, 10) + page(170, 36) + page(97, 74).replace(/height="58"/, 'height="50"'),
  network: line("M120 65L52 32M120 65l68-33M120 65L52 100M120 65l68 35", SEA, 5) + dot(120, 65, 27, SEA) + words(120, 70, "Sui", "#fff", 17) + [[52, 32], [188, 32], [52, 100], [188, 100]].map(([x, y]) => dot(x, y, 18, "#fff") + line(`M${x - 7} ${y}l5 6 9-11`, "#157a3e", 5)).join(""),
  object: box(62, 40, 84, 74, SUN, 10) + box(96, 40, 16, 74, "#c98a00", 0) + line("M146 60l26-18", INK, 3) + box(158, 18, 66, 38, "#fff", 8) + words(191, 42, "Yours", INK, 16),
  wallet: box(24, 38, 92, 64, SEA, 12) + box(84, 58, 40, 26, "#fff", 8) + dot(100, 71, 5, SEA) + box(142, 24, 80, 34, "#fff", 17) + words(182, 46, "0x7c…", INK, 15) + key(158, 88, RED) + words(196, 122, "secret", RED, 13),
  google: box(20, 34, 74, 62, "#fff", 12) + dot(57, 56, 11, PALE) + `<path d="M36 88a21 18 0 0 1 42 0Z" fill="${PALE}"/>` + line("M106 65h26m-9-9l9 9-9 9", INK, 5) + box(146, 34, 78, 62, SEA, 12) + box(192, 53, 32, 24, "#fff", 8) + dot(204, 65, 4, SEA),
  coins: coin(68, 68, 38, "1 SUI") + words(124, 73, "=", INK, 24) + [[154, 50], [184, 42], [212, 58], [166, 82], [198, 90]].map(([x, y]) => coin(x, y, 13, "")).join("") + words(184, 122, "1 billion MIST", INK, 14),
  practice: box(18, 24, 92, 66, PALE, 12) + coin(64, 58, 20, "0") + words(64, 112, "Testnet") + box(130, 24, 92, 66, SEA, 12) + coin(176, 58, 20, "$") + words(176, 112, "Mainnet"),
  blob: photo(18, 40) + line("M96 65h26m-9-9l9 9-9 9", INK, 5) + `<path d="M176 24c30-6 52 14 48 42s-26 46-54 40-38-26-32-48 14-29 38-34Z" fill="${SEA}"/>` + words(180, 72, "blob", "#fff", 19),
  pieces: [0, 1, 2, 3, 4, 5].map((i) => box(24 + i * 34, 16 + (i % 2) * 8, 26, 26, i % 3 === 1 ? SUN : PALE, 6) + (i % 3 === 1 ? "" : line(`M${31 + i * 34} ${23 + (i % 2) * 8}l12 12m0-12l-12 12`, RED, 4))).join("") + line("M71 56l30 20M173 50l-30 26", INK, 4) + photo(87, 74).replace(/height="50"/, 'height="50"'),
  calendar: box(34, 24, 84, 84, "#fff", 10) + box(34, 24, 84, 24, RED, 10) + [0, 1, 2, 3, 4, 5].map((i) => box(45 + (i % 3) * 23, 58 + Math.floor(i / 3) * 22, 16, 15, i < 4 ? SEA : PALE, 4)).join("") + words(136, 72, "+", INK, 24) + coin(182, 66, 30, "WAL"),
  window: box(60, 14, 120, 80, "#fff", 8) + photo(87, 28).replace('fill="#fff"', `fill="${PALE}"`) + [36, 120, 204].map((x) => `<ellipse cx="${x}" cy="112" rx="17" ry="11" fill="#fff"/>` + dot(x, 112, 6, INK)).join(""),
  lock: photo(18, 40) + line("M96 65h20m-8-8l8 8-8 8", INK, 5) + box(130, 32, 92, 72, SEA, 10) + ["#?x", "@7&amp;"].map((t, i) => words(154 + i * 45, 56 + i * 38, t, "#fff", 15)).join("") + padlock(176, 60, 0.8),
  keys: [40, 120, 200].map((x, i) => box(x - 27, 14, 54, 44, i < 2 ? SEA : PALE, 9) + line(`M${x - 14} 28h28M${x - 14} 41h16`, "#fff", 4)).join("") + line("M48 64l44 28M120 64v22", INK, 4) + padlock(120, 100, 0.72) + words(196, 82, "2 of 3", INK, 17),
  rules: box(20, 16, 100, 98, "#fff", 10) + ["Friends", "On time", "Strangers"].map((t, i) => (i < 2 ? line(`M31 ${40 + i * 28}l4 5 8-10`, "#157a3e", 4) : line(`M32 ${35 + i * 28}l9 9m0-9l-9 9`, RED, 4)) + `<text x="51" y="${45 + i * 28}" font-size="13" font-weight="600" fill="${INK}" font-family="inherit">${t}</text>`).join("") + line("M130 65h20m-8-8l8 8-8 8", INK, 5) + padlock(192, 62, 1.15),
  agree: [[60, 34], [120, 20], [180, 34], [60, 96], [180, 96]].map(([x, y], i) => line(`M120 66L${x} ${y}`, i < 4 ? "#157a3e" : RED, 4) + dot(x, y, 17, "#fff") + (i < 4 ? line(`M${x - 7} ${y}l5 6 9-11`, "#157a3e", 4) : line(`M${x - 6} ${y - 6}l12 12m0-12l-12 12`, RED, 4))).join("") + box(94, 50, 52, 34, SUN) + words(120, 72, "4 of 5", INK, 14),
  steps: ["Split", "Buy", "Send"].map((t, i) => box(14 + i * 74, 42, 62, 42, [PALE, SUN, "#fff"][i], 10) + words(45 + i * 74, 68, t) + (i ? line(`M${3 + i * 74} 63h8`, INK, 4) : "")).join("") + line("M10 30V22h220v8M10 96v8h220v-8", SEA, 4) + words(120, 124, "all or nothing", INK, 13),
  stake: coin(52, 62, 26, "SUI") + line("M88 62h26m-9-9l9 9-9 9", INK, 5) + box(128, 22, 92, 78, SEA, 10) + [40, 60, 80].map((y) => box(140, y - 7, 50, 12, "#fff", 4) + dot(206, y - 1, 5, SUN)).join("") + words(174, 120, "Validator", INK, 14),
  market: [70, 48, 28].map((w, i) => box(112 - w, 26 + i * 28, w, 20, "#8fd3a8", 4) + box(128, 26 + i * 28, 28 + i * 21, 20, "#f0a79d", 4)).join("") + line("M120 18v90", INK, 3) + words(76, 122, "Buyers", INK, 13) + words(166, 122, "Sellers", INK, 13),
  stack: [["Seal locks", RED, "#fff"], ["Walrus stores", SUN, INK], ["Sui decides", SEA, "#fff"]].map(([t, f, c], i) => box(48 - i * 14, 10 + i * 38, 144 + i * 28, 33, f, 9) + words(120, 32 + i * 38, t, c, 16)).join(""),
  move: box(24, 14, 192, 102, INK, 12) + [RED, SUN, "#5fc98a"].map((c, i) => dot(40 + i * 15, 29, 4.5, c)).join("") + [["#8fb0ff", 38, 50], ["#fff", 96, 74], ["#ffd33d", 52, 40], ["#fff", 100, 56], ["#8fb0ff", 52, 84], ["#fff", 38, 14]].map(([c, x, w], i) => box(Number(x), 46 + Math.floor([0, 0, 1, 1, 2, 3][i]) * 17, Number(w), 9, String(c), 4)).join(""),
};

/** The Basecamp cities, in real photos from Unsplash. Their rules: load it from them, and name the photographer. */
type City = "paris" | "dubai" | "singapore";
const PHOTO: Record<City, { id: string; by: string; page: string; alt: string }> = {
  paris: { id: "photo-1502602898657-3e91760cbb34", by: "Chris Karidis", page: "eiffel-tower-paris-france-nnzkZNYWHaU", alt: "The Eiffel Tower and the Seine in Paris" },
  dubai: { id: "photo-1512453979798-5ea266f8880c", by: "David Rodrigo", page: "burj-khalifa-and-highway-in-dubai-Fr6zexbmjmc", alt: "The Burj Khalifa and downtown Dubai" },
  singapore: { id: "photo-1496939376851-89342e90adcd", by: "Mike Enerio", page: "san-marina-bay-singapore-7ryPpZK1qV8", alt: "Marina Bay in Singapore at night" },
};
const isCity = (n: PictureName): n is City => n in PHOTO;
const from = (c: City, w: number) => `https://images.unsplash.com/${PHOTO[c].id}?auto=format&fit=crop&w=${w}&q=75`;

// Where the landmark is in each photo, so a tall crop keeps it in view.
const FOCUS: Record<City, number> = { paris: 0.64, dubai: 0.47, singapore: 0.66 };
/** A tall photo of a Basecamp city, for the posters. */
export const Poster = ({ name }: { name: PictureName }) =>
  // eslint-disable-next-line @next/next/no-img-element
  isCity(name) ? <img src={`https://images.unsplash.com/${PHOTO[name].id}?auto=format&fit=crop&crop=focalpoint&fp-x=${FOCUS[name]}&fp-y=.5&w=760&h=920&q=75`} alt="" loading="lazy" /> : null;
export const PhotoCredits = () => (
  <p className="mute small">Photos by {Object.values(PHOTO).map((x, i) => <span key={x.id}>{i ? ", " : ""}<a href={`https://unsplash.com/photos/${x.page}?utm_source=kivora&utm_medium=referral`} target="_blank" rel="noreferrer">{x.by}</a></span>)} on Unsplash</p>
);

/** One picture on its own, for cards. It fills whatever holds it. */
export const Scene = ({ name }: { name: PictureName }) =>
  isCity(name) ? (
    // eslint-disable-next-line @next/next/no-img-element
    <span className={`scene ph-${name}`}><img src={from(name, 640)} alt="" loading="lazy" /></span>
  ) : (
    <span className="scene" aria-hidden="true" dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 240 130" preserveAspectRatio="xMidYMid slice">${ART[name]}</svg>` }} />
  );
export const Picture = ({ name }: { name: PictureName }) =>
  isCity(name) ? (
    <figure className={`pic photo ph-${name}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={from(name, 1200)} alt={PHOTO[name].alt} />
      <figcaption>Photo: <a href={`https://unsplash.com/photos/${PHOTO[name].page}?utm_source=kivora&utm_medium=referral`} target="_blank" rel="noreferrer">{PHOTO[name].by} on Unsplash</a></figcaption>
    </figure>
  ) : (
    <div className="pic" aria-hidden="true" dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 240 130">${ART[name]}</svg>` }} />
  );
