import { COURSE, type Lesson } from "@/lib/course.ts";
import { KIVO } from "@/lib/fish.ts";
import { STAGES } from "@/lib/questions.ts";
import { FishPic, Icon, Stars } from "./bits.tsx";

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

const stageOpen = (p: Progress, stage: number) => stage === 0 || p.stars[stage - 1] > 0;

function lessonOpen(p: Progress, stage: number, i: number) {
  const lessons = COURSE[stage];
  return p.lessons.includes(lessons[i].id) || (stageOpen(p, stage) && (i === 0 || p.lessons.includes(lessons[i - 1].id)));
}

const battleName = (p: Progress, stage: number) =>
  !COURSE[stage].length ? "Fight Kivo" : COURSE[stage].every((l) => p.lessons.includes(l.id)) || p.stars[stage] || !stageOpen(p, stage) ? "Battle Kivo" : "Know this? Skip to the battle";

// How far each step swings left or right.
const SWING = [0, 58, 24, -44, -10];

export function DiveMap({ progress: p, onLesson, onBattle }: Props) {
  return (
    <div className="map">
      {STAGES.map((g, stage) => {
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

export function Outline({ progress: p, onLesson, onBattle, onBack }: Props & { onBack: () => void }) {
  const total = COURSE.flat().length;
  const count = COURSE.flat().filter((l) => p.lessons.includes(l.id)).length;
  return (
    <section className="outline">
      <h1>Course outline</h1>
      <p>{count} of {total} lessons done. Each one ends with a short quiz, and each level ends with a battle.</p>
      {STAGES.map((g, stage) => (
        <div className="card" key={g.name}>
          <h2>{g.name}</h2>
          <p>{g.about}</p>
          <ol>
            {COURSE[stage].map((l, i) => {
              const done = p.lessons.includes(l.id);
              const can = lessonOpen(p, stage, i);
              return (
                <li key={l.id}>
                  <button disabled={!can} onClick={() => onLesson(stage, l)}>
                    <span className={done ? "num ok" : "num"}>{done ? <Icon name="tick" color="#157a3e" /> : i + 1}</span>
                    <span><strong>{l.title}</strong><small>{l.goal}</small></span>
                    <span className={can ? "go" : ""}>{done ? "Repeat" : can ? "Start" : "Locked"}</span>
                  </button>
                </li>
              );
            })}
            <li>
              <button disabled={!stageOpen(p, stage)} onClick={() => onBattle(stage)}>
                <span className="num"><FishPic fish={KIVO} /></span>
                <span><strong>{battleName(p, stage)}</strong><small>Five questions, {g.seconds} seconds each</small></span>
                <span className={stageOpen(p, stage) ? "go" : ""}>{stageOpen(p, stage) ? "Fight" : "Locked"}</span>
              </button>
            </li>
          </ol>
        </div>
      ))}
      <button className="btn" onClick={onBack}>Back to the map</button>
    </section>
  );
}
