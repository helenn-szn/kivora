"use client";
import { useEffect, useRef, useState } from "react";
import { HEARTS, oneOf, score, shuffle, type Answer, type Card } from "@/lib/game.ts";
import { AVALANCHE, RELIEF, TEMPER, WARNING } from "@/lib/attitude.ts";
import type { Mood } from "@/lib/fish.ts";
import { questionAt } from "@/lib/questions.ts";
import { RIGHT, TOO_SLOW } from "@/lib/roasts.ts";
import { Avatar, Icon, type Player, Teacher } from "./bits.tsx";
import { Avalanche } from "./Avalanche.tsx";
import { Quit } from "./Pop.tsx";

const RING = 213.6;

type Props = {
  cards: Card[];
  seconds: number;
  player: Player;
  playerName: string;
  /** Dives end when the hearts run out. Friend battles always ask every question. */
  hearts: boolean;
  underName: string;
  hello: string;
  level: number;
  play: (...notes: number[]) => void;
  onDone: (answers: Answer[]) => void;
  onLeave: () => void;
};

type VersusProps = {
  player: Player;
  name: string;
  /** Shown under the name when there are no hearts. */
  under: string;
  hearts?: number;
  left: number;
  seconds: number;
  /** How many questions there are, and how many were right. */
  size: number;
  right: number;
  say: { text: string; mood: Mood };
  /** Whether the last answer was right. Empty while a question is open. */
  was?: boolean;
  turn: number;
};
/** The player, the clock and Lofi, facing each other. Battles and contests share it. */
export const Versus = (p: VersusProps) => {
  const share = Math.max(0, Math.min(1, p.left / p.seconds));
  return (
    <>
      <div className="duel">
        <div className="side">
          <div key={`me${p.turn}${p.was}`} className={`who2 ${p.was === false ? "hit" : ""}`}><Avatar player={p.player} /></div>
          <div className="stat">
            <strong>{p.name}</strong>
            <div className="hearts" role={p.hearts === undefined ? undefined : "img"} aria-label={p.hearts === undefined ? undefined : `${p.hearts} of ${HEARTS} hearts`}>
              {p.hearts === undefined ? p.under : Array.from({ length: HEARTS }, (_, i) => i).map((i) => <Icon key={i} name="heart" color={i < p.hearts! ? "#ff6b5e" : "#ffffff33"} />)}
            </div>
          </div>
        </div>
        <div className={`ring ${p.left < 3 && p.was === undefined ? "low" : ""}`}>
          <svg viewBox="0 0 80 80" aria-hidden="true">
            <circle cx="40" cy="40" r="34" fill="none" stroke="#ffffff24" strokeWidth="7" />
            <circle cx="40" cy="40" r="34" fill="none" stroke={p.left < 3 ? "#ff7a6b" : "#ffd33d"} strokeWidth="7" strokeLinecap="round" strokeDasharray={RING} strokeDashoffset={RING * (1 - share)} />
          </svg>
          <b>{Math.ceil(p.left)}</b>
        </div>
        <div className="side foe2">
          <div key={`kivo${p.turn}${p.was}`} className={`who2 ${p.was === undefined ? "" : p.was ? "hit" : "puff"}`}><Teacher mood={p.say.mood} /></div>
          <div className="stat">
            <strong>Lofi</strong>
            <div className="hp" role="img" aria-label={`Lofi's health: ${p.size - p.right} of ${p.size}`}>
              {Array.from({ length: p.size }, (_, i) => <i key={i} className={i < p.size - p.right ? "" : "off"} />)}
            </div>
          </div>
        </div>
      </div>
      <p className="roast" key={p.say.text} aria-live="polite">{p.say.text}</p>
    </>
  );
};

type TopProps = { /** One entry for each question: right, wrong, or not answered yet. */ marks: (boolean | undefined)[]; now: number; points: number; leaving: string; onLeave: () => void };
/** The strip along the top: a way out, how far along they are, and the score. */
export function ArenaTop({ marks, now, points, leaving, onLeave }: TopProps) {
  const [quit, setQuit] = useState(false);
  return (
    <header className="atop">
      <button className="ico" aria-label="Leave" onClick={() => setQuit(true)}><Icon name="close" /></button>
      <div className="marks" role="img" aria-label={`Question ${now + 1} of ${marks.length}`}>{marks.map((m, i) => <i key={i} className={m === undefined ? (i === now ? "now" : "") : m ? "good" : "bad"} />)}</div>
      <span className="pts"><b>{points}</b> points</span>
      {quit && <Quit title="Leaving already?" text={leaving} stay="Keep playing" onStay={() => setQuit(false)} onLeave={onLeave} />}
    </header>
  );
}

