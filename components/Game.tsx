"use client";
import { useEffect, useState } from "react";
import type { Challenge } from "@/lib/challenge.ts";
import { COURSE, LESSON_XP, PERFECT_XP, type Lesson } from "@/lib/course.ts";
import { COURSES, courseOf, finished, placeIn, type Course } from "@/lib/courses.ts";
import { KIVO } from "@/lib/fish.ts";
import { deal, oneOf, rankFor, rankProgress, score, starsFor, toCards, xpFor, type Answer, type Card } from "@/lib/game.ts";
import { award } from "@/lib/badges.ts";
import { BOSS, STAGES } from "@/lib/questions.ts";
import { RUN_OVER } from "@/lib/roasts.ts";
import { load, meet, playedToday, store, streakNow, type Save } from "@/lib/save.ts";
import { beep } from "@/lib/sound.ts";
import { wakeVoice } from "@/lib/voice.ts";
import { Battle } from "./Battle.tsx";
import { Avatar, FishPic, Icon, Stars, type Player } from "./bits.tsx";
import { Call } from "./Call.tsx";
import { Editor } from "./Editor.tsx";
import { LessonView } from "./LessonView.tsx";
import { Home, type Tab } from "./Home.tsx";
import type { Progress } from "./Path.tsx";
import { Commit, CoursePage, Welcome } from "./Start.tsx";


type Run = { id: number; cards: Card[]; stage?: number; rival?: Challenge };
type View =
  | { at: "map" }
  | { at: "player" }
  | { at: "course"; course: Course }
  | { at: "commit"; course: Course }
  | { at: "lesson"; lesson: Lesson; stage: number; call?: boolean }
  | { at: "learned"; lesson: Lesson; stage: number; perfect: boolean; xp: number; rankUp: string; call?: boolean }
  | { at: "invite"; rival: Challenge }
  | { at: "battle"; run: Run }
  | { at: "result"; run: Run; answers: Answer[]; rankUp: string; line: string };

