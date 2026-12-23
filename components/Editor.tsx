"use client";
import { useState } from "react";
import { randomFish } from "@/lib/fish.ts";
import { LEVELS } from "@/lib/roasts.ts";
import { Avatar, Icon, type Player } from "./bits.tsx";

type Props = {
  title: string;
  about: string;
  player: Player;
  onChange: (p: Player) => void;
  level?: number;
  onLevel: (n: number) => void;
  done: string;
  onDone: () => void;
  mode?: "read" | "call";
  onMode?: (m: "read" | "call") => void;
  /** Signing up needs a name. */
  needName?: boolean;
};

/** Crops a picture to a small square, so it fits and carries no hidden details such as location. */
async function toSquare(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const size = Math.min(img.width, img.height);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 240;
    canvas.getContext("2d")!.drawImage(img, (img.width - size) / 2, (img.height - size) / 2, size, size, 0, 0, 240, 240);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function Editor(p: Props) {
  const [problem, setProblem] = useState("");
  return (
    <section className="mid">
      <div className="card">
        <h1>{p.title}</h1>
        <p className="mute">{p.about}</p>
        <div className="me">
          <Avatar player={p.player} big />
          <div>
            <label className="f">
              Name
              <input type="text" maxLength={14} autoComplete="off" placeholder="Your name" value={p.player.name} onChange={(e) => p.onChange({ ...p.player, name: e.target.value })} />
            </label>
            <div className="row">
              <button className="chip" onClick={() => p.onChange({ ...p.player, img: "", fish: randomFish() })}>New fish</button>
              <label className="chip">
                Use my picture
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (!file) return;
                    try {
                      p.onChange({ ...p.player, img: await toSquare(file) });
                      setProblem("");
                    } catch {
                      setProblem("That file didn't open. Try a JPG or PNG picture.");
                    }
                  }}
                />
              </label>
            </div>
          </div>
        </div>
        {problem ? <p className="err">{problem}</p> : <p className="mute">Your picture stays on this device. Battle links show your fish.</p>}
        {p.mode && (
          <fieldset className="modes">
            <legend className="f">How do you want your lessons?</legend>
            {([["read", "book", "Read", "Short pages, at your own speed"], ["call", "phone", "Call", "Kivo teaches out loud and yells"]] as const).map(([id, icon, name, about]) => (
              <button key={id} type="button" aria-pressed={p.mode === id} onClick={() => p.onMode?.(id)}><Icon name={icon} /><strong>{name}</strong><small>{about}</small></button>
            ))}
          </fieldset>
        )}
        {p.level !== undefined && (
          <div>
            <span className="f">How rude should Kivo be?</span>
            <div className="seg" role="group" aria-label="How rude should Kivo be?">
              {LEVELS.map((l, i) => (
                <button key={l} aria-pressed={i === p.level} onClick={() => p.onLevel(i)}>{l}</button>
              ))}
            </div>
          </div>
        )}
        <button className="btn" disabled={p.needName && !p.player.name.trim()} onClick={p.onDone}>{p.done}</button>
      </div>
    </section>
  );
}
