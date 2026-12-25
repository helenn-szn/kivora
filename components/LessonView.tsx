"use client";
import { useEffect, useRef, useState, type Ref } from "react";
import { nextUp, pagesFor, quizFor, type Idea, type Know, type Lesson, type PictureName } from "@/lib/course.ts";
import { AVALANCHE, IDLE, QUIZ, RELIEF, TEMPER, WARNING } from "@/lib/attitude.ts";
import type { Mood } from "@/lib/fish.ts";
import { oneOf, shuffle } from "@/lib/game.ts";
import { AGAIN, EASIER, HARDER, RIGHT, WRONG } from "@/lib/roasts.ts";
import type { Save } from "@/lib/save.ts";
import { Ask } from "./Ask.tsx";
import { Avalanche } from "./Avalanche.tsx";
import { Icon, Teacher } from "./bits.tsx";
import { Code, ExerciseView } from "./Exercises.tsx";
import { isCity, Picture } from "./Picture.tsx";
import { ShowIt, captionOf } from "./ShowIt.tsx";

type Props = {
  lesson: Lesson;
  know: Know;
  level: number;
  play: (...notes: number[]) => void;
  /** Who is asking, for Lofi's AI. */
  save: Save;
  onLeave: () => void;
  /** Questions in this lesson they got wrong before, and a way to report a new one. */
  before: number[];
  onMiss: (question: number) => void;
  /** They got an old mistake right this time. */
  onFixed: (question: number) => void;
  /** Which questions this sitting used, once the quiz starts. */
  onAsked: (questions: number[]) => void;
  onDone: (perfect: boolean) => void;
};