export function Game({ challenge, brokenLink }: { challenge?: Challenge | null; brokenLink?: boolean }) {
  const [save, setSave] = useState<Save | null>(null);
  const [view, setView] = useState<View>(challenge ? { at: "invite", rival: challenge } : { at: "map" });

  const [tab, setTab] = useState<Tab>("home");

  // The save is only in the browser, so the first drawing waits for it.
  useEffect(() => setSave(load()), []);
  // The braces matter: some browsers return a promise from scrollTo, and React would call it.
  useEffect(() => {
    scrollTo(0, 0);
  }, [view]);
  if (!save) return <main aria-busy="true" />;

  const update = (now: Save) => {
    const s = award(now);
    setSave(s);
    store(s);
  };
  const play = (...notes: number[]) => {
    if (save.sound) beep(...notes);
  };
  const name = save.name.trim() || "You";
  const streak = streakNow(save);

  const begin = (run: Omit<Run, "id">) => {
    play(330, 440);
    setView({ at: "battle", run: { ...run, id: Date.now() } });
  };
  const dive = (stage: number) => begin({ stage, cards: deal(STAGES[stage].questions) });

  const learn = (stage: number, lesson: Lesson, call = false) => {
    if (call) wakeVoice();
    else play(330, 440);
    setView({ at: "lesson", stage, lesson, call });
  };
  const nextIn = (stage: number) => COURSE[stage].find((l) => !save.lessons.includes(l.id));
  /** Goes on with this level: its next lesson, or its battle. A call leads to another call. */
  const goOn = (stage: number, call = false) => {
    const l = nextIn(stage);
    if (l) learn(stage, l, call);
    else dive(stage);
  };
  /** Opens the next thing in a course. The money has to be down first. */
  const go = (c: Course, call: boolean) => {
    if (!save.deposits[c.id]) return setView({ at: "commit", course: c });
    const { stage, lesson } = placeIn(save, c);
    if (lesson) learn(stage, lesson, call);
    else dive(stage);
  };
  /** Runs something in a course, or asks for the commitment if there isn't one. */
  const paid = (stage: number, then: () => void) => {
    const c = courseOf(stage);
    if (save.deposits[c.id]) then();
    else setView({ at: "commit", course: c });
  };
  const progressIn = (c: Course): Progress => {
    const { stage, lesson } = placeIn(save, c);
    return { stars: save.stars, lessons: save.lessons, current: stage, next: lesson?.id };
  };
  const backTo = (stage: number) => () => setView({ at: "course", course: courseOf(stage) });

  function learned(stage: number, lesson: Lesson, perfect: boolean, call?: boolean) {
    const first = !save!.lessons.includes(lesson.id);
    const xp = (first ? LESSON_XP : LESSON_XP / 2) + (perfect ? PERFECT_XP : 0);
    const after = { ...playedToday(save!), xp: save!.xp + xp };
    if (first) after.lessons = [...save!.lessons, lesson.id];
    if (perfect) after.perfect++;
    if (call) after.calls++;
    update(after);
    play(523, 659, 784, 1047);
    const rank = rankFor(after.xp);
    setView({ at: "learned", stage, lesson, perfect, xp, call, rankUp: rank === rankFor(save!.xp) ? "" : rank });
  }

  function finish(run: Run, answers: Answer[]) {
    const s = score(answers);
    const stars = run.stage === undefined ? 0 : starsFor(s);
    const after = { ...playedToday(save!), xp: save!.xp + xpFor(s.points) };
    if (run.stage !== undefined) after.stars = save!.stars.map((n, i) => (i === run.stage ? Math.max(n, stars) : n));
    else {
      after.best = Math.max(save!.best, s.points);
      if (run.rival) {
        after.rivals = meet(save!.rivals, run.rival);
        if (s.points > run.rival.points) after.wins++;
      }
    }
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
      <header className="hud" hidden={!["battle", "result", "learned"].includes(view.at)}>
        <button className="who" aria-label="Edit your player" disabled>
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
        {view.at === "map" && !save.joined && <Welcome onDone={() => update({ ...save, joined: true })} />}
        {view.at === "map" && save.joined && !save.ready && (
          <Editor title="Who's asking?" about="This is how Kivo and your friends will see you." player={save} onChange={setPlayer} mode={save.mode} onMode={(mode) => update({ ...save, mode })} level={save.level} onLevel={(level) => update({ ...save, level })} needName done="Continue" onDone={() => update({ ...save, ready: true })} />
        )}
        {view.at === "map" && save.joined && save.ready && (
          <Home
            tab={tab}
            onTab={(t) => {
              setTab(t);
              scrollTo(0, 0);
            }}
            save={save}
            brokenLink={brokenLink}
            onCourse={(course) => setView({ at: "course", course })}
            onGo={go}
            onBattle={() => begin({ cards: deal() })}
            onPlayer={() => setView({ at: "player" })}
            onSound={() => update({ ...save, sound: !save.sound })}
          />
        )}
        {view.at === "course" && (
          <CoursePage
            course={view.course}
            save={save}
            outline={{
              progress: progressIn(view.course),
              onLesson: (stage, l) => paid(stage, () => learn(stage, l)),
              onBattle: (stage) => paid(stage, () => dive(stage)),
              onCall: (stage, l) => paid(stage, () => learn(stage, l, true)),
            }}
            onBack={() => setView({ at: "map" })}
            onCommit={() => setView({ at: "commit", course: view.course })}
            onGo={() => go(view.course, save.mode === "call")}
          />
        )}
        {view.at === "commit" && (
          <Commit
            course={view.course}
            onBack={() => setView({ at: "course", course: view.course })}
            onPay={() => {
              const { id } = view.course;
              update({ ...save, course: id, deposits: { ...save.deposits, [id]: new Date().toISOString() } });
              play(440, 660, 880);
              setTab("home");
              setView({ at: "map" });
            }}
          />
        )}
        {view.at === "lesson" && view.call && (
          <Call key={view.lesson.id} lesson={view.lesson} level={save.level} voice={save.voice} onVoice={(voice) => update({ ...save, voice })} play={play} onLeave={backTo(view.stage)} onDone={(perfect) => learned(view.stage, view.lesson, perfect, true)} />
        )}
        {view.at === "lesson" && !view.call && (
          <LessonView key={view.lesson.id} lesson={view.lesson} level={save.level} play={play} onLeave={backTo(view.stage)} onDone={(perfect) => learned(view.stage, view.lesson, perfect)} />
        )}
        {view.at === "learned" && (
          <section className="mid res">
            <div className="card">
              <div className="rfish"><FishPic fish={KIVO} mood="smug" /></div>
              <h1>{view.perfect ? "Perfect lesson" : "Lesson complete"}</h1>
              <p>{view.perfect ? "Not one mistake. I feel sick." : "You got there. Eventually."}{view.rankUp ? ` You're now a ${view.rankUp}!` : ""}</p>
              <div className="tot two">
                <div><b>+{view.xp}</b>XP</div>
                <div><b>{COURSE[view.stage].filter((l) => save.lessons.includes(l.id)).length}/{COURSE[view.stage].length}</b>lessons in {STAGES[view.stage].name}</div>
              </div>
              <button className="btn" onClick={() => goOn(view.stage, view.call)}>{nextIn(view.stage) ? `Next${view.call ? " call" : ""}: ${nextIn(view.stage)!.title}` : `Battle: ${STAGES[view.stage].name}`}</button>
              <button className="btn alt" onClick={backTo(view.stage)}>Back to the course</button>
            </div>
          </section>
        )}
        {view.at === "player" && (
          <Editor title="Your player" about="This is you in every battle." player={save} onChange={setPlayer} mode={save.mode} onMode={(mode) => update({ ...save, mode })} level={save.level} onLevel={(level) => update({ ...save, level })} done="Done" onDone={() => setView({ at: "map" })} />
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
          <Result view={view} save={save} onMap={view.run.stage === undefined ? () => setView({ at: "map" }) : backTo(view.run.stage)} onDive={dive} onNext={goOn} onDuel={() => begin({ cards: deal() })} />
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
  onNext: (stage: number) => void;
  onDuel: () => void;
};

function Result({ view, save, onMap, onDive, onNext, onDuel }: ResultProps) {
  const { run, answers, rankUp, line } = view;
  const s = score(answers);
  const promoted = rankUp ? ` You're now a ${rankUp}!` : "";

  if (run.stage !== undefined) {
    const stage = run.stage;
    const stars = starsFor(s);
    const course = courseOf(stage);
    const ends = stage === course.stages[course.stages.length - 1];
    const all = finished(save, course);
    return (
      <section className="mid res">
        <div className="card">
          <Stars n={stars} />
          <h1>{!stars ? "Kivo wins" : stage === BOSS ? "You beat Kivo!" : all ? "Course finished" : "Level cleared"}</h1>
          <div className="rfish"><FishPic fish={KIVO} mood={stars ? "flat" : "smug"} /></div>
          <p>{line}{promoted}</p>
          {all && save.deposits[course.id] && <p className="earned">You kept your word. Your $20 comes back.</p>}
          <div className="tot">
            <div><b>{s.right}/5</b>right</div>
            <div><b>x{s.best}</b>best combo</div>
            <div><b>+{xpFor(s.points)}</b>XP</div>
          </div>
          <button className="btn" onClick={() => (!stars ? onDive(stage) : ends ? onDuel() : onNext(stage + 1))}>
            {!stars ? "Try again" : ends ? "Battle a friend" : "Next level"}
          </button>
          <button className="btn alt" onClick={onMap}>Back to the course</button>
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
        <button className="btn alt" onClick={onMap}>{rival ? "Learn Sui with Kivo" : "Back home"}</button>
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
