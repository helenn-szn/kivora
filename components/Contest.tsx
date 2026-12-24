"use client";
import { useEffect, useRef, useState } from "react";
import { CONTEST_SECONDS, nextQuestion, sendAnswer, type Asked, type Marked } from "@/lib/contest.ts";
import type { Mood } from "@/lib/fish.ts";
import { oneOf } from "@/lib/game.ts";
import { RIGHT, TOO_SLOW, WRONG } from "@/lib/roasts.ts";
import { ArenaTop, Versus } from "./Battle.tsx";
import type { Player } from "./bits.tsx";

type Props = { id: string; size: number; /** Seconds for each question. */ secs?: number; player: Player; playerName: string; level: number; play: (...notes: number[]) => void; onDone: (points: number) => void; onLeave: () => void };

/** A contest run. The server deals each question, keeps the time and marks the answer. */
export function ContestRun({ id, size, secs = CONTEST_SECONDS, player, playerName, level, play, onDone, onLeave }: Props) {
  const [q, setQ] = useState<Asked | null>(null);
  const [marked, setMarked] = useState<Marked | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [left, setLeft] = useState(secs);
  const [lost, setLost] = useState(false);
  const [marks, setMarks] = useState<boolean[]>([]);
  const [say, setSay] = useState<{ text: string; mood: Mood }>({ text: "One try. Don't embarrass me.", mood: "flat" });
  const deadline = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  async function next() {
    setLost(false);
    try {
      const got = await nextQuestion(id);
      if ("done" in got) return onDone(got.points);
      deadline.current = Date.now() + got.left * 1000;
      setLeft(got.left);
      setMarked(null);
      setPicked(null);
      setQ(got);
    } catch {
      setLost(true);
    }
  }
  async function choose(pick: number) {
    if (!q || picked !== null) return;
    setPicked(pick);
    try {
      const m = await sendAnswer(id, q.n, pick);
      setMarked(m);
      setMarks((all) => { const a = [...all]; a[q.n] = m.ok; return a; });
      setSay({ text: oneOf((m.ok ? RIGHT : m.late ? TOO_SLOW : WRONG)[level]), mood: m.ok ? "smug" : "shout" });
      if (m.ok) play(440, 554, 659 + m.combo * 60);
      else play(220, 155);
    } catch {
      setLost(true);
    }
  }
  const latest = useRef(choose);
  latest.current = choose;

  const started = useRef(false);
  useEffect(() => {
    if (!started.current) next();
    started.current = true;
  }, []);
  useEffect(() => {
    if (marked || lost) return void button.current?.focus({ preventScroll: true });
    if (!q || picked !== null) return;
    heading.current?.focus({ preventScroll: true });
    const clock = setInterval(() => {
      const rest = (deadline.current - Date.now()) / 1000;
      if (rest <= 0) latest.current(-1);
      else setLeft(rest);
    }, 100);
    return () => clearInterval(clock);
  }, [q, picked, marked, lost]);
  // Going off to look something up counts as running out of time.
  useEffect(() => {
    const away = () => void (document.hidden && latest.current(-1));
    document.addEventListener("visibilitychange", away);
    return () => document.removeEventListener("visibilitychange", away);
  }, []);

  const right = marked?.right ?? q?.right ?? 0;
  return (
    <section className="arena">
      <ArenaTop marks={Array.from({ length: size }, (_, i) => marks[i])} now={q?.n ?? 0} points={marked?.points ?? q?.points ?? 0} leaving="You lose the question you're on. You can come back for the rest until the contest closes." onLeave={onLeave} />
      <Versus player={player} name={playerName} under="One try" left={left} seconds={secs} size={size} right={right} say={say} was={marked ? marked.ok : undefined} turn={q?.n ?? 0} />
      <div className="card">
        {q && (
          <>
            <div className="line"><span>Question {q.n + 1} of {size}</span>{marked && marked.combo > 1 && <span className="combo">Combo x{marked.combo}</span>}</div>
            <h2 className="q" ref={heading} tabIndex={-1}>{q.ask}</h2>
            <div className="opts">
              {q.options.map((o, i) => (
                <button key={o} disabled={picked !== null} className={marked ? (i === marked.answer ? "yes" : i === picked ? "no" : "") : i === picked ? "sent" : ""} onClick={() => choose(i)}><b>{"ABCD"[i]}</b>{o}</button>
              ))}
            </div>
          </>
        )}
        {lost ? (
          <>
            <p className="why" role="alert"><strong>Connection lost.</strong> Your score is safe. The question you were on may be gone.</p>
            <button className="btn" ref={button} onClick={next}>Carry on</button>
          </>
        ) : marked && q ? (
          <>
            <p className="why"><strong>{marked.ok ? "Right." : marked.late ? "Too slow." : "Wrong."}</strong> {marked.why} <a href={marked.source} target="_blank" rel="noreferrer">Read the guide</a></p>
            <button className="btn" ref={button} onClick={next}>{marked.last ? "See the board" : "Next question"}</button>
          </>
        ) : (
          <p className="mute">{q ? "No helpers. If you leave this page, the question is gone." : "Getting your first question…"}</p>
        )}
      </div>
    </section>
  );
}
