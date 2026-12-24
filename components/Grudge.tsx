"use client";
import { useEffect, useRef, useState } from "react";
import { LESSONS } from "@/lib/course.ts";
import type { Miss } from "@/lib/kivo.ts";
import { oneOf } from "@/lib/game.ts";
import { AGAIN, SETTLED } from "@/lib/roasts.ts";
import { Icon, PostOnX, Teacher } from "./bits.tsx";
import { ExerciseView } from "./Exercises.tsx";

const lessonOf = (m: Miss) => LESSONS.find((l) => l.id === m.l);
const real = (missed: Miss[]) => missed.filter((m) => lessonOf(m)?.quiz[m.q]);
/** How many he brings up in one go. */
const AT_ONCE = 5;

/** On the home page: the quiz questions they got wrong, in his words. It's gone once they're all settled. */
export function GrudgeCard({ missed, onSettle }: { missed: Miss[]; onSettle: () => void }) {
  const list = real(missed);
  if (!list.length) return null;
  return (
    <section className="card grudge">
      <header><span className="kivo"><Teacher mood="smug" /></span><div><h2>Lofi&apos;s grudge list</h2><p>{list.length === 1 ? "You got one question wrong. He wrote it down." : `You got ${list.length} questions wrong. He wrote them all down.`}</p></div></header>
      <ul>{list.slice(0, 2).map((m) => <li key={m.l + m.q}><small>{lessonOf(m)!.title}</small>{lessonOf(m)!.quiz[m.q].ask}</li>)}</ul>
      <button className="btn" onClick={onSettle}>Settle {list.length === 1 ? "it" : list.length > AT_ONCE ? `${AT_ONCE} of them` : "them"}</button>
    </section>
  );
}

type Props = { missed: Miss[]; level: number; play: (...notes: number[]) => void; onMiss: (m: Miss) => void; onFixed: (m: Miss) => void; onDone: () => void };
/** Their old mistakes, one more time. Right on the first try takes a question off his list. */
export function Grudge({ missed, level, play, onMiss, onFixed, onDone }: Props) {
  const [list] = useState(() => real(missed).slice(0, AT_ONCE));
  const [at, setAt] = useState(0);
  const [won, setWon] = useState(0);
  const [slip, setSlip] = useState(false);
  const [reply, setReply] = useState<{ right: boolean; line: string } | null>(null);
  const next = useRef<HTMLButtonElement>(null);
  const top = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!reply) return;
    next.current?.focus({ preventScroll: true });
    next.current?.scrollIntoView({ block: "nearest" });
  }, [reply]);
  useEffect(() => {
    top.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [at]);

  const m = list[at];
  if (!m) {
    const all = won === list.length;
    const line = SETTLED[level][all ? 1 : 0];
    return (
      <section className="mid res">
        <div className="card">
          <div className="rfish"><Teacher mood={all ? "flat" : "smug"} /></div>
          <h1 ref={top} tabIndex={-1}>{won} of {list.length} settled</h1>
          <p className="verdict">{line}</p>
          <button className="btn" onClick={onDone}><Icon name="home" />Back home</button>
          <PostOnX text={`I settled ${won} of ${list.length} old mistakes with Lofi the Yeti, my Sui teacher. He said: “${line}”`} />
        </div>
      </section>
    );
  }
  const lesson = lessonOf(m)!;
  const ex = lesson.quiz[m.q];
  return (
    <section className="lesson">
      <div className="ltop">
        <button className="ico" aria-label="Leave" onClick={onDone}><Icon name="close" /></button>
        <div className="prog" role="progressbar" aria-label="Progress" aria-valuemin={0} aria-valuemax={list.length} aria-valuenow={at}><i style={{ width: `${((at + (reply ? 1 : 0)) / list.length) * 100}%` }} /></div>
      </div>
      <div className="card" key={at}>
        <p className="turned old">You got this wrong in “{lesson.title}”</p>
        <h2 className="q" ref={top} tabIndex={-1}>{ex.ask}</h2>
        <ExerciseView
          ex={ex}
          done={!!reply}
          onSlip={() => { setSlip(true); play(220, 155); }}
          onDone={(right) => {
            const clean = right && !slip;
            if (clean) { setWon(won + 1); onFixed(m); play(440, 554, 659); }
            else { onMiss(m); play(220, 155); }
            setReply({ right: clean, line: clean ? oneOf(["Fine. Crossed out.", "That one's settled. I'll miss it."]) : right ? "You guessed your way there. It stays on the list." : AGAIN[level] });
          }}
        />
      </div>
      {reply && (
        <div className={`reply ${reply.right ? "good" : "bad"}`}>
          <div><Teacher mood={reply.right ? "smug" : "shout"} /></div>
          <div aria-live="polite"><strong>{reply.line}</strong><p>{ex.why}</p></div>
          <button className="btn" ref={next} onClick={() => { setReply(null); setSlip(false); setAt(at + 1); }}>{at + 1 === list.length ? "Finish" : "Next"}</button>
        </div>
      )}
    </section>
  );
}
