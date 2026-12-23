// Artwork for the home screen and the level cards. All drawn here, no image files.
const svg = (inner: string, box: string, cls: string) => (
  <svg viewBox={box} className={cls} aria-hidden="true" dangerouslySetInnerHTML={{ __html: inner }} />
);
const bubble = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".3"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.28}" fill="#fff" opacity=".9"/>`;
const minnow = (x: number, y: number, c: string, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 0l-13-10v20Z" fill="${c}"/><ellipse rx="18" ry="11" fill="${c}"/><circle cx="9" cy="-2" r="3.500" fill="#fff"/><circle cx="10" cy="-2" r="1.800" fill="#15161a"/></g>`;
const stroke = (d: string, c: string, w: number) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

const WEED = stroke("M22 150C8 118 38 100 22 66M46 150C36 126 58 112 46 88", "#12a05c", 11) + stroke("M34 150C28 130 46 120 36 100", "#46d98a", 9);
const CORAL = stroke("M104 150V96M104 124C84 122 84 108 84 100M104 112C126 110 126 94 126 84M126 98C138 96 140 88 140 82", "#ff5d8f", 13);
const TUBES = `<path d="M60 150V108a12 12 0 0 1 24 0v42Z" fill="#ff8f3d"/><path d="M80 150v-28a10 10 0 0 1 20 0v28Z" fill="#ffb057"/><ellipse cx="72" cy="106" rx="7" ry="4" fill="#b34a0c"/><ellipse cx="90" cy="120" rx="6" ry="3.500" fill="#b34a0c"/>`;

/** The top of the Learn tab: sun rays, coral on both sides, sand along the bottom. */
export const Sea = () => (
  <div className="sea" aria-hidden="true">
    <i className="rays" />
    {svg(WEED + CORAL + minnow(70, 34, "#ffd33d", 0.8), "0 0 150 150", "reef l")}
    {svg(`<g transform="translate(150 0) scale(-1 1)">${WEED}${TUBES}</g>` + minnow(44, 22, "#ff7ab8", 0.7), "0 0 150 150", "reef r")}
    <i className="sand" />
    {[12, 38, 62, 88].map((x, i) => <i key={x} className="bub" style={{ left: `${x}%`, width: 10 + i * 5, height: 10 + i * 5, animationDelay: `${-i * 2.1}s` }} />)}
  </div>
);

const ART = [
  // The Shallows: a low sun over waves
  `<circle cx="92" cy="52" r="30" fill="#ffe14d"/>${stroke("M92 8v8M124 20l-6 6M136 52h-8M60 20l6 6", "#ffe14d", 6)}<path d="M0 74q15-14 30 0t30 0 30 0 30 0 30 0v46H0Z" fill="#fff"/><path d="M0 92q15-14 30 0t30 0 30 0 30 0 30 0v30H0Z" fill="#1696ff"/>${minnow(74, 106, "#ff7350", 0.7)}`,
  // The Reef: coral and a fish
  `${stroke("M112 120V62M112 92C88 90 88 74 88 64M112 78C136 76 136 58 136 48", "#a3178a", 14)}${stroke("M36 120C24 98 50 86 36 60", "#0f8f6a", 12)}<path d="M56 120V92a11 11 0 0 1 22 0v28Z" fill="#ffd33d"/>${minnow(66, 44, "#2457ff", 1.25)}${bubble(104, 22, 9)}`,
  // The Wreck: a broken ship
  `<path d="M14 70h104l-14 44H36Z" fill="#8a3b12"/><path d="M14 70h104l-4 13H18Z" fill="#b9561f"/>${stroke("M64 70V14", "#5c2508", 8)}<path d="M69 16l40 40H69Z" fill="#fff"/><path d="M69 34l14 22H69Z" fill="#ff5d5d"/>${[42, 66, 90].map((x) => `<circle cx="${x}" cy="96" r="8" fill="#ffe9a8" stroke="#5c2508" stroke-width="4"/>`).join("")}<path d="M0 118q38-20 75-6t75-4v14H0Z" fill="#e08a00"/>`,
  // The Trench: a lock with a light of its own
  `<circle cx="84" cy="70" r="54" fill="#fff" opacity=".12"/>${stroke("M62 62V44a22 22 0 0 1 44 0v18", "#fff", 11)}<rect x="46" y="58" width="76" height="58" rx="16" fill="#ffd33d"/><circle cx="84" cy="82" r="9" fill="#3a1d00"/><path d="M80 84h8l3 18H77Z" fill="#3a1d00"/>${bubble(22, 40, 8)}${bubble(136, 26, 6)}`,
  // The Current: coins riding a swirl
  `${stroke("M4 92C40 60 60 118 96 86S136 50 148 60", "#fff", 11)}${stroke("M4 112C44 86 62 132 104 106S140 80 150 84", "#0a8f52", 9)}${[[52, 44, 24], [104, 32, 17], [122, 74, 13]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd33d"/><circle cx="${x}" cy="${y}" r="${r * 0.68}" fill="none" stroke="#c78500" stroke-width="${r * 0.18}"/>`).join("")}`,
  // Kivo's Cave: eyes in the dark
  `<path d="M6 122C2 40 40 6 80 6s74 34 68 116Z" fill="#4a0716"/><path d="M24 122C22 56 50 28 80 28s54 28 50 94Z" fill="#17030a"/><circle cx="60" cy="78" r="15" fill="#ffd33d"/><circle cx="98" cy="78" r="15" fill="#ffd33d"/><circle cx="63" cy="80" r="6.500" fill="#17030a"/><circle cx="95" cy="80" r="6.500" fill="#17030a"/>${stroke("M42 62l30 9M116 62l-30 9", "#17030a", 11)}<path d="M40 28l7 20 7-20ZM72 20l7 24 7-24ZM106 26l6 19 7-19Z" fill="#4a0716"/>`,
  // The Workshop: code on a bright screen
  `<rect x="18" y="20" width="118" height="82" rx="14" fill="#2b0b52"/><rect x="28" y="30" width="98" height="62" rx="7" fill="#fff"/>${stroke("M58 48L44 61l14 13M96 48l14 13-14 13M84 42L70 80", "#5f41f7", 8)}<path d="M58 102h38l6 14H52Z" fill="#2b0b52"/><circle cx="130" cy="22" r="13" fill="#ffd33d"/>`,
  // The Shipyard: a new boat going out
  `<path d="M22 78h110l-18 34H42Z" fill="#fff"/><path d="M22 78h110l-5 10H27Z" fill="#ff5d5d"/>${stroke("M78 78V12", "#fff", 7)}<path d="M84 14l44 52H84Z" fill="#ffd33d"/><path d="M72 28v38H40Z" fill="#7fe3ff"/><path d="M0 110q15-12 30 0t30 0 30 0 30 0 30 0v14H0Z" fill="#7fe3ff"/>`,
];
export const LevelArt = ({ stage }: { stage: number }) => svg(ART[stage], "0 0 150 120", "art");

const PAPER = ["#ffd33d", "#ff5d8f", "#25c9dc", "#5f41f7", "#1fc475", "#ff7350"];
/** A burst of paper for wins. */
export const Confetti = () => (
  <div className="confetti" aria-hidden="true">
    {Array.from({ length: 36 }, (_, i) => (
      <i key={i} style={{ left: `${(i * 37) % 100}%`, background: PAPER[i % 6], animationDelay: `${(i % 9) * 0.09}s`, animationDuration: `${1.9 + (i % 5) * 0.32}s`, borderRadius: i % 3 ? 3 : 9 }} />
    ))}
  </div>
);
