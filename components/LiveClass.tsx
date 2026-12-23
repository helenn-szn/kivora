"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { askKivo } from "@/lib/account.ts";
import { pagesFor, type Exercise, type Know, type Lesson } from "@/lib/course.ts";
import { KIVO, type Mood } from "@/lib/fish.ts";
import { oneOf, shuffle } from "@/lib/game.ts";
import type { Turn } from "@/lib/kivo.ts";
import { ANY_QUESTIONS, BACK_TO_IT, CLASS_HELLO, NOT_CLEAR, NO_ANSWER, QUIZ_TIME, RIGHT, STILL_THERE, YELL } from "@/lib/roasts.ts";
import type { Save } from "@/lib/save.ts";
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
  /** Who is asking, for Kivo's AI. */
  save: Save;
  onLeave: () => void;
  onDone: (perfect: boolean) => void;
};
type Line = { text: string; tone: Tone };
type Spoken = Extract<Exercise, { kind: "pick" | "true" }>;
/** A raised hand: listening for the question, typing it, waiting for Kivo, or hearing his answer. */
type Hand = "listening" | "typing" | "thinking" | "answer";

/** Questions that make sense without looking at the screen. */
export const classQuiz = (l: Lesson) => l.quiz.filter((q): q is Spoken => q.kind === "true" || (q.kind === "pick" && !q.code));
const talk = (text: string): Line[] => sentences(text).map((t) => ({ text: t, tone: "talk" }));
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
/** Ways of saying "no more questions". */
const GO_ON = /^(no|nope|nah|next|continue|carry on|go on|keep going|ok|okay|i'?m good|that'?s all|thanks?|thank you|got it|no questions?|no thanks?)[.! ]*$/i;

/**
 * A live class. Kivo teaches the lesson out loud, and you can raise your hand at any moment:
 * he stops, his AI answers you, and he picks up where he left off. Then he asks the questions,
 * and yells at wrong answers. Page: -1 is the bell, then one per idea, then one per question.
 */
