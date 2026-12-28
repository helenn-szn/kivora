"use client";
import { useEffect, useRef, useState } from "react";
import type { Topic } from "@/lib/contest.ts";
import { faceOf, LOGO } from "@/lib/fish.ts";
import { fit, howLine, IMAGE_MAX, isImage, topicLine, whenLine, type Facts, type Flyer as Design, type Look } from "@/lib/flyer.ts";

const [W, H] = [1080, 1350];
const PAD = 72;
const FACE = '"Mona Sans Variable", "Mona Sans", system-ui, sans-serif';
/** The 3D picture and dark colour each topic has in the courses. */
export const TOPIC_ART: Record<Topic, { file: string; dark: string }> = {
  all: { file: "/art/zero.webp", dark: "#020c52" }, basics: { file: "/art/zero.webp", dark: "#020c52" }, safe: { file: "/art/safe.webp", dark: "#3a0312" },
  storage: { file: "/art/walrus.webp", dark: "#12055c" }, money: { file: "/art/money.webp", dark: "#022321" }, move: { file: "/art/move.webp", dark: "#04082f" },
  camp26: { file: "/art/zero.webp", dark: "#020c52" }, campold: { file: "/art/zero.webp", dark: "#020c52" }, agents: { file: "/art/agents.webp", dark: "#02230f" },
};
const STRIPES: Record<Exclude<Look, "topic">, string[]> = {
  kivo: ["#ff5b2e", "#ff6d35", "#ff803f", "#ff934c"],
  trophy: ["#1637d8", "#1d45ea", "#2a56f7", "#3d6aff"],
  coins: ["#067a4b", "#088a55", "#0b9b60", "#12ac6c"],
};

const pictures = new Map<string, Promise<HTMLImageElement>>();
const load = (src: string) => {
  if (!pictures.has(src)) {
    pictures.set(src, new Promise((done, fail) => {
      const i = new Image();
      i.onload = () => done(i);
      i.onerror = () => { pictures.delete(src); fail(new Error("picture")); };
      i.src = src;
    }));
  }
  return pictures.get(src)!;
};
const logo = () => load(LOGO);

