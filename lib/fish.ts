// Draws the people players pick for themselves, and Kivora's logo, as SVG text.
// Saved accounts, battle links and the database all call a face a "fish", because the first ones were. The four numbers still fit.
export type Fish = { c: number; w: number; e: number; x: number };
export type Mood = "flat" | "smug" | "shout" | /** Looking away, for passwords. */ "shut";

const INK = "#0b0e1a";
const line = (w = 6) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
/** The same thing on both sides of the face. */
const both = (s: string) => `${s}<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`;
/** Shoulders, neck, ears and face. Everyone has these. */
const bust = (skin: string, shade: string, top: string) =>
  `<path d="M22 206c2-32 26-44 58-46h40c32 2 56 14 58 46Z" fill="${top}" ${line()}/><path d="M82 138v24q18 18 36 0v-24Z" fill="${shade}" ${line()}/>` +
  both(`<path d="M58 92c-14-6-20 4-17 14 3 11 12 14 20 10Z" fill="${skin}" ${line()}/>`) +
  `<path d="M100 42c32 0 47 22 47 54 0 34-20 58-47 58s-47-24-47-58c0-32 15-54 47-54Z" fill="${skin}" ${line()}/><path d="M97 104q-7 13 5 14" fill="none" stroke="${shade}" stroke-width="6" stroke-linecap="round"/>`;
type Person = { name: string; /** Drawn behind the head. */ back?: string; skin: string; shade: string; top: string; hair: string; /** Drawn over the face: hair, a beard, freckles. */ front: string };

