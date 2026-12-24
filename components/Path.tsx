"use client";
import { useEffect, useRef, useState } from "react";
import { lessonsAt, minutesFor, type Know, type Lesson } from "@/lib/course.ts";
import { KIVO } from "@/lib/fish.ts";
import { stageOpen as isOpen, type Course } from "@/lib/courses.ts";
import { STAGES } from "@/lib/questions.ts";
import { TASK_XP, taskIn, type Task } from "@/lib/tasks.ts";
import { FishPic, Icon, Icon3, Stars } from "./bits.tsx";
import { Pic, type PicName } from "./Pics.tsx";
import { Pop } from "./Pop.tsx";
import { Scene } from "./Picture.tsx";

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

/** The drawing on each lesson's stop. */
const STOPS: Record<string, PicName> = {
  blockchain: "chain", "what-is-sui": "coin", objects: "box", agreement: "vote",
  wallets: "wallet", zklogin: "google", gas: "bolt", networks: "globe", ptbs: "list",
  blobs: "film", pieces: "boxes", "storage-time": "calendar", public: "eye", locking: "lock", "key-servers": "servers", rules: "pen",
  staking: "coins", deepbook: "swap", combining: "phone",
  "move-first": "code", "move-abilities": "key", "move-functions": "eye", "move-moving": "mail",
  "move-checks": "shield", "move-caps": "crown", "move-testing": "search", "move-publish": "up",
  "camp-paris": "mic", "camp-paris-build": "wallet", "camp-paris-people": "sword", "camp-dubai": "boxes", "camp-dubai-tools": "halfkeys", "camp-dubai-people": "console",
  "camp-singapore": "people", "camp-agents": "robot", "camp-dollars": "usd", "camp-bitcoin": "btc", "camp-speed": "bolt", "camp-talks": "chat",
  "safe-scams": "thief", "safe-sign": "pen", "safe-hack": "badcode", "nft-what": "photo", "nft-kiosk": "shop", "nft-soul": "proof",
  "agents-what": "robot", "agents-limits": "shield", "agents-proof": "list",
};

function CourseMap({ course, progress: p, onLesson, onBattle }: Props & { course: Course }) {
  const here = useRef<HTMLLIElement>(null);
  useEffect(() => here.current?.scrollIntoView({ block: "nearest" }), []);
  return (
    <div className="map">
      {course.stages.map((stage) => {
        const g = STAGES[stage];
        const open = stageOpen(p, stage);
        const lessons = lessonsAt(stage, p.know);
        const fight = !open ? "off" : p.stars[stage] ? "done" : stage === p.current && !p.next ? "now" : "";
        return (
          <section key={g.name}>
            <header><h3>{g.name}</h3><Stars n={p.stars[stage]} /></header>
            <ol className="stops">
              {lessons.map((l, i) => {
                const done = p.lessons.includes(l.id);
                const can = lessonOpen(p, stage, i);
                const now = p.next === l.id;
                return (
                  <li key={l.id} ref={now ? here : undefined} className={done ? "done" : now ? "now" : can ? "" : "off"}>
                    <button disabled={!can} aria-label={`${done ? "Repeat" : can ? "Start" : "Locked:"} ${l.title}`} onClick={() => onLesson(stage, l)}>
                      <i>{done ? <Icon name="tick" /> : i + 1}</i>
                      <span><strong>{l.title}</strong><small>{done ? "Done" : now ? "You're here" : `${minutesFor(l, p.know)} min`}</small></span>
                      <Pic name={STOPS[l.id] ?? "book"} />
                    </button>
                  </li>
                );
              })}
              <li className={`fight ${fight}`}>
                <button disabled={!open} aria-label={`${open ? "" : "Locked: "}${g.name} battle`} onClick={() => onBattle(stage)}>
                  <i>{fight === "done" ? <Icon name="tick" /> : <Icon name="bolt" />}</i>
                  <span><strong>{battleName(p, stage)}</strong><small>Five questions, {g.seconds} seconds each</small></span>
                  <span className="kivo"><FishPic fish={KIVO} mood="smug" /></span>
                </button>
              </li>
            </ol>
          </section>
        );
      })}
    </div>
  );
}

export type OutlineProps = Props & { onCall: (stage: number, lesson: Lesson) => void; /** Real tasks, and which are done. */ onTask: (t: Task) => void; did: Record<string, string> };

/** A course, one level at a time, so the page stays short. */
export function Outline(p: OutlineProps & { course: Course }) {
  const { stages } = p.course;
  const [stage, setStage] = useState(stages.includes(p.progress.current) ? p.progress.current : stages[0]);
  return (
    <div className={`outline tint-${p.course.id}`}>
      <div className="ltabs">
        {stages.length > 1 ? (
          <div className="tabs" role="group" aria-label="Levels">
            {stages.map((s, i) => <button key={s} aria-pressed={s === stage} onClick={() => setStage(s)}>{!stageOpen(p.progress, s) ? <Icon name="lock" /> : p.progress.stars[s] ? <Icon name="tick" /> : <b>{i + 1}</b>}<span>{STAGES[s].name}</span></button>)}
          </div>
        ) : <h2>{STAGES[stage].name}</h2>}
        <MapButton {...p} />
      </div>
      <Level key={stage} {...p} stage={stage} />
    </div>
  );
}

