"use client";
import { useEffect, useState } from "react";
import type { Challenge } from "@/lib/challenge.ts";
import { KIVO } from "@/lib/fish.ts";
import { deal, oneOf, rankFor, rankProgress, score, starsFor, toCards, xpFor, type Answer, type Card } from "@/lib/game.ts";
import { STAGES } from "@/lib/questions.ts";
import { RUN_OVER } from "@/lib/roasts.ts";
import { load, playedToday, store, streakNow, type Save } from "@/lib/save.ts";
import { beep } from "@/lib/sound.ts";
import { Battle } from "./Battle.tsx";
import { Avatar, FishPic, Icon, Stars, type Player } from "./bits.tsx";
import { Editor } from "./Editor.tsx";

const BOSS = STAGES.length - 1;

type Run = { id: number; cards: Card[]; stage?: number; rival?: Challenge };
type View =
  | { at: "map" }
  | { at: "player" }
  | { at: "invite"; rival: Challenge }
  | { at: "battle"; run: Run }
  | { at: "result"; run: Run; answers: Answer[]; rankUp: string; line: string };

export function Game({ challenge, brokenLink }: { challenge?: Challenge | null; brokenLink?: boolean }) {
  const [save, setSave] = useState<Save | null>(null);
  const [view, setView] = useState<View>(challenge ? { at: "invite", rival: challenge } : { at: "map" });

  // The save is only in the browser, so the first drawing waits for it.
  useEffect(() => setSave(load()), []);
  // The braces matter: some browsers return a promise from scrollTo, and React would call it.
  useEffect(() => {
    scrollTo(0, 0);
  }, [view]);
  if (!save) return <main aria-busy="true" />;

  const update = (s: Save) => {
    setSave(s);
    store(s);
  };
  const play = (...notes: number[]) => {
    if (save.sound) beep(...notes);
  };
  const isOpen = (i: number) => i === 0 || save.stars[i - 1] > 0;
  const firstNew = save.stars.findIndex((n) => !n);
  const current = firstNew < 0 ? BOSS : firstNew;
  const name = save.name.trim() || "You";
  const streak = streakNow(save);

  const begin = (run: Omit<Run, "id">) => {
    play(330, 440);
    setView({ at: "battle", run: { ...run, id: Date.now() } });
  };
  const dive = (stage: number) => begin({ stage, cards: deal(STAGES[stage].questions) });

  function finish(run: Run, answers: Answer[]) {
    const s = score(answers);
    const stars = run.stage === undefined ? 0 : starsFor(s);
    const after = { ...playedToday(save!), xp: save!.xp + xpFor(s.points) };
    if (run.stage !== undefined) after.stars = save!.stars.map((n, i) => (i === run.stage ? Math.max(n, stars) : n));
    update(after);
    const rank = rankFor(after.xp);
    if (run.stage === undefined || stars) play(523, 659, 784, 1047);
    else play(300, 220, 150);
    setView({
      at: "result",
      run,
      answers,
      rankUp: rank === rankFor(save!.xp) ? "" : rank,
      line: RUN_OVER[save!.level][s.right === 5 ? 2 : s.right > 2 ? 1 : 0],
    });
  }

  const setPlayer = (p: Player) => update({ ...save, ...p });

  return (
    <>
      <header className="hud">
        <button className="who" aria-label="Edit your player" disabled={view.at !== "map"} onClick={() => setView({ at: "player" })}>
          <Avatar player={save} />
          <span>
            {name} <small>{rankFor(save.xp)}</small>
            <span className="xp"><i style={{ width: `${rankProgress(save.xp)}%` }} /></span>
          </span>
        </button>
        <span className="pill"><Icon name="flame" color="#ffd33d" />{streak} {streak === 1 ? "day" : "days"}</span>
        <button className="ico" aria-label={save.sound ? "Turn sound off" : "Turn sound on"} onClick={() => update({ ...save, sound: !save.sound })}>
          <Icon name={save.sound ? "soundOn" : "soundOff"} />
        </button>
      </header>
      <main>
        {view.at === "map" && (
          <section className="home">
            <div className="lob">
              <h1>Dive in. Learn Sui.</h1>
              <div className="bubble">
                {brokenLink
                  ? "That battle link is broken. Or somebody tried to cheat. I respect it."
                  : save.stars[BOSS] ? "You beat me. Don't tell anyone." : save.xp ? "Oh. You again." : "I'm Kivo. I live at the bottom, and you won't reach me."}
              </div>
              <div className="fishy bob"><FishPic fish={KIVO} mood={save.stars[BOSS] ? "smug" : "flat"} /></div>
              <div className="two">
                <button className="btn" onClick={() => dive(current)}>{save.stars[BOSS] ? "Dive again" : `Dive to level ${current + 1}`}</button>
                <button className="btn alt" onClick={() => begin({ cards: deal() })}>Battle a friend</button>
              </div>
            </div>
            <div className="map" aria-label="Dive map">
              {STAGES.map((g, i) => (
                <div className="zone" key={g.name}>
                  <button className={isOpen(i) && i === current ? "node now" : "node"} disabled={!isOpen(i)} aria-label={`${isOpen(i) ? "Play" : "Locked:"} ${g.name}`} onClick={() => dive(i)}>
                    {isOpen(i) ? i + 1 : <Icon name="lock" color="#26336b" />}
                  </button>
                  <div>
                    <h2>{g.name}</h2>
                    <p>{g.about}</p>
                    <Stars n={save.stars[i]} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
        {view.at === "player" && (
          <Editor title="Your player" about="This is you in every battle." player={save} onChange={setPlayer} level={save.level} onLevel={(level) => update({ ...save, level })} done="Done" onDone={() => setView({ at: "map" })} />
        )}
        {view.at === "invite" && (
          <Editor
            title={`${view.rival.name} scored ${view.rival.points}. Beat it.`}
            about="Same five questions about Sui, ten seconds each. No sign-up."
            player={save}
            onChange={setPlayer}
            level={save.level}
            onLevel={(level) => update({ ...save, level })}
            done="Start the battle"
            onDone={() => begin({ cards: toCards(view.rival.questions), rival: view.rival })}
          />
        )}
        {view.at === "battle" && (
          <Battle
            key={view.run.id}
            cards={view.run.cards}
            seconds={view.run.stage === undefined ? 10 : STAGES[view.run.stage].seconds}
            player={save}
            playerName={name}
            hearts={view.run.stage !== undefined}
            underName={view.run.rival ? `${view.run.rival.points} to beat` : "Set the score"}
            hello={view.run.stage === BOSS ? "So you made it. Seven seconds. No mercy." : oneOf(["Go on, then. Impress me.", "This should be short."])}
            level={save.level}
            play={play}
            onDone={(answers) => finish(view.run, answers)}
          />
        )}
        {view.at === "result" && (
          <Result view={view} save={save} onMap={() => setView({ at: "map" })} onDive={dive} onDuel={() => begin({ cards: deal() })} />
        )}
      </main>
    </>
  );
}

type ResultProps = {
  view: Extract<View, { at: "result" }>;
  save: Save;
  onMap: () => void;
  onDive: (stage: number) => void;
  onDuel: () => void;
};

function Result({ view, save, onMap, onDive, onDuel }: ResultProps) {
  const { run, answers, rankUp, line } = view;
  const s = score(answers);
  const promoted = rankUp ? ` You're now a ${rankUp}!` : "";

  if (run.stage !== undefined) {
    const stage = run.stage;
    const stars = starsFor(s);
    return (
      <section className="mid res">
        <div className="card">
          <Stars n={stars} />
          <h1>{!stars ? "Kivo wins" : stage === BOSS ? "You beat Kivo!" : "Level cleared"}</h1>
          <div className="rfish"><FishPic fish={KIVO} mood={stars ? "flat" : "smug"} /></div>
          <p>{line}{promoted}</p>
          <div className="tot">
            <div><b>{s.right}/5</b>right</div>
            <div><b>x{s.best}</b>best combo</div>
            <div><b>+{xpFor(s.points)}</b>XP</div>
          </div>
          <button className="btn" onClick={() => (!stars ? onDive(stage) : stage < BOSS ? onDive(stage + 1) : onDuel())}>
            {!stars ? "Try again" : stage < BOSS ? "Dive deeper" : "Battle a friend"}
          </button>
          <button className="btn alt" onClick={onMap}>Back to the map</button>
        </div>
      </section>
    );
  }

  const rival = run.rival;
  const won = rival && s.points > rival.points;
  return (
    <section className="mid res">
      <div className="card">
        <h1>{!rival ? `You scored ${s.points}` : s.points === rival.points ? "A draw. How boring." : won ? `You beat ${rival.name}` : `${rival.name} wins`}</h1>
        {rival ? (
          <div className="duo">
            <div className={s.points > rival.points ? "win" : ""}>
              <Avatar player={save} />{save.name.trim() || "You"}<b>{s.points}</b>{s.right} of 5 right
            </div>
            <div className={rival.points > s.points ? "win" : ""}>
              <Avatar player={{ name: rival.name, img: "", fish: rival.fish }} />{rival.name}<b>{rival.points}</b>{rival.right} of 5 right
            </div>
          </div>
        ) : (
          <div className="rfish"><FishPic fish={KIVO} mood="smug" /></div>
        )}
        <p>{line}{promoted}</p>
        <Share run={run} answers={answers} save={save} points={s.points} rival={rival} />
        <button className="btn alt" onClick={onMap}>{rival ? "Learn Sui with Kivo" : "Back to the map"}</button>
      </div>
    </section>
  );
}

/** Asks the server for a signed battle link, then offers ways to send it. */
function Share({ run, answers, save, points, rival }: { run: Run; answers: Answer[]; save: Save; points: number; rival?: Challenge }) {
  const [link, setLink] = useState("");
  const [state, setState] = useState<"making" | "ready" | "copied" | "failed">("making");
  const [attempt, setAttempt] = useState(0);
  const { name, fish } = save;

  useEffect(() => {
    let live = true;
    setState("making");
    fetch("/api/challenge", {
      method: "POST",
      body: JSON.stringify({ questions: run.cards.map((c) => c.q), answers, name, fish }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { path: string }) => {
        if (!live) return;
        setLink(location.origin + d.path);
        setState("ready");
      })
      .catch(() => live && setState("failed"));
    return () => {
      live = false;
    };
  }, [run, answers, name, fish, attempt]);

  if (state === "failed")
    return (
      <div className="stack">
        <p className="err">We couldn&apos;t make your battle link.</p>
        <button className="btn" onClick={() => setAttempt(attempt + 1)}>Try again</button>
      </div>
    );
  if (state === "making") return <p className="mute">Making your battle link…</p>;

  const text = rival
    ? points > rival.points
      ? `I just beat ${rival.name} on Kivora with ${points} points, and the pufferfish still insulted me. Your turn.`
      : `${rival.name} beat me on Kivora and a pufferfish laughed about it. Somebody avenge me.`
    : `I scored ${points} on Kivora while a rude pufferfish insulted me. Same five questions about Sui. Beat me.`;
  return (
    <div className="stack">
      <a className="btn" target="_blank" rel="noreferrer" href={`https://x.com/intent/post?${new URLSearchParams({ text, url: link })}`}>Challenge friends on X</a>
      <button
        className="btn alt"
        onClick={() => navigator.clipboard.writeText(link).then(() => setState("copied"), () => setState("ready"))}
      >
        {state === "copied" ? "Link copied" : "Copy battle link"}
      </button>
    </div>
  );
}
