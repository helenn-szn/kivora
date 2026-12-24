// Draws the faces players pick for themselves, and Kivora's logo, as SVG text.
// Saved accounts, battle links and the database all call a face a "fish", because the first ones were. The four numbers still fit.
export type Fish = { c: number; w: number; e: number; x: number };
export type Mood = "flat" | "smug" | "shout" | /** Looking away, for passwords. */ "shut";

const INK = "#0b0e1a";
const line = (w = 6) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
/** The same thing on both sides of the face. */
const both = (s: string) => `${s}<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`;
const nose = (y: number, color = INK) => `<path d="M90 ${y}h20q-1 11-10 12-9-1-10-12Z" fill="${color}" ${line(5)}/>`;
const smile = (y: number) => `<path d="M100 ${y}v5q-3 9-14 8M100 ${y + 5}q3 9 14 8" fill="none" ${line(5)}/>`;

// Each animal is drawn on a 200 by 200 square, with the eyes left out. Fox, penguin, owl, bear, rabbit, cat, frog.
const HEADS = [
  both(`<path d="M42 92L38 24 92 54Z" fill="#ff8433" ${line()}/><path d="M52 66l-2-22 20 13Z" fill="#3a2430"/>`) +
    `<path d="M100 44c44 0 68 26 68 60 0 36-40 66-68 68-28-2-68-32-68-68 0-34 24-60 68-60Z" fill="#ff8433" ${line()}/><path d="M35 116q38-10 65 24 27-34 65-24c-8 32-42 54-65 56-23-2-57-24-65-56Z" fill="#fff6ea"/><path d="M100 44c44 0 68 26 68 60 0 36-40 66-68 68-28-2-68-32-68-68 0-34 24-60 68-60Z" fill="none" ${line()}/>` + nose(136) + smile(149),
  `<path d="M88 44q-4-18 10-26-1 9 6 11 4-7 13-7-6 9-3 22Z" fill="#33447a" ${line()}/><circle cx="100" cy="106" r="66" fill="#33447a" ${line()}/><path d="M100 76c18-22 56-14 54 22-1 38-28 62-54 62s-53-24-54-62c-2-36 36-44 54-22Z" fill="#fff"/><path d="M78 124q22-15 44 0-8 20-22 20t-22-20Z" fill="#ffb021" ${line(5)}/><path d="M80 125q20 7 40 0" fill="none" ${line(4)}/>`,
  both(`<path d="M44 78L38 26q30 4 46 24Z" fill="#8f6bf2" ${line()}/>`) +
    `<path d="M100 42c42 0 66 24 66 62 0 40-30 66-66 66s-66-26-66-66c0-38 24-62 66-62Z" fill="#8f6bf2" ${line()}/>` + both(`<circle cx="70" cy="96" r="31" fill="#e9e0ff" ${line(5)}/>`) + `<path d="M88 118h24l-12 22Z" fill="#ffb021" ${line(5)}/><path d="M74 150q7 7 13 0 7 7 13 0 7 7 13 0 7 7 13 0" fill="none" stroke="#6a45d6" stroke-width="5" stroke-linecap="round"/>`,
  both(`<circle cx="50" cy="56" r="22" fill="#b0713f" ${line()}/><circle cx="51" cy="57" r="9" fill="#7c4a26"/>`) +
    `<circle cx="100" cy="108" r="64" fill="#b0713f" ${line()}/><ellipse cx="100" cy="138" rx="32" ry="24" fill="#f6dcc0" ${line(5)}/>` + nose(124) + smile(138),
  both(`<path d="M62 70C44 40 44 8 62 8s28 26 24 52Z" fill="#ffa9c9" ${line()}/><path d="M66 54c-9-18-10-34-4-35s13 16 13 32Z" fill="#fff"/>`) +
    `<circle cx="100" cy="112" r="60" fill="#ffa9c9" ${line()}/><path d="M91 146h9v14h-7q-2 0-2-2ZM100 146h9v12q0 2-2 2h-7Z" fill="#fff" ${line(4)}/>` + both(`<ellipse cx="84" cy="138" rx="17" ry="13" fill="#fff" ${line(5)}/>`) + nose(122, "#e2487f"),
  both(`<path d="M42 96L40 34 88 54Z" fill="#8d9ab8" ${line()}/><path d="M52 68l-1-16 16 8Z" fill="#ffb3c6"/>`) +
    `<path d="M100 46c42 0 66 22 66 60s-28 62-66 62-66-24-66-62 24-60 66-60Z" fill="#8d9ab8" ${line()}/><path d="M100 50v18M84 53l3 13M116 53l-3 13" fill="none" stroke="#5d6a8b" stroke-width="6" stroke-linecap="round"/><path d="M100 122c14-6 34 2 34 18s-16 24-34 24-34-8-34-24 20-24 34-18Z" fill="#fff"/>` + nose(126, "#ff7f9f") + smile(139) + both(`<path d="M60 134l-32-6M60 145l-30 7" fill="none" ${line(4)}/>`),
  both(`<circle cx="66" cy="82" r="31" fill="#4fc46b" ${line()}/>`) +
    `<path d="M100 78c46 0 74 16 74 46s-32 46-74 46-74-16-74-46 28-46 74-46Z" fill="#4fc46b" ${line()}/><path d="M66 82a30 30 0 0 1 30 8h8a30 30 0 0 1 30-8l20 20H46Z" fill="#4fc46b"/><path d="M52 132q48 26 96 0" fill="none" ${line()}/><path d="M94 116h.1M106 116h.1" ${line(6)}/>` + both(`<circle cx="48" cy="124" r="8" fill="#ff9d8a"/>`),
];
// The colours behind a player's face.
export const SEA = ["#2f63ff", "#1a1e33", "#0f8a6d", "#d8402f", "#7a2bbf", "#d9dfef"];
// Things to wear. None, headphones, crown, cap, shades, bubblegum.
const WEAR = [
  "",
  `<path d="M36 98a64 64 0 0 1 128 0" fill="none" stroke="${INK}" stroke-width="17"/><path d="M36 98a64 64 0 0 1 128 0" fill="none" stroke="#ff4b3a" stroke-width="7"/>` + both(`<rect x="22" y="86" width="25" height="42" rx="11" fill="#ff4b3a" ${line()}/>`),
  `<path d="M66 54L58 20l22 13 20-23 20 23 22-13-8 34Z" fill="#ffc62b" ${line()}/><path d="M100 36h.1" stroke="#ff4b3a" stroke-width="9" stroke-linecap="round"/>`,
  `<path d="M46 62C46 26 70 14 100 14s54 12 54 48Z" fill="#ff4b3a" ${line()}/><path d="M138 50q38 0 46 16-26 6-46-4Z" fill="#c42a1c" ${line()}/><path d="M100 14v.1" ${line(9)}/>`,
  "SHADES",
  `<circle cx="100" cy="140" r="19" fill="#ff7ab8" ${line(5)}/><path d="M92 132q3-4 8-4" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
];

export function drawFish(v: Fish): string {
  const worn = WEAR[v.x];
  const eye = (x: number) =>
    `<circle cx="${x}" cy="94" r="17" fill="#fff" ${line(5)}/><circle cx="${x < 100 ? x + 3 : x - 3}" cy="96" r="9" fill="${INK}"/><circle cx="${x < 100 ? x + 6 : x}" cy="92" r="3" fill="#fff"/>` +
    (v.e === 1 ? `<path d="M${x - 17} 94a17 17 0 0 1 34 0Z" fill="${INK}"/>` : v.e === 0 ? `<path d="M${x - 19} ${x < 100 ? 70 : 78}L${x + 19} ${x < 100 ? 78 : 70}" ${line(8)}/>` : "");
  const eyes = worn === "SHADES" ? `<path d="M48 80h104v10q0 22-24 22-19 0-23-19h-10q-4 19-23 19-24 0-24-22Z" fill="${INK}" ${line()}/><path d="M60 88l11 13M118 88l11 13" stroke="#fff" stroke-width="5" stroke-linecap="round"/>` : eye(70) + eye(130);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="${FACES[v.c]}">${HEADS[v.c]}${eyes}${worn === "SHADES" ? "" : worn}</svg>`;
}
export const FACES = ["Fox", "Penguin", "Owl", "Bear", "Rabbit", "Cat", "Frog"];