const PEOPLE: Person[] = [
  { name: "Afro and hoops", skin: "#8a5230", shade: "#6b3c20", top: "#ffc62b", hair: "#241a1c",
    back: `<path d="M100 8c34-6 66 14 72 46 12 26 2 58-22 66H50c-24-8-34-40-22-66C34 22 66 2 100 8Z" fill="#241a1c" ${line()}/>`,
    front: `<path d="M53 92c-4-34 14-54 47-54s51 20 47 54c-8-18-16-26-24-28-14 6-34 6-46 0-10 4-18 12-24 28Z" fill="#241a1c"/>` + both(`<circle cx="46" cy="128" r="9" fill="none" stroke="#ffc62b" stroke-width="5"/>`) },
  { name: "Fade and beard", skin: "#6a3d24", shade: "#4e2a17", top: "#2f8f6b", hair: "#17131a",
    front: `<path d="M54 84c-2-30 14-48 46-48s48 18 46 48c-5-12-9-18-12-24-20-6-48-6-68 0-3 6-7 12-12 24Z" fill="#17131a" ${line()}/><path d="M54 104c5 12 12 18 20 19 8-7 44-7 52 0 8-1 15-7 20-19 0 32-18 52-46 52s-46-20-46-52Z" fill="#17131a" ${line()}/><path d="M82 131q18-7 36 0-3 13-18 13t-18-13Z" fill="#6a3d24"/>` },
  { name: "Long straight hair", skin: "#f2c79b", shade: "#d99f6c", top: "#e8507e", hair: "#1c1d2e",
    back: `<path d="M100 24c44 0 62 30 60 70l6 76H34l6-76c-2-40 16-70 60-70Z" fill="#1c1d2e" ${line()}/>`,
    front: `<path d="M52 98c-6-38 12-62 48-62s54 24 48 62c-4-14-8-22-12-28H64c-4 6-8 14-12 28Z" fill="#1c1d2e" ${line()}/><path d="M84 40v26M116 40v26" stroke="#3a3d5c" stroke-width="5" stroke-linecap="round"/>` },
  { name: "Headscarf", skin: "#d79a68", shade: "#b57846", top: "#5b46d8", hair: "#6f5bf0",
    back: `<path d="M100 20c46 0 66 32 62 76 2 34 14 52 14 74H24c0-22 12-40 14-74-4-44 16-76 62-76Z" fill="#6f5bf0" ${line()}/>`,
    front: `<path fill-rule="evenodd" d="M100 26c40 0 58 28 56 70-1 38-22 72-56 72s-55-34-56-72c-2-42 16-70 56-70Zm0 30c-26 0-37 17-37 42 0 28 14 46 37 46s37-18 37-46c0-25-11-42-37-42Z" fill="#6f5bf0" ${line()}/><path d="M58 146q38 34 90-8" fill="none" stroke="#5140c4" stroke-width="6" stroke-linecap="round"/>` },
  { name: "Red curls", skin: "#ffd9c0", shade: "#eeae8c", top: "#2f63ff", hair: "#d9532a",
    back: `<path d="M44 60c-20 10-22 34-10 46-12 14-4 36 14 36h104c18 0 26-22 14-36 12-12 10-36-10-46Z" fill="#d9532a" ${line()}/>`,
    front: `<path d="M50 92c-12-8-10-26 2-30-4-18 14-30 28-24 8-14 32-14 40 0 14-6 32 6 28 24 12 4 14 22 2 30-6-8-10-16-14-20-10 6-20 4-26-2-8 8-22 8-30 0-8 6-12 4-16 2-6 6-10 12-14 20Z" fill="#d9532a" ${line()}/>` + both(`<path d="M66 118h.1M74 124h.1M62 126h.1" stroke="#d98a63" stroke-width="5" stroke-linecap="round"/>`) },
  { name: "Braids and a bun", skin: "#a9683d", shade: "#834b28", top: "#ff6a3d", hair: "#2b1a14",
    back: `<circle cx="100" cy="26" r="22" fill="#2b1a14" ${line()}/>` + both(`<path d="M56 74c-20 24-20 60-12 96h18c-2-34-2-60 6-84Z" fill="#2b1a14" ${line()}/><path d="M42 112l18-4M40 132l20-4M40 152l21-3" stroke="#6b4634" stroke-width="5" stroke-linecap="round"/>`),
    front: `<path d="M53 90c-2-34 16-50 47-50s49 16 47 50c-8-14-22-24-47-26-25 2-39 12-47 26Z" fill="#2b1a14" ${line()}/><path d="M100 42v20M80 45l4 20M120 45l-4 20M64 56l8 16M136 56l-8 16" stroke="#6b4634" stroke-width="4" stroke-linecap="round"/>` },
  { name: "Silver quiff", skin: "#f0b78d", shade: "#cf8d5f", top: "#1f9fc4", hair: "#dfe4ef",
    front: `<path d="M54 90c-6-22-4-42 12-48 10-22 54-28 72-8 16 4 16 32 8 56-4-12-8-20-14-26-20 6-44 2-58-6-10 8-16 18-20 32Z" fill="#dfe4ef" ${line()}/><path d="M84 42q20-14 42-4" fill="none" stroke="#aab4ca" stroke-width="5" stroke-linecap="round"/><path d="M76 129q12-12 24-3 12-9 24 3-12 7-24 1-12 6-24-1Z" fill="#dfe4ef" ${line(4)}/>` },
];
// The colours behind a player's face.
export const SEA = ["#2f63ff", "#1a1e33", "#0f8a6d", "#d8402f", "#7a2bbf", "#d9dfef"];
// Things to wear. None, headphones, crown, cap, shades, bubblegum.
const WEAR = [
  "",
  `<path d="M46 100C40 50 62 26 100 26s60 24 54 74" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><path d="M46 100C40 50 62 26 100 26s60 24 54 74" fill="none" stroke="#ff4b3a" stroke-width="7"/>` + both(`<rect x="32" y="86" width="24" height="38" rx="11" fill="#ff4b3a" ${line()}/>`),
  `<path d="M64 50L56 14l24 14 20-22 20 22 24-14-8 36Z" fill="#ffc62b" ${line()}/><path d="M100 33h.1" stroke="#ff4b3a" stroke-width="9" stroke-linecap="round"/>`,
  `<path d="M49 68C46 34 66 18 100 18s54 16 51 50Z" fill="#ff4b3a" ${line()}/><path d="M112 56q56-4 66 14-34 8-68-2Z" fill="#c42a1c" ${line()}/><path d="M100 18v.1" ${line(9)}/>`,
  "SHADES",
  `<circle cx="100" cy="134" r="17" fill="#ff7ab8" ${line(5)}/><path d="M93 127q3-4 7-4" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
];

export function drawFish(v: Fish): string {
  const p = PEOPLE[v.c];
  const worn = WEAR[v.x];
  const brow = p.hair === "#dfe4ef" || p.name === "Headscarf" ? (p.name === "Headscarf" ? "#3a2418" : "#aab4ca") : p.hair;
  // Sure of themselves, sleepy, or wide awake.
  const eye = (x: number) => {
    const s = x < 100 ? 1 : -1;
    return `<ellipse cx="${x}" cy="98" rx="10.5" ry="11.5" fill="#fff" ${line(4)}/><circle cx="${x + s * 1.5}" cy="99" r="6.5" fill="${INK}"/><circle cx="${x + s * 1.5 + 2}" cy="96" r="2.2" fill="#fff"/>` +
      (v.e === 1 ? `<path d="M${x - 12} 98a12 12.500 0 0 1 24 0Z" fill="${p.shade}" ${line(4)}/>` : "") +
      `<path d="${v.e === 0 ? `M${x - 12 * s} 77L${x + 11 * s} 82` : v.e === 1 ? `M${x - 12} 80h24` : `M${x - 12} 78q12-10 24 0`}" fill="none" stroke="${brow}" stroke-width="7" stroke-linecap="round"/>`;
  };
  const eyes = worn === "SHADES" ? `<path d="M56 86h88v8q0 21-21 21-16 0-19-17h-8q-3 17-19 17-21 0-21-21Z" fill="${INK}" ${line()}/><path d="M67 94l9 11M114 94l9 11" stroke="#fff" stroke-width="5" stroke-linecap="round"/>` : eye(79) + eye(121);
  const lips = p.name === "Fade and beard" ? 136 : 133;
  const mouth = v.e === 2 ? `<path d="M88 ${lips - 1}h24q-2 11-12 11t-12-11Z" fill="#fff" ${line(4)}/>` : v.e === 1 ? `<path d="M91 ${lips + 2}h18" ${line(5)}/>` : `<path d="M88 ${lips}q14 9 25-3" fill="none" ${line(5)}/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="${p.name}">${p.back ?? ""}${bust(p.skin, p.shade, p.top)}${p.front}${eyes}${mouth}${worn === "SHADES" ? "" : worn}</svg>`;
}
export const FACES = PEOPLE.map((p) => p.name);

/** Kivora's logo: a speech bubble with an attitude, for a teacher who talks back. */
export const drawLogo = () =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="Kivora"><path d="M64 14h72a50 50 0 0 1 50 50v42a50 50 0 0 1-50 50h-28l-44 34q-6 4-6-4v-30.400A50 50 0 0 1 14 106V64a50 50 0 0 1 50-50Z" fill="#ffd33d"/><circle cx="68" cy="82" r="21" fill="#fff"/><circle cx="132" cy="82" r="21" fill="#fff"/><circle cx="73" cy="85" r="10.500" fill="#12131a"/><circle cx="127" cy="85" r="10.500" fill="#12131a"/><path d="M42 50L92 74V44H42ZM158 50L108 74V44h50Z" fill="#ffd33d"/><path d="M45 55L89 74M155 55L111 74M80 126q24 12 42-9" fill="none" stroke="#12131a" stroke-width="10" stroke-linecap="round"/></svg>`;

/** The teacher's picture for a mood. He has two faces: calm, and shouting. */
export const faceOf = (mood?: Mood) => `/teacher/${mood === "shout" ? "loud" : "calm"}.webp`;

const pick = (n: number) => Math.floor(Math.random() * n);
// Hair or a shirt nearly the same colour as what's behind it would disappear.
const LOST = ["0,1", "1,1", "1,2", "2,1", "3,4", "5,1", "6,5"];

export function randomFish(): Fish {
  const c = pick(PEOPLE.length);
  let w = pick(SEA.length);
  if (LOST.includes(`${c},${w}`)) w = 0;
  return { c, w, e: pick(3), x: pick(WEAR.length) };
}

/** Makes a face from untrusted numbers, or null when they don't describe one. */
export function readFish(v: unknown): Fish | null {
  const f = v as Fish;
  const ok = (n: unknown, max: number) => Number.isInteger(n) && (n as number) >= 0 && (n as number) < max;
  if (!f || !ok(f.c, PEOPLE.length) || !ok(f.w, SEA.length) || !ok(f.e, 3) || !ok(f.x, WEAR.length)) return null;
  return { c: f.c, w: f.w, e: f.e, x: f.x };
}
