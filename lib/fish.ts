// Draws the people players pick for themselves, as SVG text.
// Saved accounts, battle links and the database all call a face a "fish", because the first ones were. The four numbers still fit.
export type Fish = { c: number; w: number; e: number; x: number };
export type Mood = "flat" | /** Not impressed: heavy eyelids, looking sideways. */ "smug" | "shout" | /** Rolling his eyes. */ "roll" | /** Looking away, for passwords. */ "shut";

const INK = "#0b0c14";
const line = (w = 6) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const ink = (d: string, w = 5) => `<path d="${d}" fill="none" ${line(w)}/>`;
const flat = (d: string, color: string) => `<path d="${d}" fill="${color}"/>`;
const shape = (d: string, color: string, w = 6) => `<path d="${d}" fill="${color}" ${line(w)}/>`;

// Everyone is turned a little to their left, with the light coming from in front of them. The shadow is one flat colour.
const FACE = "M66 106C54 62 74 26 110 27c33 1 44 25 42 52 0 6-4 9-3 15 1 7 6 12 5 20-1 7-4 9-4 15-2 18-15 29-31 28-21-2-40-15-46-33Z";
const SHADE = "M66 106C54 62 74 26 110 27c-26 8-34 34-30 58 2 22 4 44 40 71-21-1-41-15-47-32Z";
type Person = {
  name: string;
  skin: string;
  shade: string;
  brow: string;
  /** Shoulders and whatever they're wearing. */
  top: string;
  /** Behind the head. */
  back?: string;
  /** Over the face: hair, a beard, a scarf. */
  front: string;
  /** The ear is under the hair. */
  noEar?: boolean;
  lips?: string;
};

const hoodie = (c: string, dark: string) =>
  shape("M10 208c2-26 22-38 56-44l62-2c34 4 56 16 60 46Z", c) + flat("M10 208c2-26 22-38 56-44-14 10-18 26-17 44Z", dark) + shape("M62 158c-10 8-8 22 6 30 22 12 50 10 66-4 9-9 7-19-2-25-10 14-46 18-70-1Z", dark) + ink("M86 190l-3 14M118 189l4 15", 5);
const collar = (c: string, dark: string) =>
  shape("M12 208c2-24 24-34 58-42l56-2c34 6 56 16 60 44Z", c) + flat("M12 208c2-24 24-34 58-42-12 12-17 26-17 42Z", dark) + shape("M70 158l-9 12 32 26 10-16ZM126 156l10 11-24 29-9-16Z", dark, 5);
const roll = (c: string, dark: string) =>
  shape("M12 208c2-26 24-36 58-42l58-2c34 6 54 18 58 44Z", c) + flat("M12 208c2-26 24-36 58-42-12 12-17 26-17 42Z", dark) + shape("M70 148c-7 8-7 20-1 28 20 10 44 9 60-1 6-9 5-19 0-26-18 9-40 9-59-1Z", c) + ink("M80 170c14 5 30 5 42 0", 4);

