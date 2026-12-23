"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { pagesFor, type Exercise, type Know, type Lesson } from "@/lib/course.ts";
import { KIVO, type Mood } from "@/lib/fish.ts";
import { oneOf, shuffle } from "@/lib/game.ts";
import { CALL_HELLO, NOT_CLEAR, QUIZ_TIME, RIGHT, STILL_THERE, YELL } from "@/lib/roasts.ts";
import { buzz } from "@/lib/sound.ts";
import { canListen, englishVoices, listen, matchAnswer, sayOne, sentences, type Tone } from "@/lib/voice.ts";
import { FishPic, Icon } from "./bits.tsx";
import { IdeaView } from "./LessonView.tsx";

type Props = {
  lesson: Lesson;
  know: Know;
  level: number;
  voice: string;
  onVoice: (name: string) => void;
  play: (...notes: number[]) => void;
  onMiss: (question: number) => void;
  onLeave: () => void;
  onDone: (perfect: boolean) => void;
};
type Line = { text: string; tone: Tone };
type Spoken = Extract<Exercise, { kind: "pick" | "true" }>;

/** Questions that make sense without looking at the screen. */
export const callQuiz = (l: Lesson) => l.quiz.filter((q): q is Spoken => q.kind === "true" || (q.kind === "pick" && !q.code));
const talk = (text: string): Line[] => sentences(text).map((t) => ({ text: t, tone: "talk" }));
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/**
 * A phone call with Kivo. He teaches the lesson out loud, then asks questions,
 * and yells at wrong answers. Page: -1 ringing, then one per idea, then one per question.
 */