/** Kivora's logo: a speech bubble with an attitude, for a teacher who talks back. */
export const drawLogo = () =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="Kivora"><path d="M64 14h72a50 50 0 0 1 50 50v42a50 50 0 0 1-50 50h-28l-44 34q-6 4-6-4v-30.400A50 50 0 0 1 14 106V64a50 50 0 0 1 50-50Z" fill="#ffd33d"/><circle cx="68" cy="82" r="21" fill="#fff"/><circle cx="132" cy="82" r="21" fill="#fff"/><circle cx="73" cy="85" r="10.500" fill="#12131a"/><circle cx="127" cy="85" r="10.500" fill="#12131a"/><path d="M42 50L92 74V44H42ZM158 50L108 74V44h50Z" fill="#ffd33d"/><path d="M45 55L89 74M155 55L111 74M80 126q24 12 42-9" fill="none" stroke="#12131a" stroke-width="10" stroke-linecap="round"/></svg>`;

/** The teacher's picture for a mood. He has two faces: calm, and shouting. */
export const faceOf = (mood?: Mood) => `/teacher/${mood === "shout" ? "loud" : "calm"}.webp`;

const pick = (n: number) => Math.floor(Math.random() * n);
// An animal nearly the same colour as what's behind it would disappear.
const LOST = ["1,1", "2,4", "6,2", "5,5"];

export function randomFish(): Fish {
  const c = pick(HEADS.length);
  let w = pick(SEA.length);
  if (LOST.includes(`${c},${w}`)) w = 0;
  return { c, w, e: pick(3), x: pick(WEAR.length) };
}

/** Makes a face from untrusted numbers, or null when they don't describe one. */
export function readFish(v: unknown): Fish | null {
  const f = v as Fish;
  const ok = (n: unknown, max: number) => Number.isInteger(n) && (n as number) >= 0 && (n as number) < max;
  if (!f || !ok(f.c, HEADS.length) || !ok(f.w, SEA.length) || !ok(f.e, 3) || !ok(f.x, WEAR.length)) return null;
  return { c: f.c, w: f.w, e: f.e, x: f.x };
}