export function LiveClass({ lesson, know, level, voice, onVoice, play, onMiss, save, onLeave, onDone }: Props) {
  const quiz = useMemo(() => classQuiz(lesson), [lesson]);
  const pages = useMemo(() => pagesFor(lesson, know), [lesson, know]);
  const ideas = pages.length;
  const [hello] = useState(() => oneOf(CLASS_HELLO[level]));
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
  const [hand, setHand] = useState<Hand | null>(null);
  const [asked, setAsked] = useState("");
  const [answer, setAnswer] = useState("");
  const [typed, setTyped] = useState("");
  const turns = useRef<Turn[]>([]);
  /** True when he asked for questions himself, so silence just means carry on. */
  const offered = useRef(false);
  /** The page he has already offered to take questions on. */
  const polled = useRef(-1);
  /** How far he got on this page, so he can pick up from there. */
  const spot = useRef({ key: "", i: 0 });
  const hangEar = useRef<(() => void) | null>(null);
  /** Stops Kivo mid-sentence, so he never talks over an answer. */
  const hush = useRef(() => {});
  const here = useRef(true);
  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
    };
  }, []);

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

  const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
  /** Says lines one at a time, until it's cut off. */
  function speaker() {
    const s = { live: true, stop: () => {}, run: async (_: Line[], __ = 0, ___?: (i: number) => void) => {} };
    s.run = async (lines, from = 0, onLine) => {
      for (let i = from; i < lines.length; i++) {
        if (!s.live) return;
        onLine?.(i);
        setCaption(lines[i]);
        const one = sayOne(lines[i].text, lines[i].tone, voice, silent);
        s.stop = one.stop;
        await one.done;
        await wait(120);
      }
      if (s.live) onLine?.(lines.length);
    };
    hush.current = () => {
      s.live = false;
      s.stop();
    };
    return s;
  }

  // Everything Kivo says on this page, one sentence at a time. Leaving the page, or a raised hand, cuts him off.
  useEffect(() => {
    if (paused || hand) return;
    const s = speaker();
    /** The page's own words, starting from where he was interrupted. */
    const teach = async (lines: Line[]) => {
      const key = `${page}-${!!reply}-${again}`;
      const from = spot.current.key === key ? spot.current.i : 0;
      if (from > 0 && from < lines.length) await s.run(talk(BACK_TO_IT[level]));
      await s.run(lines, from, (i) => (spot.current = { key, i }));
    };
    (async () => {
      if (page < 0) {
        for (let i = 0; i < 3 && s.live; i++) {
          play(880, 1175);
          await wait(420);
        }
        if (s.live) setPage(0);
      } else if (idea) {
        await teach([...(page === 0 && !again ? talk(hello) : []), ...talk(`${idea.title}${/[.!?]$/.test(idea.title) ? "" : "."} ${idea.text}${idea.example ? ` ${idea.example}` : ""}`)]);
        if (!s.live) return;
        // Once they're talking to him, he asks for questions after every page.
        if (handsFree && canListen() && polled.current !== page) {
          polled.current = page;
          await s.run(talk(ANY_QUESTIONS[level]));
          if (!s.live) return;
          offered.current = true;
          return setHand("listening");
        }
        await wait(idea.code ? 8000 : idea.link ? 5000 : 900);
        if (s.live) setPage(page + 1);
      } else if (ex && !reply) {
        const start = at === 0 && !again ? talk(QUIZ_TIME[level][0]) : [];
        const choices = ex.kind === "true" ? talk("True, or false?") : options.map((o, i) => ({ text: `${"ABCD"[i]}. ${o}.`, tone: "talk" as const }));
        await teach([...start, ...talk(ex.ask), ...choices]);
        if (!s.live) return;
        if (handsFree) startEar();
        await wait(14000);
        if (s.live) await s.run(talk(oneOf(STILL_THERE[level])));
      } else if (ex && reply) {
        if (!reply.right) buzz();
        await teach([...sentences(reply.line).map((text) => ({ text, tone: reply.right ? ("talk" as const) : ("yell" as const) })), ...talk(ex.why)]);
        if (s.live) await wait(700);
        if (s.live) next();
      }
    })();
    return () => {
      s.live = false;
      s.stop();
      hangEar.current?.();
      hangEar.current = null;
      setEar((e) => (e === "on" ? "off" : e));
    };
  }, [page, reply, paused, silent, again, voice, !!hand]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Puts the hand down. The class carries on by itself. */
  const lower = () => {
    offered.current = false;
    setHand(null);
    setAsked("");
    setAnswer("");
    setTyped("");
  };
  const raise = () => {
    offered.current = false;
    setPaused(false);
    setAsked("");
    setAnswer("");
    setHand(canListen() && ear !== "blocked" ? "listening" : "typing");
  };
  const ask = async (words: string) => {
    const said = words.trim().slice(0, 400);
    if (!said) return;
    if (GO_ON.test(said)) return lower();
    setAsked(said);
    setAnswer("");
    setTyped("");
    setHand("thinking");
    const mine: Turn[] = [...turns.current, { me: true, text: said }];
    const r = await askKivo({
      turns: mine.slice(-7),
      missed: save.missed,
      know,
      level,
      name: save.name,
      here: { l: lesson.id, p: Math.max(0, page), q: ex && !reply ? lesson.quiz.indexOf(ex) : undefined },
    });
    if (!here.current) return;
    if ("said" in r) turns.current = [...mine, { me: false, text: r.said }];
    setAnswer("said" in r ? r.said : NO_ANSWER[r.problem] ?? NO_ANSWER.down);
    // They may have put their hand down while he was thinking.
    setHand((h) => (h ? "answer" : h));
  };

  // While a hand is up: listen for the question, or say the answer.
  useEffect(() => {
    if (hand === "listening") {
      // Browsers say they've stopped right after they've heard something, and that isn't silence.
      let heard = false;
      const quiet = () => {
        if (heard) return;
        heard = true;
        if (offered.current) lower();
        else setHand("typing");
      };
      const stop = listen(
        (guesses) => {
          heard = true;
          setHandsFree(true);
          ask(guesses[0]);
        },
        (problem) => {
          if (problem === "not-allowed" || problem === "service-not-allowed") {
            setEar("blocked");
            setHandsFree(false);
            setHand("typing");
          } else quiet();
        },
      );
      if (!stop) return void setHand("typing");
      const t = setTimeout(() => (stop(), quiet()), offered.current ? 6000 : 10000);
      return () => {
        clearTimeout(t);
        stop();
      };
    }
    if (hand === "answer" && answer) {
      const s = speaker();
      (async () => {
        await s.run(sentences(answer).map((text) => ({ text, tone: level > 0 && /!$/.test(text) ? "yell" : "talk" })));
        await wait(400);
        if (!s.live || !handsFree || !canListen()) return;
        // A moment for a follow-up question. Silence means carry on.
        offered.current = true;
        setHand("listening");
      })();
      return () => {
        s.live = false;
        s.stop();
      };
    }
  }, [hand, answer]); // eslint-disable-line react-hooks/exhaustive-deps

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
    if (hand) lower();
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

  const yelling = !hand && !!reply && !reply.right && caption.tone === "yell";
  const mood: Mood = hand ? (hand === "answer" ? "smug" : "flat") : reply ? (reply.right ? "smug" : "shout") : "flat";
  const cap = page < 0 ? lesson.title : hand === "listening" ? (offered.current ? "Listening…" : "Yes? You have a question?") : hand === "typing" ? "Go on. Type it." : hand === "thinking" ? "Hm." : caption.text;
  return (
    <section className={`call ${yelling ? "rage" : ""}`} aria-label="Live class with Kivo">
      <header className="ctop">
        <div className={`face ${!paused && page >= 0 && (!hand || hand === "answer") ? "chatty" : ""}`}><FishPic fish={KIVO} mood={mood} /></div>
        <div>
          <strong>Live class</strong>
          <span>{page < 0 ? "Starting…" : paused ? "Paused" : hand ? "Your question" : clock(seconds)}</span>
        </div>
      </header>
      <p className={`cap ${yelling ? "loud" : ""}`} aria-live="polite">{cap}</p>
      {!voices.length && page >= 0 && <p className="cnote">This browser has no voice, so Kivo is using captions.</p>}
      {page >= 0 && !hand && (
        <button className="btn raise" onClick={raise}><Icon name="hand" />{ex && !reply ? "Ask for a hint" : "Raise your hand"}</button>
      )}
      {hand && (
        <div className="card question">
          {asked && <p className="mine">{asked}</p>}
          {hand === "answer" && answer && <p className="his">{answer}</p>}
          {hand === "listening" && <p className="ear"><i /><i /><i />I&apos;m listening</p>}
          {hand === "thinking" && <p className="mute">Kivo is thinking of something rude and useful…</p>}
          {hand !== "thinking" && (
            <form onSubmit={(e) => { e.preventDefault(); ask(typed); }}>
              <input aria-label="Your question" placeholder={asked ? "Ask something else" : "Ask about this lesson"} maxLength={400} value={typed} onFocus={() => hand === "listening" && setHand("typing")} onChange={(e) => setTyped(e.target.value)} />
              <button aria-label="Send" disabled={!typed.trim()}><Icon name="right" /></button>
            </form>
          )}
          <div className="two">
            {canListen() && ear !== "blocked" && hand !== "listening" && hand !== "thinking" && <button className="btn alt" onClick={raise}><Icon name="mic" />Speak</button>}
            <button className="btn" onClick={lower}>Carry on</button>
          </div>
          <p className="mute small">Kivo&apos;s answers come from an AI run by Groq, and can be wrong. Your browser may use its own service to hear you.</p>
        </div>
      )}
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
          {!reply && !hand && canListen() && ear !== "blocked" && (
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
      <nav className="cbar" aria-label="Class controls">
        <button aria-pressed={silent} onClick={() => setSilent(!silent)}><i><Icon name={silent ? "soundOff" : "soundOn"} /></i>{silent ? "Voice off" : "Voice on"}</button>
        <button disabled={page < 0 || !!hand} onClick={() => setPaused(!paused)}><i><Icon name={paused ? "play" : "pause"} /></i>{paused ? "Resume" : "Pause"}</button>
        <button disabled={page < 0 || !!reply || !!hand} onClick={() => { setPaused(false); setAgain(again + 1); }}><i><Icon name="again" /></i>Say again</button>
        <button disabled={page < 0 || !!hand || (!!ex && !reply)} onClick={() => { setPaused(false); next(); }}><i><Icon name="skip" /></i>Next</button>
        <button className="hang" onClick={onLeave}><i><Icon name="close" /></i>Leave</button>
      </nav>
    </section>
  );
}
