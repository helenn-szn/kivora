import { COURSE, LESSONS, minutesFor, type Lesson } from "@/lib/course.ts";
import { KIVO } from "@/lib/fish.ts";
import { useState } from "react";
import { BOSS, BUILDER, STAGES } from "@/lib/questions.ts";
import { worldStyle } from "@/lib/worlds.ts";
import { FishPic, Icon, Stars } from "./bits.tsx";
import { LevelArt } from "./Scene.tsx";

export type Progress = {
  stars: number[];
  lessons: string[];
  /** The level the player is on, and their next lesson in it. */
  current: number;
  next?: string;
};

type Props = {
  progress: Progress;
  onLesson: (stage: number, lesson: Lesson) => void;
  onBattle: (stage: number) => void;
};

const stageOpen = (p: Progress, stage: number) => stage === 0 || stage === BUILDER || p.stars[stage - 1] > 0;

function lessonOpen(p: Progress, stage: number, i: number) {
  const lessons = COURSE[stage];
  return p.lessons.includes(lessons[i].id) || (stageOpen(p, stage) && (i === 0 || p.lessons.includes(lessons[i - 1].id)));
}

const battleName = (p: Progress, stage: number) =>
  !COURSE[stage].length ? "Fight Kivo" : COURSE[stage].every((l) => p.lessons.includes(l.id)) || p.stars[stage] || !stageOpen(p, stage) ? "Battle Kivo" : "Know this? Skip to the battle";

// How far each step swings left or right.
const SWING = [0, 58, 24, -44, -10, 40];

export function DiveMap({ progress: p, onLesson, onBattle }: Props) {
  return (
    <div className="map">
      {STAGES.map((g, stage) => {
        const open = stageOpen(p, stage);
        return (
          <section className="zone" key={g.name} style={worldStyle(stage)}>
            <header>
              <div>
                <h2>{g.name}</h2>
                <p>{g.about}</p>
              </div>
              <Stars n={p.stars[stage]} />
            </header>
            <ol className="path">
              {COURSE[stage].map((l, i) => {
                const done = p.lessons.includes(l.id);
                const can = lessonOpen(p, stage, i);
                return (
                  <li key={l.id} style={{ "--x": `${SWING[i]}px` } as React.CSSProperties}>
                    <button className={`node ${done ? "done" : p.next === l.id ? "now" : ""}`} disabled={!can} aria-label={`${done ? "Repeat" : can ? "Start" : "Locked:"} ${l.title}`} onClick={() => onLesson(stage, l)}>
                      {done ? <Icon name="tick" color="#157a3e" /> : can ? i + 1 : <Icon name="lock" color="#26336b" />}
                    </button>
                    {l.title}
                  </li>
                );
              })}
              <li style={{ "--x": `${SWING[COURSE[stage].length]}px` } as React.CSSProperties}>
                <button className={`node ${open ? "fight" : ""} ${stage === p.current && !p.next ? "now" : ""}`} disabled={!open} aria-label={`${open ? "" : "Locked: "}${g.name} battle`} onClick={() => onBattle(stage)}>
                  {open ? <FishPic fish={KIVO} /> : <Icon name="lock" color="#26336b" />}
                </button>
                {battleName(p, stage)}
              </li>
            </ol>
          </section>
        );
      })}
    </div>
  );
}

export type OutlineProps = Props & { onCall: (stage: number, lesson: Lesson) => void };