export function Call({ lesson, know, level, voice, onVoice, play, onMiss, onLeave, onDone }: Props) {
  const quiz = useMemo(() => callQuiz(lesson), [lesson]);
  const pages = pagesFor(lesson, know);
  const ideas = pages.length;
  const [page, setPage] = useState(-1);
  const [queue, setQueue] = useState(() => quiz.map((_, i) => i));
  const [mistakes, setMistakes] = useState(0);
  const [reply, setReply] = useState<{ picked: string; right: boolean; line: string } | null>(null);
  const [caption, setCaption] = useState<Line>({ text: "", tone: "talk" });
  const [paused, setPaused] = useState(false);
  const [silent, setSilent] = useState(false);
  const [again, setAgain] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [ear, setEar] = useState<"off" | "on" | "blocked">("off");
  const [handsFree, setHandsFree] = useState(false);
  const [voices, setVoices] = useState<string[]>([]);
  const hangEar = useRef<(() => void) | null>(null);
  /** Stops Kivo mid-sentence, so he never talks over an answer. */
  const hush = useRef(() => {});

  const idea = page >= 0 && page < ideas ? pages[page] : null;
  const at = page - ideas;
  const ex = at >= 0 ? quiz[queue[at]] : null;
  const last = at === queue.length - 1 && !!reply?.right;
  const options = useMemo(() => (!ex ? [] : ex.kind === "true" ? ["True", "False"] : shuffle(ex.options)), [ex, page]); // eslint-disable-line react-hooks/exhaustive-deps
  const rightOne = !ex ? "" : ex.kind === "true" ? (ex.answer ? "True" : "False") : ex.options[0];

  useEffect(() => {
    const find = () => setVoices(englishVoices().map((v) => v.name));
    find();
    globalThis.speechSynthesis?.addEventListener?.("voiceschanged", find);
    return () => globalThis.speechSynthesis?.removeEventListener?.("voiceschanged", find);
  }, []);

  useEffect(() => {
    if (page < 0 || paused) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [page < 0, paused]); // eslint-disable-line react-hooks/exhaustive-deps

  function next() {
    if (last) return onDone(mistakes === 0);
    setReply(null);
    setPage(page + 1);
  }

  // Everything Kivo says on this page, one sentence at a time. Leaving the page cuts him off.
  useEffect(() => {
    if (paused) return;
    let live = true;
    let stop = () => {};
    hush.current = () => {
      live = false;
      stop();
    };
    const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
    const run = async (lines: Line[]) => {
      for (const line of lines) {
        if (!live) return;
        setCaption(line);
        const one = sayOne(line.text, line.tone, voice, silent);
        stop = one.stop;
        await one.done;
        await wait(120);
      }
    };
    (async () => {
      if (page < 0) {
        for (let i = 0; i < 2 && live; i++) {
          play(440, 480, 440, 480);
          await wait(1100);
        }
        if (live) setPage(0);
      } else if (idea) {
        const hello = page === 0 && !again ? talk(oneOf(CALL_HELLO[level])) : [];
        await run([...hello, ...talk(`${idea.title}${/[.!?]$/.test(idea.title) ? "" : "."} ${idea.text}${idea.example ? ` ${idea.example}` : ""}`)]);
        if (live) await wait(idea.code ? 8000 : idea.link ? 5000 : 500);
        if (live) setPage(page + 1);
      } else if (ex && !reply) {
        const start = at === 0 && !again ? talk(QUIZ_TIME[level][0]) : [];
        const choices = ex.kind === "true" ? talk("True, or false?") : options.map((o, i) => ({ text: `${"ABCD"[i]}. ${o}.`, tone: "talk" as const }));
        await run([...start, ...talk(ex.ask), ...choices]);
        if (!live) return;
        if (handsFree) startEar();
        await wait(14000);
        if (live) await run(talk(oneOf(STILL_THERE[level])));
      } else if (ex && reply) {
        if (!reply.right) buzz();
        await run([...sentences(reply.line).map((text) => ({ text, tone: reply.right ? ("talk" as const) : ("yell" as const) })), ...talk(ex.why)]);
        if (live) await wait(700);
        if (live) next();
      }
    })();
    return () => {
      live = false;
      stop();
      hangEar.current?.();
      hangEar.current = null;
      setEar((e) => (e === "on" ? "off" : e));
    };
  }, [page, reply, paused, silent, again, voice]); // eslint-disable-line react-hooks/exhaustive-deps

  function choose(o: string) {
    if (reply) return;
    const right = o === rightOne;
    if (right) play(440, 554, 659);
    else {
      setMistakes(mistakes + 1);
      onMiss(lesson.quiz.indexOf(ex!));
      setQueue([...queue, queue[at]]);
      navigator.vibrate?.(250);
    }
    setReply({ picked: o, right, line: oneOf((right ? RIGHT : YELL)[level]) });
  }

  function startEar() {
    if (hangEar.current || reply) return;
    hush.current();
    const close = () => {
      hangEar.current = null;
      setEar("off");
    };
    hangEar.current = listen(
      (guesses) => {
        const found = guesses.map((g) => matchAnswer(g, options)).find((i) => i >= 0);
        close();
        if (found === undefined) setCaption({ text: `You said "${guesses[0]}". ${NOT_CLEAR[level][0]}`, tone: "talk" });
        else choose(options[found]);
      },
      (problem) => {
        close();
        if (problem === "not-allowed" || problem === "service-not-allowed") {
          setEar("blocked");
          setHandsFree(false);
        } else if (problem) setCaption({ text: NOT_CLEAR[level][0], tone: "talk" });
      },
    );
    setEar(hangEar.current ? "on" : "blocked");
  }

  const yelling = !!reply && !reply.right && caption.tone === "yell";
  const mood: Mood = reply ? (reply.right ? "smug" : "shout") : "flat";
  return (
    <section className={`call ${yelling ? "rage" : ""}`} aria-label="Call with Kivo">
      <header className="ctop">
        <div className={`face ${!paused && page >= 0 ? "chatty" : ""}`}><FishPic fish={KIVO} mood={mood} /></div>
        <div>
          <strong>Kivo</strong>
          <span>{page < 0 ? "Calling…" : paused ? "On hold" : clock(seconds)}</span>
        </div>
      </header>
      <p className={`cap ${yelling ? "loud" : ""}`} aria-live="polite">{page < 0 ? lesson.title : caption.text}</p>
      {!voices.length && page >= 0 && <p className="cnote">This browser has no voice, so Kivo is using captions.</p>}
      {idea && <div className="card">{<IdeaView idea={idea} picture={lesson.picture} />}</div>}
      {ex && (
        <div className="card">
          <p className="mute">{at >= quiz.length ? "You missed this one. Again." : `Question ${at + 1} of ${quiz.length}`}</p>
          <h2 className="q">{ex.ask}</h2>
          <div className="opts one">
            {options.map((o, i) => (
              <button key={o} data-right={o === rightOne} disabled={!!reply} className={reply && o === rightOne ? "yes" : reply?.picked === o ? "no" : ""} onClick={() => choose(o)}>
                {ex.kind === "pick" && <b>{"ABCD"[i]}</b>} {o}
              </button>
            ))}
          </div>
          {!reply && canListen() && ear !== "blocked" && (
            <>
              <button
                className={`btn mic ${ear === "on" ? "hot" : ""}`}
                onClick={() => {
                  setHandsFree(true);
                  startEar();
                }}
              >
                <Icon name="mic" />{ear === "on" ? "Listening…" : "Answer out loud"}
              </button>
              {!handsFree && <p className="mute">Your browser may send the sound to its own service to turn it into words. Kivora doesn&apos;t record you.</p>}
            </>
          )}
          {!reply && ear === "blocked" && <p className="mute">I can&apos;t hear you, because the microphone is blocked. Tap your answer instead.</p>}
          {reply && <p className="why"><strong>{reply.right ? "Right." : "Wrong."}</strong> {ex.why}</p>}
        </div>
      )}
      {page >= 0 && voices.length > 1 && (
        <label className="cvoice">
          Voice
          <select value={voices.includes(voice) ? voice : ""} onChange={(e) => onVoice(e.target.value)}>
            <option value="">Automatic</option>
            {voices.map((v) => <option key={v}>{v}</option>)}
          </select>
        </label>
      )}
      <nav className="cbar" aria-label="Call controls">
        <button aria-pressed={silent} onClick={() => setSilent(!silent)}><i><Icon name={silent ? "soundOff" : "soundOn"} /></i>{silent ? "Voice off" : "Voice on"}</button>
        <button disabled={page < 0} onClick={() => setPaused(!paused)}><i><Icon name={paused ? "play" : "pause"} /></i>{paused ? "Resume" : "Hold"}</button>
        <button disabled={page < 0 || !!reply} onClick={() => { setPaused(false); setAgain(again + 1); }}><i><Icon name="again" /></i>Say again</button>
        <button disabled={page < 0 || (!!ex && !reply)} onClick={() => { setPaused(false); next(); }}><i><Icon name="skip" /></i>Next</button>
        <button className="hang" onClick={onLeave}><i><Icon name="hang" /></i>Hang up</button>
      </nav>
    </section>
  );
}