/** The course as a path, in a window of its own. */
export function MapButton(p: Props & { course: Course }) {
  const [open, setOpen] = useState(false);
  const all = p.course.stages.flatMap((s) => lessonsAt(s, p.progress.know));
  const did = all.filter((l) => p.progress.lessons.includes(l.id)).length;
  return (
    <>
      <button className="mapbtn" onClick={() => setOpen(true)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="6" cy="18.500" r="2.700" /><circle cx="18" cy="5.500" r="2.700" /><path d="M9 18.500h6.500a3.250 3.250 0 0 0 0-6.500h-7a3.250 3.250 0 0 1 0-6.500H15" /></svg><span>Map</span></button>
      {open && (
        <Pop label={`${p.course.name} map`} className={`mapbox lk-${p.course.id}`} onClose={() => setOpen(false)}>
          <div className="mtop">
            <h2>{p.course.name}</h2>
            <p>{did} of {all.length} lessons done</p>
            <span className="mbar" aria-hidden="true"><i style={{ width: `${(did / all.length) * 100}%` }} /></span>
          </div>
          <CourseMap {...p} />
        </Pop>
      )}
    </>
  );
}

/** One level: the lesson to do next, the rest as a short list, something to do for real, and the battle. */
function Level({ course, stage, progress: p, onLesson, onBattle, onCall, onTask, did }: OutlineProps & { course: Course; stage: number }) {
  const g = STAGES[stage];
  const lessons = lessonsAt(stage, p.know);
  const open = stageOpen(p, stage);
  const reading = [...new Map(lessons.map((l) => [l.source, l])).values()];
  const task = taskIn(stage);
  const before = course.stages[course.stages.indexOf(stage) - 1];
  const next = lessons.find((l) => l.id === p.next);
  return (
    <section className={`level ${next ? "" : "flat"}`} aria-label={g.name}>
      {!open && before !== undefined && <p className="shutline"><Icon name="lock" />Win the {STAGES[before].name} battle to open this level.</p>}
      {next && (
        <div className="upnext">
          <span className="thumb"><Scene name={next.picture} /></span>
          <div>
            <em>{p.free === next.id && !p.lessons.includes(next.id) ? "Free lesson" : "Up next"}, {minutesFor(next, p.know)} min</em>
            <h3>{next.title}</h3>
            <p>{next.goal}</p>
            <div className="ego">
              <button className="btn" onClick={() => onCall(stage, next)}><Icon name="mic" />Live class</button>
              <button className="btn alt" onClick={() => onLesson(stage, next)}><Icon name="book" />Read it</button>
            </div>
          </div>
        </div>
      )}
      {lessons.length > 0 && (
        <ol className="eps">
          {lessons.map((l, i) => {
            const seen = p.lessons.includes(l.id);
            const can = lessonOpen(p, stage, i);
            return (
              <li key={l.id} className={`ep ${l === next ? "now" : seen ? "seen1" : can ? "" : "off"}`}>
                <button className="eopen" disabled={!can} onClick={() => onLesson(stage, l)} aria-label={`${seen ? "Read again" : can ? "Read" : "Locked"}: ${l.title}`}>
                  <span className="thumb"><Scene name={l.picture} /></span>
                  <span className="etext"><strong>{l.title}</strong><small>{minutesFor(l, p.know)} min</small></span>
                </button>
                {seen ? <button className="phone" aria-label={`Join a live class about ${l.title}`} onClick={() => onCall(stage, l)}><Icon3 name="mic" /></button> : null}
                <i className="enum">{seen ? <Icon name="tick" /> : can ? i + 1 : <Icon name="lock" />}</i>
              </li>
            );
          })}
        </ol>
      )}
      <div className="ends">
        {task && (
          <button className="real" disabled={!open} onClick={() => onTask(task)}>
            <Icon3 name={task.icon} />
            <span><em>{did[task.id] ? "Done for real" : "Do it for real"}</em><strong>{task.title}</strong></span>
            {did[task.id] ? <Icon name="tick" /> : <b>+{TASK_XP} XP</b>}
          </button>
        )}
        <button className="vsbar" disabled={!open} onClick={() => onBattle(stage)}>
          <span className="kivo"><FishPic fish={KIVO} mood={p.stars[stage] ? "smug" : "flat"} /></span>
          <span><strong>{battleName(p, stage)}</strong><small>Five questions, {g.seconds} seconds each</small></span>
          {open ? <Stars n={p.stars[stage]} /> : <Icon name="lock" />}
        </button>
      </div>
      {reading.length > 0 && (
        <details className="read">
          <summary>Free reading<Icon name="down" /></summary>
          <ul>
            {reading.map((l) => <li key={l.id}><a href={l.source} target="_blank" rel="noreferrer">{l.title}<small>{new URL(l.source).hostname.replace("www.", "")}</small></a></li>)}
          </ul>
        </details>
      )}
    </section>
  );
}
