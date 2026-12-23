"use client";
import { useState } from "react";
import { lessonsAt, minutesFor, quizSize, type Know, type Lesson } from "@/lib/course.ts";
import { KIVO } from "@/lib/fish.ts";
import { courseOf, stageOpen as isOpen, type Course } from "@/lib/courses.ts";
import { STAGES } from "@/lib/questions.ts";
import { FishPic, Icon, Icon3, Stars } from "./bits.tsx";
import { Pop } from "./Pop.tsx";

export type Progress = {
  stars: number[];
  lessons: string[];
  know: Know;
  /** The lesson anyone can open before putting money down. */
  free?: string;
  /** The level the player is on, and their next lesson in it. */
  current: number;
  next?: string;
};

type Props = {
  progress: Progress;
  onLesson: (stage: number, lesson: Lesson) => void;
  onBattle: (stage: number) => void;
};

const stageOpen = (p: Progress, stage: number) => isOpen(p.stars, stage);

function lessonOpen(p: Progress, stage: number, i: number) {
  const lessons = lessonsAt(stage, p.know);
  return p.lessons.includes(lessons[i].id) || (stageOpen(p, stage) && (i === 0 || p.lessons.includes(lessons[i - 1].id)));
}

const battleName = (p: Progress, stage: number) =>
  !lessonsAt(stage, p.know).length ? "Fight Kivo" : lessonsAt(stage, p.know).every((l) => p.lessons.includes(l.id)) || p.stars[stage] || !stageOpen(p, stage) ? "Battle Kivo" : "Know this? Skip to the battle";

// How far each step swings left or right.
const SWING = [0, 58, 24, -44, -10, 40];

function CourseMap({ course, progress: p, onLesson, onBattle }: Props & { course: Course }) {
  return (
    <div className="map">
      {course.stages.map((stage) => {
        const g = STAGES[stage];
        const open = stageOpen(p, stage);
        return (
          <section className="zone" key={g.name}>
            <header>
              <div>
                <h2>{g.name}</h2>
                <p>{g.about}</p>
              </div>
              <Stars n={p.stars[stage]} />
            </header>
            <ol className="path">
              {lessonsAt(stage, p.know).map((l, i) => {
                const done = p.lessons.includes(l.id);
                const can = lessonOpen(p, stage, i);
                return (
                  <li key={l.id} style={{ "--x": `${SWING[i % SWING.length]}px` } as React.CSSProperties}>
                    <button className={`node ${done ? "done" : p.next === l.id ? "now" : ""}`} disabled={!can} aria-label={`${done ? "Repeat" : can ? "Start" : "Locked:"} ${l.title}`} onClick={() => onLesson(stage, l)}>
                      {done ? <Icon name="tick" color="#157a3e" /> : can ? i + 1 : <Icon name="lock" color="#6b7180" />}
                    </button>
                    {l.title}
                  </li>
                );
              })}
              <li style={{ "--x": `${SWING[lessonsAt(stage, p.know).length]}px` } as React.CSSProperties}>
                <button className={`node ${open ? "fight" : ""} ${stage === p.current && !p.next ? "now" : ""}`} disabled={!open} aria-label={`${open ? "" : "Locked: "}${g.name} battle`} onClick={() => onBattle(stage)}>
                  {open ? <FishPic fish={KIVO} /> : <Icon name="lock" color="#6b7180" />}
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

export function Outline(p: OutlineProps & { course: Course }) {
  return (
    <div className="outline">
      {p.course.stages.map((stage) => <Level key={stage} {...p} stage={stage} />)}
    </div>
  );
}

/** The course as a path, in a window of its own. */
export function MapButton(p: Props & { course: Course }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="mapbtn" onClick={() => setOpen(true)}><Icon name="map" />Course map</button>
      {open && (
        <Pop label={`${p.course.name} map`} className="mapbox" onClose={() => setOpen(false)}>
          <h2>{p.course.name}</h2>
          <CourseMap {...p} />
        </Pop>
      )}
    </>
  );
}

function Level({ stage, progress: p, onLesson, onBattle, onCall }: OutlineProps & { stage: number }) {
  const g = STAGES[stage];
  const lessons = lessonsAt(stage, p.know);
  const open = stageOpen(p, stage);
  const state = p.stars[stage] ? "Done" : !open ? "Locked" : lessons.some((l) => p.lessons.includes(l.id)) ? "In progress" : "Open";
  const reading = [...new Map(lessons.map((l) => [l.source, l])).values()];
  return (
    <details className={`card lvl ${open ? "" : "shut"}`} open={stage === p.current}>
      <summary>
        <span className={state === "Done" ? "num ok" : "num"}>{state === "Done" ? <Icon name="tick" color="#157a3e" /> : courseOf(stage).stages.indexOf(stage) + 1}</span>
        <span>
          <strong>{g.name}</strong>
          <small>{g.about}. {lessons.length ? `${lessons.length} lessons, ${lessons.reduce((n, l) => n + minutesFor(l, p.know), 0)} min` : "5 questions"}</small>
        </span>
        <span className={`chips s${state[0]}`}>{state}</span>
        <Icon name="down" />
      </summary>
      <p>{g.overview}</p>
      <ol>
        {lessons.map((l, i) => {
          const done = p.lessons.includes(l.id);
          const can = lessonOpen(p, stage, i);
          return (
            <li key={l.id}>
              <button className="go1" disabled={!can} onClick={() => onLesson(stage, l)}>
                <span className={done ? "num ok" : p.next === l.id ? "num on" : "num"}>{done ? <Icon name="tick" color="#157a3e" /> : can ? i + 1 : <Icon name="lock" color="#7b83a0" />}</span>
                <span><strong>{l.title}</strong><small>{l.goal}</small>{p.free === l.id && <em className="free">Free preview</em>}<small className="meta">{minutesFor(l, p.know)} min, {quizSize(l, p.know)} quiz questions</small></span>
              </button>
              {can && <button className="phone" aria-label={`Join a live class about ${l.title}`} onClick={() => onCall(stage, l)}><Icon3 name="mic" /></button>}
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
    </details>
  );
}