export function Battle(p: Props) {
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [index, setIndex] = useState(0);
  const [left, setLeft] = useState(p.seconds);
  const [say, setSay] = useState<{ text: string; mood: Mood }>({ text: p.hello, mood: "flat" });
  const [cut, setCut] = useState<number[]>([]);
  const [used, setUsed] = useState({ cut: false, time: false });
  const [snow, setSnow] = useState("");
  const deadline = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const next = useRef<HTMLButtonElement>(null);

  const n = p.cards.length;
  const card = p.cards[index];
  const q = questionAt(card.q)!;
  const answer = answers[index] as Answer | undefined;
  const s = score(answers);
  const over = index === n - 1 || (p.hearts && s.hearts < 1);

  function choose(picked: number) {
    if (answer) return;
    const seconds = Math.max(0, (deadline.current - Date.now()) / 1000);
    const all = [...answers, { picked, left: seconds }];
    setAnswers(all);
    setLeft(seconds);
    // Wrong answers in a row, up to this one.
    const before = answers.length - 1 - answers.findLastIndex((a) => a.picked === 0);
    if (picked === 0) {
      setSay({ text: oneOf((before ? RELIEF : RIGHT)[p.level]), mood: before ? "roll" : "smug" });
      p.play(440, 554, 659 + score(all).combo * 60);
    } else {
      setSay({ text: picked < 0 ? oneOf(TOO_SLOW[p.level]) : before === 1 ? oneOf(WARNING[p.level]) : q.roasts[p.level], mood: "shout" });
      if (before + 1 === TEMPER) setSnow(oneOf(AVALANCHE[p.level]));
      p.play(220, 155);
    }
  }
  const latest = useRef(choose);
  latest.current = choose;

  useEffect(() => {
    if (answer) {
      next.current?.focus({ preventScroll: true });
      next.current?.scrollIntoView({ block: "nearest" });
      return;
    }
    heading.current?.focus({ preventScroll: true });
    scrollTo(0, 0);
    deadline.current = Date.now() + p.seconds * 1000;
    setLeft(p.seconds);
    const clock = setInterval(() => {
      const rest = (deadline.current - Date.now()) / 1000;
      if (rest <= 0) latest.current(-1);
      else setLeft(rest);
    }, 100);
    return () => clearInterval(clock);
  }, [index, answer, p.seconds]);

  function goOn() {
    if (over) return p.onDone(answers);
    setCut([]);
    setIndex(index + 1);
    setSay({ text: oneOf(["Next one. Focus.", "Let's aim higher this time.", "Here we go again."]), mood: "flat" });
  }

  return (
    <section className="arena">
      {snow && <Avalanche line={snow} sound={false} onDone={() => setSnow("")} />}
      <ArenaTop marks={p.cards.map((_, i) => (answers[i] ? answers[i].picked === 0 : undefined))} now={index} points={s.points} leaving="This battle won't count, and the clock is still running." onLeave={p.onLeave} />
      <Versus player={p.player} name={p.playerName} under={p.underName} hearts={p.hearts ? s.hearts : undefined} left={left} seconds={p.seconds} size={n} right={s.right} say={say} was={answer && answer.picked === 0} turn={index} />
      <div className="card">
        <div className="line"><span>Question {index + 1} of {n}</span>{s.combo > 1 && <span className="combo">Combo x{s.combo}</span>}</div>
        <h2 className="q" ref={heading} tabIndex={-1}>{q.text}</h2>
        <div className="opts">
          {card.order.map((o, i) => (
            <button
              key={o}
              data-o={o}
              disabled={!!answer || cut.includes(o)}
              className={answer && o === 0 ? "yes" : answer?.picked === o ? "no" : cut.includes(o) ? "cut" : ""}
              onClick={() => choose(o)}
            >
              <b>{"ABCD"[i]}</b>{q.options[o]}
            </button>
          ))}
        </div>
        {answer ? (
          <>
            <p className="why">
              <strong>{answer.picked === 0 ? "Right." : answer.picked < 0 ? "Too slow." : "Wrong."}</strong> {q.why}{" "}
              <a href={q.source} target="_blank" rel="noreferrer">Read more</a>
            </p>
            <button className="btn" ref={next} onClick={goOn}>{over ? "See the result" : "Next question"}</button>
          </>
        ) : (
          <div className="pow">
            <button
              disabled={used.cut}
              onClick={() => {
                setUsed({ ...used, cut: true });
                setCut(shuffle([1, 2, 3]).slice(0, 2));
                p.play(600, 400);
              }}
            >
              <Icon name="cut" />Remove two
            </button>
            <button
              disabled={used.time}
              onClick={() => {
                setUsed({ ...used, time: true });
                deadline.current += 5000;
                p.play(700, 900);
              }}
            >
              <Icon name="clock" />5 more seconds
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
