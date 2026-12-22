"use client";
import { useEffect, useRef, useState } from "react";
import { HEARTS, oneOf, PER_RUN, score, shuffle, type Answer, type Card } from "@/lib/game.ts";
import { KIVO, type Mood } from "@/lib/fish.ts";
import { QUESTIONS } from "@/lib/questions.ts";
import { RIGHT, TOO_SLOW } from "@/lib/roasts.ts";
import { Avatar, FishPic, Icon, type Player } from "./bits.tsx";

const RING = 213.6;

type Props = {
  cards: Card[];
  seconds: number;
  player: Player;
  playerName: string;
  /** Dives end when the hearts run out. Friend battles always ask all five. */
  hearts: boolean;
  underName: string;
  hello: string;
  level: number;
  play: (...notes: number[]) => void;
  onDone: (answers: Answer[]) => void;
};

export function Battle(p: Props) {
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [index, setIndex] = useState(0);
  const [left, setLeft] = useState(p.seconds);
  const [say, setSay] = useState<{ text: string; mood: Mood }>({ text: p.hello, mood: "flat" });
  const [cut, setCut] = useState<number[]>([]);
  const [used, setUsed] = useState({ cut: false, time: false });
  const deadline = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const next = useRef<HTMLButtonElement>(null);

  const card = p.cards[index];
  const q = QUESTIONS[card.q];
  const answer = answers[index] as Answer | undefined;
  const s = score(answers);
  const over = index === PER_RUN - 1 || (p.hearts && s.hearts < 1);

  function choose(picked: number) {
    if (answer) return;
    const seconds = Math.max(0, (deadline.current - Date.now()) / 1000);
    const all = [...answers, { picked, left: seconds }];
    setAnswers(all);
    setLeft(seconds);
    if (picked === 0) {
      setSay({ text: oneOf(RIGHT[p.level]), mood: "smug" });
      p.play(440, 554, 659 + score(all).combo * 60);
    } else {
      setSay({ text: picked < 0 ? oneOf(TOO_SLOW[p.level]) : q.roasts[p.level], mood: "shout" });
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
      <div className="vs">
        <div className="side">
          <div key={`me${answers.length}`} className={answer && answer.picked !== 0 ? "hit" : ""}>
            <Avatar player={p.player} />
          </div>
          <span>{p.playerName}</span>
          <div className="hearts" role={p.hearts ? "img" : undefined} aria-label={p.hearts ? `${s.hearts} of ${HEARTS} hearts` : undefined}>
            {p.hearts ? [0, 1, 2].map((i) => <Icon key={i} name="heart" color={i < s.hearts ? "#ff6b5e" : "#ffffff40"} />) : p.underName}
          </div>
        </div>
        <div className="ring">
          <svg viewBox="0 0 80 80" aria-hidden="true">
            <circle cx="40" cy="40" r="34" fill="none" stroke="#ffffff33" strokeWidth="9" />
            <circle cx="40" cy="40" r="34" fill="none" stroke={left < 3 ? "#ff8a7a" : "#ffd33d"} strokeWidth="9" strokeLinecap="round" strokeDasharray={RING} strokeDashoffset={RING * (1 - Math.min(1, left / p.seconds))} />
          </svg>
          <b>{Math.ceil(left)}</b>
        </div>
        <div className="side">
          <div key={`kivo${answers.length}`} className={`foe ${answer ? (answer.picked === 0 ? "hit" : "puff") : ""}`}>
            <FishPic fish={KIVO} mood={say.mood} />
            {answer?.picked === 0 && <Bubbles />}
          </div>
          <span>Kivo</span>
          <div className="hp" role="img" aria-label={`Kivo's health: ${PER_RUN - s.right} of ${PER_RUN}`}>
            {[0, 1, 2, 3, 4].map((i) => (
              <i key={i} className={i < PER_RUN - s.right ? "" : "off"} />
            ))}
          </div>
        </div>
      </div>
      <div className="bubble" aria-live="polite">{say.text}</div>
      <div className="card">
        <div className="line">
          <span>{index + 1} of {PER_RUN}</span>
          <span className="combo">{s.combo > 1 ? `Combo x${s.combo}` : ""}</span>
          <span>{s.points} points</span>
        </div>
        <h2 className="q" ref={heading} tabIndex={-1}>{q.text}</h2>
        <div className="opts">
          {card.order.map((o) => (
            <button
              key={o}
              data-o={o}
              disabled={!!answer || cut.includes(o)}
              className={answer && o === 0 ? "yes" : answer?.picked === o ? "no" : cut.includes(o) ? "cut" : ""}
              onClick={() => choose(o)}
            >
              {q.options[o]}
            </button>
          ))}
        </div>
        {answer ? (
          <>
            <p className="why">
              <strong>{answer.picked === 0 ? "Right." : answer.picked < 0 ? "Too slow." : "Wrong."}</strong> {q.why}{" "}
              <a href={q.source} target="_blank" rel="noreferrer">Read the guide</a>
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
              Remove two
            </button>
            <button
              disabled={used.time}
              onClick={() => {
                setUsed({ ...used, time: true });
                deadline.current += 5000;
                p.play(700, 900);
              }}
            >
              5 more seconds
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

const Bubbles = () => (
  <span aria-hidden="true">
    {Array.from({ length: 9 }, (_, i) => {
      const size = 8 + ((i * 7) % 18);
      return <i key={i} className="float" style={{ width: size, height: size, left: `${(i * 37) % 100}%`, top: `${(i * 23) % 90}%`, animationDelay: `${i * 0.04}s` }} />;
    })}
  </span>
);