const PEOPLE: Person[] = [
  { name: "Short locs", skin: "#7d4a2d", shade: "#5c321c", brow: "#15110f", top: hoodie("#e8a13a", "#b97722"),
    front: shape("M56 104c-9-6-10-16-5-22-9-8-7-21 3-25-4-12 6-23 17-21 1-13 15-19 25-12 6-11 22-12 28-2 11-7 25-1 26 11 11 1 17 13 11 22 5 6 3 14-3 17-2-8-6-14-11-17-1 7-6 11-12 11 1-6 0-10-3-13-4 8-11 12-19 11 2-5 2-9 0-12-6 9-14 13-22 12 1 11-3 19-10 23 1 9-1 15-7 21-4-3-8-6-18-4Z", "#241b1a") + ink("M70 40c4 8 4 16 0 24M96 28c4 8 3 16-1 22M124 24c3 7 2 14-1 20M58 72c8-1 14 2 18 7", 4) },
  { name: "Messy fringe", skin: "#efc3a0", shade: "#d1977a", brow: "#17161f", top: roll("#3f4668", "#2b3050"), noEar: true,
    back: shape("M54 128c-12-18-14-52-4-72 6 10 6 50 12 78Z", "#262433"),
    front: shape("M50 128C36 84 44 20 106 16c40-2 58 26 53 62-5-4-9-10-11-17-1 12-6 22-14 28 0-9-1-15-4-21-4 13-12 23-23 29 2-9 2-15 0-21-6 10-14 17-23 21 0 14-3 25-9 37-3-8-6-13-10-15-3 6-4 10-5 14-4-3-7-4-10-5Z", "#262433") + ink("M96 26c-12 8-20 20-22 34M120 26c-4 8-5 14-4 22", 4) },
  { name: "Big curls", skin: "#b67a4e", shade: "#8f5832", brow: "#2a1812", top: collar("#4f8f7d", "#366a5c"), noEar: true,
    back: shape("M50 150c-20 2-32-16-24-31-15-8-16-30-1-38-8-18 5-36 22-34C50 26 74 12 92 20c14-15 40-12 48 4 18-3 32 13 28 29 14 8 15 27 3 36 8 14 0 30-15 32 1 14-12 24-24 20Z", "#4a2a1f"),
    front: flat("M62 74C70 34 92 22 112 23c22 1 36 16 40 46Z", "#4a2a1f") + shape("M58 122c-13-1-20-15-13-25-11-9-7-26 6-29-2-16 14-27 27-20 6-14 26-17 35-5 12-9 30-3 33 11 9 2 14 13 10 22-7-1-12-4-15-9-5 7-14 9-21 5-5 8-17 10-25 4-3 8-11 13-19 12 3 10-1 19-9 23 1 5-3 10-9 11Z", "#4a2a1f") + ink("M62 82c6-6 14-6 18 0M92 56c4-7 12-8 17-3M126 60c4-5 10-5 14 0M38 112c-2-8 2-14 8-15M160 100c4-4 4-10 0-14", 4) },
  { name: "Buzz cut", skin: "#d6a274", shade: "#b07c50", brow: "#2b211d", top: collar("#8e3f4b", "#692b36"),
    front: flat("M64 98C56 58 76 26 110 27c28 1 40 18 42 42-10-14-22-20-38-20-18 1-28 10-32 24-2 9-6 17-10 20Z", "#3b302c") + ink("M64 98C56 58 76 26 110 27c28 1 40 18 42 42", 6) + flat("M72 118c6 6 12 10 20 12 10-8 40-10 58-6-2 22-14 34-31 33-21-2-41-16-47-39Z", "#8f6a4d") + ink("M150 129c-2 18-15 29-31 28-21-2-40-15-46-33", 6) + `<circle cx="62" cy="127" r="5" fill="#f2c94c" ${line(3)}/>` },
  { name: "Wavy blue hair", skin: "#e2a981", shade: "#bd8059", brow: "#22456b", top: hoodie("#cf6a86", "#a24a66"), noEar: true,
    back: shape("M46 176c-20-8-20-28-10-40-12-14-8-32 2-42-6-40 26-80 72-76 40 3 56 34 50 68 8 14 6 28-2 38 8 16 4 36-12 44Z", "#4b86b8"),
    front: shape("M54 162c-14-14-8-28-4-38-12-20-6-34-2-44 0-38 30-64 64-61 32 2 48 24 45 54-8-10-14-20-24-26-18 4-38 16-44 34-4 12-2 22-6 34-4 12-10 20-8 32-8 2-14 8-21 15Z", "#5f9dce") + ink("M112 24c-24 8-38 26-42 50M60 92c-4 12-2 20 0 30M66 124c-4 8-6 16-5 24", 4) },
  { name: "Headscarf", skin: "#c98d60", shade: "#a26a40", brow: "#2a1a14", top: shape("M12 208c4-30 28-40 60-44h58c32 4 52 18 56 44Z", "#6a5aa0"), noEar: true,
    back: shape("M58 170C34 150 34 60 60 34c30-26 84-16 98 18 12 30 8 88-14 114Z", "#7f6fb8"),
    front: `<path fill-rule="evenodd" d="M50 158C34 110 42 48 74 26c32-18 74-6 86 28 9 30 4 74-14 98-20 26-72 30-96 6ZM90 60c-10 14-12 34-8 52 6 24 22 40 40 40 16-1 26-12 28-28 4-26 4-48-2-62-12-16-44-18-58-2Z" fill="#8f7fc8" ${line()}/>` + flat("M56 154C40 110 48 54 74 32c-16 40-14 90 14 136-12-2-24-6-32-14Z", "#7161a8") + ink("M60 160c30 24 74 16 92-18M66 56c-8 26-8 54 0 80", 4) },
  { name: "Grey beard", skin: "#99623e", shade: "#754526", brow: "#cfd0d6", top: roll("#50713f", "#3a552d"), lips: "#6b3b2a",
    front: flat("M112 34c10 0 18 4 24 10-8-3-16-4-24-2Z", "#b77b52") + shape("M69 104c3 16 11 27 25 31 5-7 15-9 23-5 9-3 20-3 29 1 4-2 6-6 8-12 4 26-6 53-34 54-32 1-54-30-51-69Z", "#d5d7de") + ink("M84 140c4 10 10 17 18 21M110 156c2 5 5 8 9 10M138 152c0 5-2 9-6 12", 4) + ink("M66 88c-4 2-6 6-5 10", 5) },
];
// The colours behind a player's face.
export const SEA = ["#4466e8", "#20244a", "#2e8a80", "#dd6b45", "#7455c4", "#c9d3ec"];
// Things to wear. None, headphones, crown, beanie, shades, bubblegum.
const WEAR = [
  "",
  shape("M150 72c9-3 15 4 15 15s-5 18-12 18Z", "#e2e5ee") +
    `<path d="M58 104C44 50 66 15 108 15c34 0 48 26 50 62" fill="none" stroke="${INK}" stroke-width="19" stroke-linecap="round"/><path d="M58 104C44 50 66 15 108 15c34 0 48 26 50 62" fill="none" stroke="#e2e5ee" stroke-width="8"/>` + shape("M46 88c14-7 30-3 32 14 1 17-6 30-20 30-12-1-19-12-19-23 0-9 2-17 7-21Z", "#e2e5ee") + shape("M52 97c8-4 16-1 17 9 0 9-4 16-11 16-7-1-11-7-11-13 0-6 2-10 5-12Z", "#ff5a43", 4),
  shape("M68 48L52 8l27 13L98-4l20 23 29-13-7 41c-22-8-50-7-72 1Z", "#f2c13d") + flat("M68 48L52 8l27 13-1 24Z", "#c8942a") + ink("M70 38c22-8 48-8 71-1", 4),
  shape("M54 72C48 30 74 8 108 9c34 1 50 26 47 58Z", "#d9553c") + flat("M54 72C48 30 74 8 104 10 82 22 74 44 76 70Z", "#aa3b28") + shape("M50 62c34-12 74-15 108-6 4 7 4 14 1 20-34-8-72-6-106 6-5-6-6-13-3-20Z", "#e96a4e") + ink("M74 57l2 17M98 52l2 17M122 51l1 17M144 53l-1 17", 4),
  "SHADES",
  `<circle cx="133" cy="138" r="18" fill="#f58ab5" ${line(5)}/><path d="M126 130c2-3 5-5 9-5" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
];

/** How they feel about being here: fed up, half asleep, or quietly pleased. */
function eyes(p: Person, mood: number): string {
  const [lidA, lidB] = [["M83 95c9-4 22-3 33 2", "M130 96c7-4 14-4 20-1"], ["M83 101c10-3 22-2 33 1", "M130 101c7-2 14-2 20 0"], ["M84 91c9-6 22-6 32 1", "M130 92c6-5 14-5 20-1"]][mood];
  const near = "M83 98c6-11 26-13 33-1 1 10-7 15-17 15-9 0-15-5-16-14Z";
  const far = "M130 98c4-10 15-11 20-2 1 9-4 15-10 15-7 0-10-6-10-13Z";
  const close = [-1, 4, -6][mood];
  return (
    shape(near, "#fff", 4) + shape(far, "#fff", 4) +
    `<ellipse cx="106" cy="${103 + mood % 2}" rx="8" ry="8.500" fill="${INK}"/><ellipse cx="143.500" cy="${103 + mood % 2}" rx="6" ry="8" fill="${INK}"/><circle cx="109" cy="100" r="2.300" fill="#fff"/><circle cx="145.500" cy="100" r="2" fill="#fff"/>` +
    // Heavy lids, then the bags under them.
    `<path d="${lidA}C114 ${84 + close / 2} 88 ${80 + close / 2} 83 95Z" fill="${p.shade}"/><path d="${lidB}C148 ${84 + close / 2} 134 ${82 + close / 2} 130 96Z" fill="${p.shade}"/>` +
    ink(lidA, 6) + ink(lidB, 6) + ink("M86 ".concat("89c7-6 18-8 27-4"), 3.5) + `<path d="M90 117c6 4 14 4 21 1M136 117c4 2 8 2 12 0" fill="none" stroke="${p.shade}" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="${["M80 79c10-5 24-4 35 3M131 82c6-5 13-7 20-5", "M81 82c10-6 22-7 33-3M131 80c6-3 13-3 19 0", "M80 76c9-9 24-11 35-4M131 78c5-6 13-8 20-4"][mood]}" fill="none" stroke="${p.brow}" stroke-width="7.500" stroke-linecap="round"/>`
  );
}
const NOSE = "M127 100c1 8 14 14 12 22-2 6-11 6-16 1";
const MOUTHS = ["M107 141c12-5 26-5 37-1", "M112 141c9-1 18-1 27 0", "M106 138c11 5 26 5 38-4"];

export function drawFish(v: Fish): string {
  const p = PEOPLE[v.c];
  const worn = WEAR[v.x];
  const shades = shape("M78 88c14-4 28-4 40 0 1 16-5 27-19 27-13 0-21-11-21-27ZM128 88c9-3 18-3 25-1 0 15-3 26-12 26-8 0-13-10-13-25Z", INK) + ink("M118 91c4-3 7-3 11-1M78 91l-18 5", 6) + `<path d="M88 95l7 10M135 94l5 9" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/>`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="${p.name}">${p.back ?? ""}${p.top}` +
    shape("M74 122c2 18 1 32-6 44 18 18 44 16 60 0-4-8-5-14-4-20Z", p.shade) +
    shape(FACE, p.skin) + flat(SHADE, p.shade) + ink(FACE) +
    (p.noEar ? "" : shape("M72 98c-10-10-23-3-21 11 2 13 12 21 23 16Z", p.skin, 5) + ink("M59 106c4-3 8-2 10 3", 4)) +
    p.front + (worn === "SHADES" ? shades : eyes(p, v.e)) + ink(NOSE, 5) + (worn === WEAR[5] ? "" : ink(MOUTHS[v.e], 6) + `<path d="M118 150c5 2 10 2 15 0" fill="none" stroke="${p.lips ?? p.shade}" stroke-width="5" stroke-linecap="round"/>`) +
    (worn === "SHADES" ? "" : worn) + "</svg>"
  );
}
export const FACES = PEOPLE.map((p) => p.name);