/** Draws one of our designs, 1080 by 1350. */
async function paint(canvas: HTMLCanvasElement, look: Look, f: Facts, wide: number, current: () => boolean) {
  const [art, face] = await Promise.all([
    look === "kivo" ? load(faceOf("shout")) : load(look === "trophy" ? "/flyers/cup.webp" : look === "coins" ? "/flyers/pile.webp" : TOPIC_ART[f.topic].file),
    logo(),
    document.fonts.load(`700 40px ${FACE}`),
  ]);
  if (!current()) return;
  canvas.width = wide;
  canvas.height = Math.round((wide * H) / W);
  const c = canvas.getContext("2d")!;
  c.scale(wide / W, wide / W);
  const font = (size: number, weight = 700, space = -0.035) => { c.font = `${weight} ${size}px ${FACE}`; c.letterSpacing = `${(size * space).toFixed(1)}px`; };
  const say = (t: string, x: number, y: number, size: number, color = "#fff", weight = 700, align: CanvasTextAlign = "left") => { font(size, weight); c.fillStyle = color; c.textAlign = align; c.fillText(t, x, y); };
  const panel = (x: number, y: number, w: number, h: number, r: number, color: string) => { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };

  if (look === "topic") {
    const { dark } = TOPIC_ART[f.topic];
    c.fillStyle = dark;
    c.fillRect(0, 0, W, H);
    const h = (W * art.height) / art.width;
    c.drawImage(art, 0, 330, W, h);
    const top = c.createLinearGradient(0, 330, 0, 760);
    top.addColorStop(0, dark);
    top.addColorStop(1, `${dark}00`);
    c.fillStyle = top;
    c.fillRect(0, 328, W, 440);
  } else {
    STRIPES[look].forEach((color, i) => { c.fillStyle = color; c.fillRect((i * W) / 4, 0, W / 4 + 1, H); });
    const shade = c.createLinearGradient(0, 620, 0, H);
    shade.addColorStop(0, "#00000000");
    shade.addColorStop(1, look === "kivo" ? "#a4123277" : "#00123a88");
    c.fillStyle = shade;
    c.fillRect(0, 0, W, H);
  }

  c.drawImage(face, PAD - 10, 38, 98, 98);
  say("Kivora", PAD + 98, 108, 46);
  font(30, 560);
  let host = `Hosted by ${f.host}`;
  while (host.length > 14 && c.measureText(host).width > 480) host = `${host.slice(0, -2)}…`.replace("……", "…");
  say(host, W - PAD, 104, 30, "#ffffffe6", 560, "right");

  const { size, lines } = fit(f.title, W - PAD * 2, 3, [148, 132, 118, 104, 92, 80, 70, 60, 50], (t, s) => { font(s, 760, -0.045); return c.measureText(t).width; });
  let y = 168 + size * 0.86;
  for (const l of lines) { font(size, 760, -0.045); c.fillStyle = "#fff"; c.textAlign = "left"; c.fillText(l, PAD - size * 0.03, y); y += size * 0.95; }
  y += 40 - size * 0.24;
  say(topicLine(f.topic), PAD, y, 42, "#ffffffee", 560);

  // The picture gets whatever room the title leaves.
  if (look !== "topic") {
    const shape = art.height / art.width;
    const w = look === "kivo" ? (f.pot ? 780 : 860) : Math.min(look === "trophy" ? 560 : 800, (1108 - y - 30) / shape);
    c.save();
    c.shadowColor = "#00002655";
    c.shadowBlur = 60 * (wide / W);
    c.shadowOffsetY = 26 * (wide / W);
    c.drawImage(art, look === "kivo" ? (f.pot ? -30 : (W - w) / 2) : W - w - (look === "trophy" ? 60 : 30), look === "kivo" ? Math.max(500, y + 24) : 1105 - w * shape, w, w * shape);
    c.restore();
  }

  if (f.pot) {
    // A prize gets a sticker. They're test dollars, so it says so.
    const [x, cy] = look === "kivo" ? [898, Math.max(700, y + 170)] : [236, Math.max(810, y + 200)];
    c.save();
    c.translate(x, cy);
    c.rotate(-0.13);
    c.fillStyle = "#ffd23f";
    c.beginPath();
    for (let i = 0; i <= 36; i++) { const a = (i * Math.PI) / 18; const r = i % 2 ? 150 : 166; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    c.fill();
    say(`$${f.pot}`, 0, 24, 122, "#0a0d1c", 780, "center");
    say("in test dollars", 0, 70, 33, "#0a0d1c", 640, "center");
    say("Win", 0, -84, 38, "#0a0d1c", 680, "center");
    c.restore();
  }

  const box = 1100;
  panel(PAD - 24, box, W - PAD * 2 + 48, 202, 44, "#fff");
  const ink = "#0a0d1c";
  say(whenLine(f), PAD + 12, box + 62, 33, ink, 680);
  say(`${howLine(f)}. One try.`, PAD + 12, box + 110, 29, "#4b5472", 540);
  say("Free to enter at kivora-weld.vercel.app", PAD + 12, box + 160, 29, "#4b5472", 540);
  panel(W - PAD - 238, box + 22, 240, 158, 28, "#1b46f5");
  say("Join code", W - PAD - 118, box + 72, 27, "#ffffffd9", 580, "center");
  let big = 50;
  do font(big, 760, 0.03); while (f.code && c.measureText(f.code).width > 204 && (big -= 2) > 30);
  c.fillStyle = "#fff";
  c.textAlign = "center";
  c.fillText(f.code ?? "••••••", W - PAD - 117, box + 136);
}

type Props = { design: Design; facts: Facts; /** Pixels across. */ wide?: number; label?: string };
/** A flyer on the page: the host's own picture, or one of our designs. */
export function Flyer({ design, facts, wide = 1080, label }: Props) {
  const box = useRef<HTMLCanvasElement>(null);
  const turn = useRef(0);
  const key = JSON.stringify([design.look, { ...facts, now: 0 }, wide, !!design.image]);
  useEffect(() => {
    if (design.image || !box.current) return;
    const mine = ++turn.current;
    paint(box.current, design.look, facts, wide, () => mine === turn.current && !!box.current).catch(() => {});
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const alt = label ?? `Flyer: ${facts.title}. ${topicLine(facts.topic)}. ${whenLine(facts)}.`;
  // eslint-disable-next-line @next/next/no-img-element
  return design.image ? <img className="flyer" src={design.image} alt={alt} /> : <canvas className="flyer" ref={box} width={W} height={H} role="img" aria-label={alt} />;
}

/** Shares the flyer where the phone can do that, or saves it as a picture. */
export async function shareFlyer(design: Design, facts: Facts) {
  let blob: Blob | null;
  if (design.image) blob = await (await fetch(design.image)).blob();
  else {
    const canvas = document.createElement("canvas");
    await paint(canvas, design.look, facts, W, () => true);
    blob = await new Promise((done) => canvas.toBlob(done, "image/png"));
  }
  if (!blob) return;
  const file = new File([blob], `Kivora ${facts.title.replace(/[^\p{L}\p{N} _-]/gu, "")}.${blob.type.split("/")[1].replace("jpeg", "jpg")}`, { type: blob.type });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if ((e as Error).name === "AbortError") return; }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/** Makes an uploaded picture small enough to keep. Drawing it again also drops hidden details, like where a photo was taken. */
export async function shrink(file: File): Promise<string> {
  if (!/^image\/(png|jpe?g|webp|gif|avif|heic|heif)$/.test(file.type) || file.size > 25e6) throw new Error("kind");
  const url = URL.createObjectURL(file);
  try {
    const i = await new Promise<HTMLImageElement>((done, fail) => { const x = new Image(); x.onload = () => done(x); x.onerror = () => fail(new Error("kind")); x.src = url; });
    for (let side = 1350; side >= 500; side *= 0.8) {
      const k = Math.min(1, side / Math.max(i.naturalWidth, i.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(i.naturalWidth * k));
      canvas.height = Math.max(1, Math.round(i.naturalHeight * k));
      const c = canvas.getContext("2d")!;
      c.fillStyle = "#fff";
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.drawImage(i, 0, 0, canvas.width, canvas.height);
      for (const q of [0.86, 0.74, 0.6]) {
        let data = canvas.toDataURL("image/webp", q);
        if (!data.startsWith("data:image/webp")) data = canvas.toDataURL("image/jpeg", q);
        if (data.length <= IMAGE_MAX && isImage(data)) return data;
      }
    }
  } finally {
    URL.revokeObjectURL(url);
  }
  throw new Error("size");
}