/** Small ideas first, then the quiz. A question you miss comes back at the end. */
export function LessonView({ lesson, know, level, play, before, onMiss, onFixed, onAsked, save, onLeave, onDone }: Props) {
  // As it was when the lesson started, so a question missed twice today isn't "last time".
  const [old] = useState(before);
  const pages = pagesFor(lesson, know);
  const ideas = pages.length;
  const [step, setStep] = useState(0);
  const [quiz] = useState(() => quizFor(lesson, know, save.asked[lesson.id] ?? [], before, shuffle));
  const [queue, setQueue] = useState(quiz);
  /** Right answers in a row, and whether he just made it harder or easier. */
  const [streak, setStreak] = useState(0);
  const [way, setWay] = useState<"up" | "down">();
  const [mistakes, setMistakes] = useState(0);
  const [cleared, setCleared] = useState(0);
  const [reply, setReply] = useState<{ right: boolean; line: string } | null>(null);
  const [slip, setSlip] = useState("");
  /** Wrong answers in a row. He gets closer and louder, and the third brings the snow down. */
  const [heat, setHeat] = useState(0);
  const [snow, setSnow] = useState("");
  /** How long they've been staring at this question: not long, a while, or far too long. */
  const [idle, setIdle] = useState(0);
  const [hello] = useState(() => oneOf(QUIZ[level]));
  const [leaving, setLeaving] = useState(false);
  const [asking, setAsking] = useState(false);
  const top = useRef<HTMLHeadingElement>(null);
  const next = useRef<HTMLButtonElement>(null);

  const learning = step < ideas;
  const at = step - ideas; // 0 is the "quiz time" page, then one per question
  const ex = at > 0 ? lesson.quiz[queue[at - 1]] : null;
  const last = at > 0 && at === queue.length && reply?.right;
  const total = ideas + quiz.length;

  useEffect(() => {
    top.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [step]);
  useEffect(() => {
    if (!reply) return;
    next.current?.focus({ preventScroll: true });
    next.current?.scrollIntoView({ block: "nearest" });
  }, [reply]);

  useEffect(() => {
    setIdle(0);
    if (!ex || reply || asking) return;
    const [a, b] = [setTimeout(() => setIdle(1), 18000), setTimeout(() => setIdle(2), 42000)];
    return () => (clearTimeout(a), clearTimeout(b));
  }, [step, reply, slip, asking]); // eslint-disable-line react-hooks/exhaustive-deps

  function forward() {
    if (last) return onDone(mistakes === 0);
    setWay(undefined);
    if (at === 0) onAsked([quiz[0]]);
    else if (at > 0 && at < quiz.length) {
      // How they're doing decides the next one. If it was already coming up, the two trade places.
      const up = nextUp(lesson, know, queue.slice(0, quiz.length), at, streak, save.asked[lesson.id] ?? [], old);
      setQueue(queue.map((q, i) => (i === at ? up.q : q === up.q && i > at && i < quiz.length ? queue[at] : q)));
      setWay(up.way);
      onAsked([up.q]);
    }
    setReply(null);
    setSlip("");
    setStep(step + 1);
    play(420);
  }
  function answered(right: boolean) {
    setSlip("");
    if (right) {
      setCleared(cleared + 1);
      setStreak(slip ? 1 : streak + 1);
      setHeat(0);
      if (at <= quiz.length && old.includes(queue[at - 1]) && !slip) onFixed(queue[at - 1]);
      play(440, 554, 659);
    } else {
      setMistakes(mistakes + 1);
      setStreak(0);
      const hot = heat + 1;
      setHeat(hot % TEMPER);
      if (hot === TEMPER) setSnow(oneOf(AVALANCHE[level]));
      onMiss(queue[at - 1]);
      setQueue([...queue, queue[at - 1]]);
      play(220, 155);
    }
    setReply({ right, line: !right && at <= quiz.length && old.includes(queue[at - 1]) ? AGAIN[level] : oneOf((right ? (heat ? RELIEF : RIGHT) : heat === 1 ? WARNING : WRONG)[level]) });
  }

  const mood: Mood = reply ? (reply.right ? "smug" : "shout") : slip ? "shout" : "flat";
  return (
    <section className="lesson">
      {snow && <Avalanche line={snow} sound={save.sound} onDone={() => setSnow("")} />}
      {asking && <Ask save={save} here={{ l: lesson.id, p: step, q: ex && !reply ? queue[at - 1] : undefined }} onLeave={() => setAsking(false)} />}
      <div className="ltop">
        <button className="ico" aria-label="Leave the lesson" onClick={() => (step ? setLeaving(true) : onLeave())}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" /></svg>
        </button>
        <div className="prog" role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={Math.min(step, ideas) + cleared}>
          <i style={{ width: `${((Math.min(step, ideas) + cleared) / total) * 100}%` }} />
        </div>
        <button className="handup" onClick={() => setAsking(true)}><Icon name="hand" />Ask</button>
      </div>
      {leaving && (
        <div className="card leave" role="alertdialog" aria-label="Leave the lesson?">
          <p><strong>Leaving already?</strong> You&apos;ll start this lesson again next time.</p>
          <div className="two">
            <button className="btn" autoFocus onClick={() => setLeaving(false)}>Keep going</button>
            <button className="btn alt" onClick={onLeave}>Leave</button>
          </div>
        </div>
      )}
      <div className="card" key={step}>
        {learning && (
          <>
            {step === 0 && <p className="mute">{lesson.title}</p>}
            <IdeaView idea={pages[step]} picture={lesson.picture} first={step === 0} heading={top} />
            <button className="btn" onClick={forward}>Continue</button>
          </>
        )}
        {at === 0 && (
          <div className="quiztime">
            <div className="rfish"><Teacher mood="smug" /></div>
            <h1 ref={top} tabIndex={-1}>Quiz time</h1>
            <p>{quiz.length} questions. {hello}</p>
            <button className="btn" onClick={forward}>Start the quiz</button>
            <a className="mute" href={lesson.source} target="_blank" rel="noreferrer">Read more at {new URL(lesson.source).hostname.replace("www.", "")}</a>
          </div>
        )}
        {ex && (
          <>
            {at <= quiz.length && (old.includes(queue[at - 1]) ? <p className="turned old">You got this one wrong before. He kept it.</p> : way && <p className={`turned ${way}`}>{(way === "up" ? HARDER : EASIER)[level]}</p>)}
            <p className="mute">{at > quiz.length ? "You missed this one. Again." : ex.kind === "true" ? "True or false?" : ex.kind === "build" ? "Tap the words in order" : ex.kind === "match" ? "Tap the pairs" : ex.kind === "bug" ? "Tap the broken line" : "Choose one"}</p>
            <h2 className="q" ref={top} tabIndex={-1}>{ex.ask}</h2>
            <ExerciseView
              ex={ex}
              done={!!reply}
              onDone={answered}
              onSlip={() => {
                setMistakes(mistakes + 1);
                onMiss(queue[at - 1]);
                setSlip(oneOf(["Those two have never met.", "No. They hate each other.", "Try a pair that makes sense."]));
                play(220, 155);
              }}
            />
          </>
        )}
      </div>
      {ex && !reply && !slip && idle > 0 && (
        <div className="reply idle" key={`idle${idle}`}><div className="puff"><Teacher mood={idle > 1 ? "smug" : "roll"} /></div><strong aria-live="polite">{IDLE[level][idle - 1]}</strong></div>
      )}
      {(reply || slip) && ex && (
        <div className={`reply ${reply ? (reply.right ? "good" : "bad") : "bad"}`}>
          <div className={mood === "shout" ? `puff heat${heat}` : ""} key={(reply?.line ?? slip) + step}><Teacher mood={mood} /></div>
          <div aria-live="polite">
            <strong>{reply?.line ?? slip}</strong>
            {reply && <p>{ex.why}</p>}
          </div>
          {reply && <button className="btn" ref={next} onClick={forward}>{last ? "Finish" : "Continue"}</button>}
        </div>
      )}
    </section>
  );
}

/** One page of teaching: a picture or code, the idea in one line, and the rest for whoever asks. Lessons and live classes both use it. */
export const IdeaView = ({ idea, picture, first, heading }: { idea: Idea; picture: PictureName; /** The lesson's own drawing opens it, and isn't repeated. City photos are. */ first: boolean; heading?: Ref<HTMLHeadingElement> }) => {
  const more = idea.show && captionOf(idea.show);
  return (
    <>
      {idea.show ? <ShowIt show={idea.show} art={idea.art} /> : !idea.code && (first || isCity(picture)) && <Picture name={picture} />}
      {idea.tag && <p className={`tag t${idea.tag[0]}`}>{idea.tag}</p>}
      <h1 ref={heading} tabIndex={-1}>{idea.title}</h1>
      <p className={idea.brief ? "say brief" : "say"}>{idea.brief ?? idea.text}</p>
      {idea.code && <Code>{idea.code}</Code>}
      {idea.brief ? (
        <details className="more-text" key={idea.title}>
          <summary>Tell me more</summary>
          <p>{idea.text}</p>
          {more && <p>{more}</p>}
          {idea.example && <p className="eg">{idea.example}</p>}
        </details>
      ) : idea.example && <p className="eg">{idea.example}</p>}
      {idea.link && <a className="btn alt" href={idea.link.url} target="_blank" rel="noreferrer">{idea.link.text}</a>}
    </>
  );
};