export const LOGO = "/teacher/logo.webp";
/** His eyes, taken from the same pictures so that they can move: the opening, the pupil and its shine, on a 1000 square. */
export const EYES = {
  calm: [{ open: "M430 369L433 363L436 359L439 355L442 352L445 349L448 346L451 343L454 340L457 339L460 336L463 334L466 332L469 330L472 329L475 326L478 324L487 319L499 313L511 308L523 304L535 301L547 298L559 297L571 296L583 296L595 297L607 299L619 302L631 305L638 307L641 309L644 310L647 311L650 313L653 315L656 316L659 318L670 326L676 335L677 350L672 361L664 371L661 374L658 377L655 379L652 381L649 383L646 385L643 386L637 388L625 394L613 398L601 402L589 405L577 407L565 409L553 410L541 410L529 410L517 409L505 407L493 405L487 403L484 403L481 402L478 401L475 400L472 399L469 399L466 398L463 398L460 396L457 395L454 394L451 394L448 392L445 390L442 389L439 388L436 385L433 382L430 378Z", pupil: [564, 352, 78], shine: [535.8, 339.1, 10.5] }, { open: "M690 340L693 334L696 331L699 328L702 326L705 324L708 322L711 320L714 319L717 317L720 315L723 314L726 312L729 310L732 309L735 307L738 306L741 304L750 300L762 295L774 291L786 288L798 286L810 285L822 285L834 285L846 287L858 289L870 292L882 296L894 301L900 303L903 304L906 306L909 308L912 310L915 312L918 314L921 316L924 319L927 321L930 323L932 331L929 336L926 340L923 344L920 347L917 351L914 354L911 356L908 358L899 363L887 371L875 377L863 383L851 387L839 391L827 393L815 395L803 395L791 395L779 394L767 391L755 388L749 384L746 384L743 383L740 383L737 381L734 380L731 379L728 378L725 376L722 375L719 374L716 372L713 371L710 369L707 367L704 365L701 362L698 359L695 356L692 350Z", pupil: [824, 335, 76], shine: [778.9, 322.7, 12.0] }],
  loud: [{ open: "M421 379L424 374L427 368L430 363L433 359L436 356L439 353L442 350L445 347L448 344L451 342L454 339L457 337L460 335L463 333L466 331L469 329L481 322L493 315L505 310L517 306L529 302L541 300L553 298L565 298L577 299L589 300L601 303L613 306L624 310L627 311L630 313L633 314L636 316L639 317L642 319L645 321L648 322L651 324L654 327L657 329L660 332L663 336L666 340L669 348L669 365L666 374L663 378L660 380L657 381L654 384L651 387L648 391L645 395L642 400L639 404L636 407L633 409L630 411L627 413L624 415L621 417L618 418L615 419L612 421L609 422L606 423L603 423L591 426L579 428L567 430L555 430L543 430L531 429L519 428L507 426L495 423L483 419L474 416L471 414L468 413L465 412L462 411L459 410L456 408L453 407L450 405L447 404L444 402L441 400L438 398L435 396L432 394L429 392L426 389L423 386Z", pupil: [548, 359, 86], shine: [593.2, 333.1, 8.1] }, { open: "M692 349L695 340L698 334L701 329L704 325L707 321L710 317L713 315L716 312L719 309L722 307L725 304L728 302L731 300L740 294L752 288L764 282L776 277L788 274L800 272L812 270L824 271L836 272L848 274L854 276L857 277L860 278L863 279L866 280L869 281L872 282L875 283L878 284L881 286L884 288L887 290L890 292L893 294L896 297L899 300L902 304L905 309L905 319L902 327L899 333L896 337L893 341L890 344L887 347L884 350L881 353L878 355L875 358L872 360L869 362L866 365L863 367L854 372L842 378L830 384L818 388L806 392L794 394L782 395L770 395L758 394L746 392L740 391L737 390L734 389L731 388L728 387L725 386L722 385L719 383L716 381L713 380L710 379L707 379L704 379L701 377L698 376L695 374L692 368Z", pupil: [797, 333, 73], shine: [834.4, 302.7, 9.6] }],
} as const;
/** His eyelids when he's not impressed. They sit inside the calm eyes, lower towards his nose, in the blue around them. */
export const LIDS = ["M415 280H680V366L415 338Z", "M680 270H945V322L680 350Z"];
/** The teacher's picture for a mood. He has two faces: calm, and shouting. */
export const faceOf = (mood?: Mood) => `/teacher/${mood === "shout" ? "loud" : "calm"}.webp`;

const pick = (n: number) => Math.floor(Math.random() * n);
// Hair or a shirt nearly the same colour as what's behind it would disappear.
const LOST = ["0,3", "1,1", "2,2", "4,0", "5,4", "6,2"];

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
