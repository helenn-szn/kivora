"use client";
import { useState } from "react";
import { randomFish } from "@/lib/fish.ts";
import type { Know } from "@/lib/course.ts";
import { LEVELS } from "@/lib/roasts.ts";
import { Avatar, Icon, type Player } from "./bits.tsx";

type Props = {
  onBack: () => void;
  title: string;
  about: string;
  player: Player;
  onChange: (p: Player) => void;
  level?: number;
  onLevel?: (n: number) => void;
  done: string;
  /** Takes the name. Gives back a message when it can't be used. */
  onDone: (name: string) => Promise<string> | void;
  know?: Know;
  onKnow?: (k: Know) => void;
  mode?: "read" | "call";
  onMode?: (m: "read" | "call") => void;
  children?: React.ReactNode;
  /** Picks an NFT for a picture. Left out where they aren't logged in. */
  nft?: React.ReactNode;
};

/** Crops a picture to a small square, so it fits and carries no hidden details such as location. */
export async function toSquare(file: File): Promise<string> {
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

export function Modes({ mode, onMode }: { mode: "read" | "call"; onMode: (m: "read" | "call") => void }) {
  return (
    <fieldset className="modes">
      <legend className="f">How do you want your lessons?</legend>
      {([["read", "book", "Read", "Short pages, at your own speed"], ["call", "mic", "Live class", "Lofi teaches out loud. Raise your hand any time"]] as const).map(([id, icon, name, about]) => (
        <button key={id} type="button" aria-pressed={mode === id} onClick={() => onMode(id)}><Icon name={icon} /><strong>{name}</strong><small>{about}</small></button>
      ))}
    </fieldset>
  );
}
export function Rude({ level, onLevel }: { level: number; onLevel: (n: number) => void }) {
  return (
    <div>
      <span className="f">How rude should Lofi be?</span>
      <div className="seg" role="group" aria-label="How rude should Lofi be?">
        {LEVELS.map((l, i) => <button key={l} aria-pressed={i === level} onClick={() => onLevel(i)}>{l}</button>)}
      </div>
    </div>
  );
}

export function Editor(p: Props) {
  const [problem, setProblem] = useState("");
  const [name, setName] = useState(p.player.name);
  const [busy, setBusy] = useState(false);
  const finish = async () => {
    setBusy(true);
    setProblem((await p.onDone(name.trim())) ?? "");
    setBusy(false);
  };
  return (
    <section className="mid">
      <div className="card">
        <div className="etop">
          <button className="ico" aria-label="Back" onClick={p.onBack}><Icon name="left" /></button>
          <h1>{p.title}</h1>
        </div>
        <p className="mute">{p.about}</p>
        <div className="me">
          <Avatar player={p.player} big />
          <div>
            <label className="f">
              Name
              <input type="text" maxLength={14} autoComplete="off" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <div className="row">
              <button className="chip" onClick={() => p.onChange({ ...p.player, img: "", fish: randomFish() })}>New face</button>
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
        {problem ? <p className="err" role="alert">{problem}</p> : <p className="mute">Photos stay on this device. Other players see the face you picked.</p>}
        {p.nft}
        {p.know && (
          <div>
            <span className="f">Your level</span>
            <div className="seg" role="group" aria-label="Your level">
              {(["new", "some", "pro"] as const).map((k, i) => <button key={k} aria-pressed={p.know === k} onClick={() => p.onKnow?.(k)}>{["Beginner", "Intermediate", "Expert"][i]}</button>)}
            </div>
          </div>
        )}
        {p.mode && (
          <Modes mode={p.mode} onMode={(m) => p.onMode?.(m)} />
        )}
        {p.level !== undefined && <Rude level={p.level} onLevel={(n) => p.onLevel?.(n)} />}
        <button className="btn" disabled={busy || !name.trim()} onClick={finish}>{busy ? "Saving…" : p.done}</button>
        {p.children}
      </div>
    </section>
  );
}
