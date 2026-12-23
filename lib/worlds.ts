import type { CSSProperties } from "react";

// Every level is its own bright world: main colour, a dark shade that white
// text can sit on, and the text colour that reads on the main colour.
const WORLDS: [string, string, string][] = [
  ["#25c9dc", "#0a6476", "#04252c"],
  ["#ff7350", "#a92c14", "#350c02"],
  ["#ffc62b", "#7d4a00", "#352200"],
  ["#5f41f7", "#3516b8", "#ffffff"],
  ["#1fc475", "#07623a", "#022616"],
  ["#d3203f", "#86102a", "#ffffff"],
  ["#ff80c3", "#a0165b", "#3b0422"],
  ["#2457ff", "#1330ad", "#ffffff"],
];
/** Friend battles and the player page aren't in a level, so they borrow a world. */
export const FRIEND_WORLD = 1;
export const HOME_WORLD = 7;

export const worldStyle = (stage: number) => {
  const [c, d, t] = WORLDS[stage];
  return { "--c": c, "--d": d, "--t": t } as CSSProperties;
};
