// Small flat drawings for the lesson visuals, in the same style as Kivo. Each is drawn on a 48 by 48 square.
const I = "#12206b", B = "#2f62ff", L = "#a9c0ff", Y = "#ffc02e", O = "#f08a00", W = "#fff", G = "#2fb56d", R = "#f0533f", S = "#ffd9b8";
const r = (x: number, y: number, w: number, h: number, f: string, q = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}"/>`;
const c = (x: number, y: number, q: number, f: string) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"/>`;
const p = (d: string, f: string) => `<path d="${d}" fill="${f}"/>`;
const s = (d: string, f: string, w = 3) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const coin = (x: number, y: number, q = 11) => c(x, y, q, O) + c(x, y, q * 0.78, Y) + p(`M${x} ${y - q * 0.45}l${q * 0.32} ${q * 0.5}a${q * 0.34} ${q * 0.34} 0 1 1 ${-q * 0.64} 0z`, W);
const head = (x: number, y: number, k = 1, hair = I, top = B) => p(`M${x - 11 * k} ${y + 21 * k}a${11 * k} ${11 * k} 0 0 1 ${22 * k} 0z`, top) + c(x, y, 7 * k, S) + p(`M${x - 7.4 * k} ${y}a${7.4 * k} ${7.6 * k} 0 0 1 ${14.8 * k} 0q${-4 * k} ${-3.6 * k} ${-7.4 * k} ${-3.4 * k}t${-7.4 * k} ${3.4 * k}z`, hair);
const page = r(11, 5, 26, 38, W, 4) + `<rect x="11" y="5" width="26" height="38" rx="4" fill="none" stroke="${I}" stroke-width="2.6"/>`;
const lock = (f: string, open = false) => s(open ? "M16 22V15a8 8 0 0 1 15-4" : "M16 22V15a8 8 0 0 1 16 0V22", I, 4) + r(10, 21, 28, 22, f, 6) + c(24, 30, 3.2, I) + r(22.6, 30, 2.8, 7, I, 1.4);

