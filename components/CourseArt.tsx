// One drawing for each course. All our own, in a 320 by 150 frame, with the same soft stripes as the rest of the app.
const rect = (x: number, y: number, w: number, h: number, fill: string, r = 6, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
const dot = (x: number, y: number, r: number, fill: string, more = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const shape = (d: string, fill: string, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d: string, color: string, w = 3, more = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const at = (x: number, y: number, inside: string, turn = 0, size = 1) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">${inside}</g>`;
const back = (id: string, top: string, low: string) =>
  `<defs><linearGradient id="ca-${id}" x2=".5" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${low}"/></linearGradient></defs><rect width="320" height="150" fill="url(#ca-${id})"/>` +
  [0, 1, 2, 3].map((i) => `<rect x="${i * 80}" width="80" height="150" fill="#fff" opacity="${0.02 + i * 0.04}"/>`).join("");
const floor = (y: number) => `<ellipse cx="160" cy="${y}" rx="150" ry="13" fill="#000" opacity=".1"/>`;

/** A cube seen from above, sitting on (0, 0). */
const cube = (s: number, top: string, left: string, right: string) => {
  const h = s * 0.58;
  return shape(`M0 ${-2 * h - s}L${s} ${-h - s}L0 ${-s}L${-s} ${-h - s}Z`, top) + shape(`M${-s} ${-h - s}L0 ${-s}V0L${-s} ${-h}Z`, left) + shape(`M${s} ${-h - s}L0 ${-s}V0L${s} ${-h}Z`, right);
};
const coin = (x: number, y: number, r: number) => dot(x, y + 3, r, "#c78412") + dot(x, y, r, "#ffd257") + dot(x, y, r * 0.68, "none", 'stroke="#e5a82a" stroke-width="2.500"');
const pile = (x: number, y: number, n: number) => Array.from({ length: n }, (_, i) => `<ellipse cx="${x}" cy="${y - i * 8}" rx="21" ry="8" fill="#c78412"/><ellipse cx="${x}" cy="${y - i * 8 - 3}" rx="21" ry="8" fill="#ffd257"/>`).join("") + `<ellipse cx="${x}" cy="${y - (n - 1) * 8 - 3}" rx="13" ry="4.500" fill="none" stroke="#e5a82a" stroke-width="2"/>`;
const frame = (w: number, h: number, inside: string) => rect(-w / 2 - 6, -h / 2 - 4, w + 12, h + 14, "#5e4310", 3, 'opacity=".25"') + rect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12, "#fff", 3) + `<svg x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inside}</svg>`;

const ART: Record<string, string> = {
  // A chain of blocks, each one locked to the last.
  zero: back("zero", "#5b8bff", "#2a50d8") + floor(128) + line("M62 86L126 92M126 92L194 86M194 86L262 90", "#ffffff8c", 5, 'stroke-dasharray="1 10"') +
    at(62, 126, cube(27, "#dbe6ff", "#a9c1ff", "#86a5fa")) + at(128, 132, cube(30, "#dbe6ff", "#a9c1ff", "#86a5fa")) + at(196, 126, cube(27, "#dbe6ff", "#a9c1ff", "#86a5fa")) + at(262, 132, cube(32, "#ffe48f", "#ffcb45", "#eda81c")) +
    [[30, 34, 3], [104, 22, 2], [172, 34, 3], [232, 20, 2], [296, 40, 3]].map(([x, y, r]) => dot(x, y, r, "#ffffffa6")).join("") + line("M250 98l8 9 15-19", "#7a4b00", 5),
  // A message that wants your words, and the shield that says no.
  safe: back("safe", "#f28fa1", "#cf5470") + floor(134) +
    at(96, 76, rect(-62, -40, 124, 82, "#fff", 12) + shape("M-34 42v18l20-18Z", "#fff") + rect(-46, -24, 58, 8, "#f3c3cd", 4) + rect(-46, -9, 90, 7, "#f1dbe0", 4) + rect(-46, 4, 74, 7, "#f1dbe0", 4) + rect(-46, 19, 60, 14, "#cf5470", 7) + line("M-34 26h34", "#fff", 3), -5) +
    line("M150 0v44q0 17-13 17t-13-13", "#7b2036", 4) + shape("M118 52l6-10 7 9Z", "#7b2036") +
    at(226, 74, shape("M0-56L46-39V-2C46 30 26 48 0 60C-26 48-46 30-46-2V-39Z", "#8f2643") + shape("M0-46L37-32V-3C37 23 21 39 0 49C-21 39-37 23-37-3V-32Z", "#fff") + shape("M0-46L37-32V-3C37 23 21 39 0 49Z", "#fbe3e8") + line("M-17 1L-4 14L19-14", "#cf5470", 9)),
  // A picture cut into pieces and spread over shelves.
  walrus: back("walrus", "#9a8df0", "#5f4fcb") + floor(134) +
    at(66, 74, rect(-40, -34, 80, 66, "#fff", 9) + rect(-32, -26, 64, 50, "#cfc8fb", 5) + shape("M-32 24V8l18-18 18 18 10-10 18 16v10Z", "#7a6be0") + dot(16, -13, 7, "#ffd257"), -6) +
    line("M116 74h22m-9-9l9 9-9 9", "#fff", 5) +
    [0, 1, 2].map((r) => rect(158, 22 + r * 36, 136, 31, "#453794", 7) + [0, 1, 2, 3].map((c) => ((r + c) % 3 === 2 ? rect(166 + c * 32, 28 + r * 36, 24, 19, "#ffffff24", 4) : rect(166 + c * 32, 28 + r * 36, 24, 19, (r * 2 + c) % 4 === 1 ? "#ffd257" : "#cfc8fb", 4))).join("") + rect(166, 49 + r * 36, 120, 2, "#ffffff33", 1)).join(""),
  // A letter closed with wax, and the one key that opens it.
  seal: back("seal", "#dfb383", "#b0764a") + floor(136) +
    at(132, 78, rect(-78, -46, 156, 100, "#8b5630", 9, 'opacity=".35"') + rect(-78, -50, 156, 100, "#fff8ec", 9) + shape("M-78 44L-16-4H16L78 44V41a9 9 0 0 1-9 9H-69a9 9 0 0 1-9-9Z", "#f3e2c8") + shape("M-78-42a9 9 0 0 1 9-8H69a9 9 0 0 1 9 8L7 14q-7 5-14 0Z", "#fffdf8") + line("M-77-43L-7 13q7 5 14 0L77-43", "#e6cfac", 2.500) + shape("M0-10c9-6 14 1 20 5s4 13 5 20-8 10-13 15-14 2-21 1-9-9-13-15 1-13 3-19 11-1 19-7Z", "#b63a34") + dot(1, 11, 15, "#ce5148") + rect(-6, 9, 14, 11, "#fbe3dd", 2.500) + line("M-3 9V5a4 4 0 0 1 8 0v4", "#fbe3dd", 3), -4) +
    at(254, 66, dot(0, 0, 17, "none", 'stroke="#ffd257" stroke-width="9"') + line("M0 21v46M0 52h14M0 65h18", "#ffd257", 9), 24),
  // Savings that grow, next to a market that moves.
  money: back("money", "#58b5b0", "#26807f") + floor(134) +
    at(208, 70, rect(-88, -50, 176, 104, "#12494c", 11, 'opacity=".35"') + rect(-88, -54, 176, 104, "#f4fbfa", 11) + [0, 1, 2].map((i) => line(`M-74 ${-28 + i * 25}h148`, "#d5e9e7", 2)).join("") +
      [[-64, 8, 24, 1], [-44, -6, 26, 1], [-24, 2, 18, 0], [-4, -16, 28, 1], [16, -10, 16, 0], [36, -32, 30, 1], [56, -42, 24, 1]].map(([x, y, h, up]) => line(`M${x} ${y - 7}v${h + 14}`, up ? "#2b8f8b" : "#e88a6a", 2.500) + rect(x - 6, y, 12, h, up ? "#2b8f8b" : "#e88a6a", 3)).join("")) +
    pile(46, 128, 4) + pile(90, 132, 7) + coin(120, 34, 14),
  // A small gallery, with one piece that belongs to somebody.
  nft: back("nft", "#eac25a", "#bd8a26") + rect(0, 118, 320, 32, "#8f6414", 0, 'opacity=".55"') + rect(0, 116, 320, 4, "#fff", 0, 'opacity=".35"') +
    at(62, 60, frame(62, 72, rect(0, 0, 62, 72, "#26357f", 0) + dot(40, 22, 11, "#ffe9b0") + shape("M0 72V52l18-20 15 17 10-9 19 20v12Z", "#5f7cf0") + shape("M0 72V62l24-10 38 14v6Z", "#91a9ff"))) +
    at(160, 58, frame(78, 82, rect(0, 0, 78, 82, "#f39a86", 0) + dot(39, 40, 26, "#fff3df") + shape("M39 14a26 26 0 0 1 0 52Z", "#cf5470") + dot(39, 40, 11, "#26357f") + dot(39, 40, 4, "#ffd257"))) +
    at(256, 60, frame(62, 72, rect(0, 0, 62, 72, "#2b8f8b", 0) + [0, 1, 2, 3].map((i) => line(`M-4 ${18 + i * 14}q17-12 33 0t37 0`, ["#bfe9e2", "#ffd257", "#f7fbfa", "#8bd0c8"][i], 6)).join(""))) +
    at(202, 112, rect(-32, -11, 64, 23, "#fff", 12) + `<text y="5.500" font-size="13" font-weight="700" text-anchor="middle" fill="#6b4a0c" font-family="inherit">Yours</text>`),
  // A helper with a job list and a card that has a limit.
  agents: back("agents", "#7cc592", "#3f8f5f") + floor(136) +
    at(118, 84, line("M0-48v-14", "#215a3a", 5) + dot(0, -64, 6, "#ffd257") + rect(-42, -48, 84, 62, "#f5fbf6", 20) + rect(-31, -37, 62, 38, "#1d4a32", 14) + dot(-13, -19, 6, "#9ff0bb") + dot(13, -19, 6, "#9ff0bb") + line("M-7-8q7 5 14 0", "#9ff0bb", 3) + rect(-50, -28, 9, 22, "#c9e8d2", 4) + rect(41, -28, 9, 22, "#c9e8d2", 4) + shape("M-30 50V34q0-14 14-14h32q14 0 14 14v16Z", "#d8efdf") + dot(0, 35, 7, "#3f8f5f") + line("M30 34q24 6 40-16", "#d8efdf", 11)) +
    at(222, 62, rect(-50, -30, 100, 64, "#1d4a32", 10, 'opacity=".3"') + rect(-50, -34, 100, 64, "#fff", 10) + rect(-50, -22, 100, 12, "#1d4a32", 0) + rect(-40, 0, 80, 9, "#dcefe2", 5) + rect(-40, 0, 48, 9, "#3f8f5f", 5) + rect(-40, 16, 34, 6, "#dcefe2", 3), 7) +
    at(42, 66, rect(-24, -32, 48, 66, "#fff", 7) + [0, 1, 2].map((i) => line(`M-15 ${-17 + i * 18}l3 4 6-8`, "#3f8f5f", 3) + rect(-1, -19 + i * 18, 17, 5, "#cfe6d6", 2)).join(""), -8),
  // An editor with real code shapes in it, and the brackets that hold it.
  move: back("move", "#4c6fd9", "#1d2f86") + floor(136) +
    at(160, 74, rect(-96, -52, 192, 112, "#0a1238", 12, 'opacity=".4"') + rect(-96, -58, 192, 112, "#111a44", 12) + rect(-96, -58, 192, 20, "#223072", 12) + rect(-96, -46, 192, 8, "#223072", 0) + ["#f28fa1", "#ffd257", "#7cc592"].map((c, i) => dot(-82 + i * 13, -48, 4, c)).join("") +
      [[0, 34, "#9ab3ff"], [40, 58, "#fff"], [104, 26, "#ffd257"], [12, 30, "#f28fa1"], [48, 72, "#fff"], [12, 48, "#7cc592"], [66, 38, "#9ab3ff"], [24, 56, "#ffd257"], [86, 22, "#fff"], [0, 14, "#9ab3ff"]].map(([x, w, c], i) => rect(-80 + Number(x), -26 + [0, 0, 0, 1, 1, 2, 2, 3, 3, 4][i] * 15, Number(w), 7, String(c), 4)).join("")) +
    line("M42 44L18 74l24 30M278 44l24 30-24 30", "#ffd257", 9),
};

export const CourseArt = ({ id }: { id: string }) => (
  <span className="art1" aria-hidden="true" dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice">${ART[id] ?? ART.zero}</svg>` }} />
);