export function Outline({ progress: p, onLesson, onBattle, onCall }: OutlineProps) {
  const total = LESSONS.length;
  const count = LESSONS.filter((l) => p.lessons.includes(l.id)).length;
  const hours = Math.round(LESSONS.reduce((n, l) => n + minutesFor(l), 0) / 30) / 2;
  const [builder, setBuilder] = useState(p.current >= BUILDER);
  const shown = STAGES.map((_, i) => i).filter((i) => (i >= BUILDER) === builder);
  const level = (stage: number) => <Level key={stage} stage={stage} progress={p} onLesson={onLesson} onBattle={onBattle} onCall={onCall} />;
  return (
    <div className="outline">
      <section className="about">
        <div>
          <h2>Course outline</h2>
          <p>From &quot;what&apos;s a blockchain?&quot; to your own app on Sui.</p>
          <p className="mute">{total} lessons, about {hours} hours. Read them, or call Kivo.</p>
        </div>
        <div className="round" role="img" aria-label={`${count} of ${total} lessons done`}>
          <svg viewBox="0 0 80 80" aria-hidden="true">
            <circle cx="40" cy="40" r="33" fill="none" stroke="#fff" strokeWidth="9" />
            <circle cx="40" cy="40" r="33" fill="none" stroke="#15161a" strokeWidth="9" strokeLinecap="round" strokeDasharray={207.3} strokeDashoffset={207.3 * (1 - count / total)} opacity={count ? 1 : 0} />
          </svg>
          <b>{count}/{total}</b>
        </div>
      </section>
      <div className="tabs" role="group" aria-label="Which path?">
        <button aria-pressed={!builder} onClick={() => setBuilder(false)}>Main course</button>
        <button aria-pressed={builder} onClick={() => setBuilder(true)}>Builder path</button>
      </div>
      {builder && <p className="partp">For people who want to read and write the code. It&apos;s open from the start, but do The Shallows first.</p>}
      {shown.map(level)}
      <details className="fold">
        <summary><strong>Dive map</strong><Icon name="down" /></summary>
        <DiveMap progress={p} onLesson={onLesson} onBattle={onBattle} />
      </details>
    </div>
  );
}

function Level({ stage, progress: p, onLesson, onBattle, onCall }: OutlineProps & { stage: number }) {
  const g = STAGES[stage];
  const lessons = COURSE[stage];
  const open = stageOpen(p, stage);
  const state = p.stars[stage] ? "Done" : !open ? "Locked" : lessons.some((l) => p.lessons.includes(l.id)) ? "In progress" : "Open";
  const reading = [...new Map(lessons.map((l) => [l.source, l])).values()];
  return (
    <details className="lvl" style={worldStyle(stage)} open={stage === p.current}>
      <summary>
        <LevelArt stage={stage} />
        <span className="lname">
          <small>{stage === BOSS ? "Boss" : `Level ${stage < BUILDER ? stage + 1 : stage - BUILDER + 1}`}</small>
          <strong>{g.name}</strong>
          <span>{g.about}</span>
        </span>
        <span className="lfoot">
          <span className="chips">{state === "Done" ? <Icon name="tick" /> : state === "Locked" && <Icon name="lock" />}{state}</span>
          <span>{lessons.length ? `${lessons.filter((l) => p.lessons.includes(l.id)).length}/${lessons.length} lessons, ${lessons.reduce((n, l) => n + minutesFor(l), 0)} min` : "5 questions"}</span>
          <Icon name="down" />
        </span>
      </summary>
      <div className="panel">
      <p>{g.overview}</p>
      <ol>
        {lessons.map((l, i) => {
          const done = p.lessons.includes(l.id);
          const can = lessonOpen(p, stage, i);
          return (
            <li key={l.id}>
              <button className="go1" disabled={!can} onClick={() => onLesson(stage, l)}>
                <span className={done ? "num ok" : p.next === l.id ? "num on" : "num"}>{done ? <Icon name="tick" color="#157a3e" /> : can ? i + 1 : <Icon name="lock" color="#7b83a0" />}</span>
                <span><strong>{l.title}</strong><small>{l.goal}</small><small className="meta">{minutesFor(l)} min, {l.quiz.length} quiz questions</small></span>
              </button>
              {can && <button className="phone" aria-label={`Call Kivo about ${l.title}`} onClick={() => onCall(stage, l)}><Icon name="phone" /></button>}
            </li>
          );
        })}
        <li>
          <button className="go1" disabled={!open} onClick={() => onBattle(stage)}>
            <span className="num fish"><FishPic fish={KIVO} /></span>
            <span><strong>{battleName(p, stage)}</strong><small>Five questions, {g.seconds} seconds each</small></span>
          </button>
          {open && <Stars n={p.stars[stage]} />}
        </li>
      </ol>
      {reading.length > 0 && (
        <details className="read">
          <summary>Free reading<Icon name="down" /></summary>
          <ul>
            {reading.map((l) => <li key={l.id}><a href={l.source} target="_blank" rel="noreferrer">{l.title}<small>{new URL(l.source).hostname.replace("www.", "")}</small></a></li>)}
          </ul>
        </details>
      )}
      </div>
    </details>
  );
}