export const PICS = {
  coin: coin(24, 24, 17),
  coins: [38, 32, 26].map((y) => `<ellipse cx="17" cy="${y}" rx="12" ry="5.500" fill="${O}"/><ellipse cx="17" cy="${y - 2.5}" rx="12" ry="5.500" fill="${Y}"/>`).join("") + [38, 32, 26, 20, 14].map((y) => `<ellipse cx="34" cy="${y}" rx="11" ry="5" fill="${O}"/><ellipse cx="34" cy="${y - 2.5}" rx="11" ry="5" fill="${Y}"/>`).join(""),
  nocoins: `<ellipse cx="24" cy="36" rx="16" ry="6" fill="${L}"/>` + s("M14 14l20 14M34 14L14 28", R, 4),
  key: c(15, 24, 10, Y) + c(15, 24, 4, W) + r(23, 21.5, 21, 5, Y, 2) + r(35, 25, 4, 7, Y, 1) + r(40, 25, 4, 5, Y, 1),
  halfkeys: c(12, 17, 7, Y) + c(12, 17, 2.8, W) + r(18, 15.200, 11, 3.600, Y, 1.500) + c(36, 32, 7, B) + c(36, 32, 2.8, W) + r(19, 30.200, 11, 3.600, B, 1.500),
  wallet: r(5, 12, 38, 27, B, 7) + p("M9 12l22-6a4 4 0 0 1 5 4v2z", L) + r(29, 21, 15, 10, W, 5) + c(34.5, 26, 2.4, I),
  lock: lock(Y), unlock: lock(L, true), badlock: lock("#ff8c7a", true),
  file: page + s("M17 14h14M17 21h14M17 28h9", B, 2.8),
  film: r(5, 9, 38, 30, I, 6) + p("M20 17l12 7-12 7z", Y),
  photo: r(5, 8, 38, 32, W, 6) + `<rect x="5" y="8" width="38" height="32" rx="6" fill="none" stroke="${I}" stroke-width="2.6"/>` + c(16, 18, 4, Y) + p("M8 37l11-13 7 7 6-7 9 13z", B),
  nophoto: `<rect x="5" y="8" width="38" height="32" rx="6" fill="#eef1fa" stroke="${I}" stroke-width="2.6" stroke-dasharray="5 4"/>` + s("M18 18l12 12M30 18L18 30", R, 3.6),
  servers: [6, 19, 32].map((y) => r(8, y, 32, 11, B, 3.5) + c(14.5, y + 5.5, 2, Y) + r(21, y + 4, 14, 3, L, 1.5)).join(""),
  person: head(24, 18, 1.15), people: head(12, 17, .8, O, L) + head(36, 17, .8, I, Y) + head(24, 21, .98),
  thief: head(24, 18, 1.15, I, "#3b4157") + r(15.5, 15.5, 17, 5.500, I, 2.7) + c(20.5, 18.2, 1.4, W) + c(27.5, 18.2, 1.4, W),
  shop: r(9, 20, 30, 22, W, 2) + r(9, 20, 30, 22, "#dfe7ff", 2) + r(26, 27, 9, 15, B, 2) + r(13, 27, 9, 8, W, 1.5) + p("M8 8h32l4 11H4z", R) + p("M16 8h8v11h-10zM32 8h8l4 11H34z", W),
  clock: c(24, 24, 18, I) + c(24, 24, 14, W) + s("M24 15v9l6 4", B, 3.2),
  calendar: r(7, 9, 34, 32, W, 6) + p("M7 18v-3a6 6 0 0 1 6-6h22a6 6 0 0 1 6 6v3z", R) + `<rect x="7" y="9" width="34" height="32" rx="6" fill="none" stroke="${I}" stroke-width="2.6"/>` + [15, 24, 33].map((x) => c(x, 25, 2.2, B) + c(x, 33, 2.2, x === 33 ? L : B)).join(""),
  vote: r(6, 22, 36, 20, B, 5) + r(14, 25, 20, 3.4, I, 1.700) + r(15, 5, 18, 20, W, 3) + s("M19.500 14l3.200 3.400 6-7", G, 3.2),
  chain: r(3, 17, 14, 14, B, 4) + r(17, 17, 14, 14, L, 4) + r(31, 17, 14, 14, Y, 4),
  phone: r(13, 3, 22, 42, I, 6) + r(16, 8, 16, 30, W, 2.5) + r(19, 28, 10, 5, B, 2.5),
  shield: p("M24 4l17 6v12c0 11-7 18-17 22C14 40 7 33 7 22V10z", B) + s("M16 24l6 6 11-13", W, 4),
  code: r(4, 8, 40, 32, I, 6) + s("M17 18l-6 6 6 6M31 18l6 6-6 6", Y, 3.4) + s("M26 16l-4 16", L, 3),
  badcode: r(4, 8, 40, 32, I, 6) + s("M15 18l-5 6 5 6M33 18l5 6-5 6", L, 3) + c(24, 25, 5.500, R) + s("M24 19v-3M18 21l-2-2M30 21l2-2M18 28l-3 1M30 28l3 1", R, 2.2),
  ticket: p("M5 14h38v7a4 4 0 0 0 0 8v7H5v-7a4 4 0 0 0 0-8z", Y) + s("M31 17v3M31 24v3M31 31v3", O, 2.6) + r(11, 20, 14, 3.4, I, 1.7) + r(11, 27, 9, 3.4, I, 1.7),
  noticket: p("M5 14h38v7a4 4 0 0 0 0 8v7H5v-7a4 4 0 0 0 0-8z", "#d5dbec") + s("M16 17l16 16M32 17L16 33", R, 4),
  proof: page + s("M17 13h14M17 19h10", L, 2.8) + c(29, 32, 8, G) + s("M25.400 32l2.600 2.800 4.800-5.400", W, 2.600),
  bank: p("M24 5l20 11v4H4v-4z", I) + [9, 20, 31].map((x) => r(x, 22, 7, 14, B, 1.500)).join("") + r(5, 37, 38, 5, I, 2),
  mail: r(4, 10, 40, 28, W, 5) + `<rect x="4" y="10" width="40" height="28" rx="5" fill="none" stroke="${I}" stroke-width="2.6"/>` + s("M6 14l18 13 18-13", B, 3),
  eye: p("M3 24q21-28 42 0q-21 28-42 0z", W) + s("M3 24q21-28 42 0q-21 28-42 0z", I, 2.8) + c(24, 24, 8, B) + c(24, 24, 3.6, I),
  noeye: s("M5 21q19 18 38 0", I, 3.4) + s("M11 28l-3 5M20 32l-1 6M29 32l1 6M37 28l3 5", I, 3),
  robot: r(22.500, 3, 3, 7, I, 1.500) + c(24, 5, 3.2, Y) + r(7, 11, 34, 25, W, 8) + `<rect x="7" y="11" width="34" height="25" rx="8" fill="none" stroke="${I}" stroke-width="2.600"/>` + r(12, 16.500, 24, 13, I, 5) + c(19, 23, 2.6, G) + c(29, 23, 2.6, G) + r(16, 38, 16, 6, B, 3),
  trophy: p("M14 6h20v12a10 10 0 0 1-20 0z", Y) + s("M14 10H7a7 7 0 0 0 8 9M34 10h7a7 7 0 0 1-8 9", O, 3.2) + r(21.500, 27, 5, 8, O) + r(14, 35, 20, 6, I, 2),
  sword: p("M35 5l8 0 0 8-20 20-8-8z", L) + p("M43 5v8L23 33l-4-4z", B) + s("M12 24l12 12", Y, 5) + s("M16 32l-9 9", O, 5),
  box: p("M24 4l18 9v21L24 44 6 34V13z", B) + p("M24 4l18 9-18 9L6 13z", L) + p("M24 22l18-9v21L24 44z", I),
  boxes: [[5, 5, B], [26, 5, Y], [5, 26, Y], [26, 26, B]].map(([x, y, f]) => r(+x, +y, 17, 17, String(f), 4.500)).join(""),
  list: page + [13, 21, 29].map((y) => c(18, y + .5, 2.4, G) + r(23, y - 1, 10, 3, B, 1.500)).join(""),
  pen: p("M31 5l12 12-24 24-14 3 3-14z", Y) + p("M31 5l12 12-5 5L26 10z", R) + p("M8 30l10 10-13 4z", S) + p("M6.400 38.500l3.200 3.200L5 44z", I),
  trash: r(8, 10, 32, 5, I, 2.500) + r(18, 5, 12, 6, I, 2.500) + p("M11 18h26l-2.500 25h-21z", L) + s("M19 23v14M24 23v14M29 23v14", B, 2.8),
  globe: c(24, 24, 19, B) + s("M5 24h38M24 5q-14 19 0 38q14-19 0-38M9 13q15 8 30 0M9 35q15-8 30 0", W, 2.2),
  book: p("M24 11Q14 5 4 9v29q10-4 20 2z", W) + p("M24 11q10-6 20-2v29q-10-4-20 2z", "#e3eaff") + s("M24 11Q14 5 4 9v29q10-4 20 2q10-6 20-2V9q-10-4-20 2zv29", I, 2.6),
  chat: p("M10 6h28a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6H22L11 43v-9h-1a6 6 0 0 1-6-6V12a6 6 0 0 1 6-6z", B) + [15, 24, 33].map((x) => c(x, 20, 2.6, W)).join(""),
  up: s("M5 40h38", I, 3) + s("M7 32l11-10 8 7 14-18", G, 4.600) + p("M43 6l-1 11-9-7z", G),
  down: s("M5 40h38", I, 3) + s("M7 10l11 10 8-6 13 16", R, 4.600) + p("M42 36l-11-2 8-8z", R),
  bolt: p("M28 3L8 27h13l-3 18 22-26H26z", Y),
  gift: r(6, 19, 36, 24, R, 4) + r(4, 13, 40, 9, "#ff8c7a", 3) + r(20.500, 13, 7, 30, Y) + s("M24 13q-13-1-9-8t9 8q5-15 9-8t-9 8", O, 3.2),
  search: c(20, 20, 14, I) + c(20, 20, 9.500, "#dfe7ff") + s("M31 31l11 11", I, 6),
  crown: p("M6 14l9 9 9-15 9 15 9-9-3 24H9z", Y) + r(9, 37, 30, 5, O, 2) + [6, 24, 42].map((x, i) => c(x, i === 1 ? 7 : 13, 3, O)).join(""),
  frozen: s("M24 4v40M7 14l34 20M41 14L7 34", B, 3.6) + s("M19 7l5 5 5-5M19 41l5-5 5 5M7 21l7-3-1-7M41 27l-7 3 1 7M7 27l7 3-1 7M41 21l-7-3 1-7", L, 2.8),
  swap: s("M7 17h31M30 8l9 9-9 9", B, 4.600) + s("M41 33H10M18 24l-9 9 9 9", Y, 4.600),
  mic: r(17, 4, 14, 25, B, 7) + s("M10 22a14 14 0 0 0 28 0M24 36v7M16 43h16", I, 3.6),
  yes: c(24, 24, 19, G) + s("M15 25l6.500 7L34 17", W, 5), no: c(24, 24, 19, R) + s("M17 17l14 14M31 17L17 31", W, 5),
  ask: c(24, 24, 19, Y) + s("M18 19q0-7 6.500-7t6.500 6q0 4-6.500 7v3", I, 4) + c(24.500, 35, 2.8, I),
  gone: `<circle cx="24" cy="24" r="17" fill="#eef1fa" stroke="${I}" stroke-width="2.6" stroke-dasharray="5 5"/>`,
  queue: [9, 24, 39].map((x, i) => head(x, 20, .62, I, [Y, B, L][i])).join("") + s("M4 40h40", I, 3),
  together: s("M6 13h30M29 6l8 7-8 7", G, 4.200) + s("M6 35h30M29 28l8 7-8 7", G, 4.200),
  console: r(3, 13, 42, 22, I, 8) + r(12, 17, 24, 14, L, 2) + c(8, 24, 2.6, Y) + c(40.500, 21, 2, R) + c(40.500, 27, 2, G),
  temp: r(19, 4, 10, 30, W, 5) + `<rect x="19" y="4" width="10" height="30" rx="5" fill="none" stroke="${I}" stroke-width="2.6"/>` + c(24, 36, 9, R) + r(22, 14, 4, 20, R, 2),
  btc: c(24, 24, 18, "#f7931a") + s("M19 14v20M19 14h7q5 0 5 5t-5 5h-7h8q5.500 0 5.500 5t-5.500 5h-8M23 10.500v3.500M23 34v3.500", W, 3),
  usd: c(24, 24, 18, G) + s("M30.500 17.500q-1.500-4-6.500-4t-6 4.500 6 6 6.500 6-6.500 4.500-7-4M24 9.500v4M24 34.500v4", W, 3.200),
  google: c(24, 24, 18, W) + `<circle cx="24" cy="24" r="18" fill="none" stroke="${L}" stroke-width="2.4"/>` + head(24, 19, .95),
  store: r(5, 8, 38, 34, W, 5) + p("M5 13a5 5 0 0 1 5-5h28a5 5 0 0 1 5 5v5H5z", I) + [11, 16.500, 22].map((x) => c(x, 13, 1.700, W)).join("") + r(11, 24, 12, 12, L, 2.500) + r(27, 24, 11, 3.400, B, 1.700) + r(27, 30.500, 8, 3.400, B, 1.700),
  freshegg: c(24, 26, 15, W) + p("M9 26l5-4 5 5 5-5 5 5 5-5 5 4a15 15 0 0 1-30 0z", Y) + `<circle cx="24" cy="26" r="15" fill="none" stroke="${I}" stroke-width="2.6"/>`,
} as const;
export type PicName = keyof typeof PICS;
export const PIC_NAMES = Object.keys(PICS) as PicName[];
