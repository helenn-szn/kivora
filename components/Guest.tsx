"use client";
import { useState } from "react";
import { keepGuest } from "@/lib/account.ts";
import { cleanCode } from "@/lib/contest.ts";
import { FACES, randomFish, type Fish } from "@/lib/fish.ts";
import { Avatar, Brand, Icon, Teacher, follow } from "./bits.tsx";
import { same, sixFish } from "./Start.tsx";

/** Into a contest with only a name and a face. Nobody signs up to play one. */
export function Guest({ code, face, problem, onPlay, onForm }: { /** Empty when they still have to type it. */ code: string; /** The face they have until they pick one. */ face: Fish; problem: string; onPlay: (name: string, code: string, face: Fish) => Promise<string>; onForm: () => void }) {
  const [name, setName] = useState("");
  const [faces, setFaces] = useState(() => sixFish(face));
  const [mine, setMine] = useState(face);
  const [typed, setTyped] = useState("");
  const [said, setSaid] = useState("");
  const [busy, setBusy] = useState(false);
  const wrong = said || problem;
  const line = wrong ? "Well, that went badly." : name.trim() ? `${name.trim()}. I'll remember that.` : "Name. Quickly.";
  return (
    <section className="welcome door" onPointerMove={follow}>
      <div className="greet">
        <div className="wtop"><a className="ico" aria-label="Kivora's front page" href="/"><Icon name="left" /></a><Brand /></div>
        <p className="bub">{line}</p>
        <div className="dkivo"><Teacher mood={wrong ? "shout" : "smug"} /></div>
      </div>
      <div className="panel">
        <div className="dform">
          <div>
            <h1>Join the contest</h1>
            <p className="mute">Pick a name and a face, and play. You only need an account to claim a prize.</p>
          </div>
          <form
            className="wform"
            onSubmit={async (e) => {
              e.preventDefault();
              const at = code || cleanCode(typed);
              if (!at) return setSaid("A contest code has 6 letters and numbers. Check it and try again.");
              setBusy(true);
              const no = await onPlay(name.trim(), at, mine);
              setSaid(no);
              if (no) setBusy(false);
            }}
          >
            {!code && <label>Contest code<input type="text" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="6 letters and numbers" autoCapitalize="characters" autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={80} required /></label>}
            <label>Your name<input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Shown on the scoreboard" autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={14} required /></label>
            <fieldset className="faces pickface">
              <legend className="f">Your face</legend>
              {faces.map((f, i) => (
                <button key={i} type="button" aria-label={FACES[f.c]} aria-pressed={same(f, mine)} onClick={() => setMine(f)}><Avatar player={{ name: "", img: "", fish: f }} /></button>
              ))}
              <button type="button" className="tool" aria-label="Show more faces" onClick={() => { const six = sixFish(randomFish()); setFaces(six); setMine(six[0]); }}><Icon name="again" /><small>More</small></button>
            </fieldset>
            {wrong && <p className="said" role="alert">{wrong}</p>}
            <button className="btn" disabled={busy || !name.trim()}>{busy ? "Getting your seat…" : "Join"}</button>
          </form>
          <div className="dfoot"><p>Already have an account? <button onClick={onForm}>Log in</button></p></div>
        </div>
      </div>
    </section>
  );
}

/** Where a guest makes an account, to claim a prize or keep their player. */
export function Keep({ title, about }: { title: string; about: string }) {
  const [said, setSaid] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="wform keep"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setBusy(true);
        setSaid(await keepGuest(String(f.get("email")).trim(), String(f.get("password"))));
        setBusy(false);
      }}
    >
      <div><h2>{title}</h2><p className="mute">{about}</p></div>
      <label>Email<input type="email" name="email" placeholder="you@example.com" autoComplete="email" required /></label>
      <label>Password<input type="password" name="password" placeholder="8 characters or more" autoComplete="new-password" minLength={8} maxLength={72} required /></label>
      {said && <p className="err" role="alert">{said}</p>}
      <button className="btn" disabled={busy}>{busy ? "Creating it…" : "Create account"}</button>
    </form>
  );
}
