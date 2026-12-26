"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { askKivo } from "@/lib/account.ts";
import { pagesFor, quizFor, type Exercise, type Know, type Lesson } from "@/lib/course.ts";
import type { Mood } from "@/lib/fish.ts";
import { oneOf, shuffle } from "@/lib/game.ts";
import type { Job, Turn } from "@/lib/kivo.ts";
import { AVALANCHE, RELIEF, TEMPER, WARNING } from "@/lib/attitude.ts";
import { BACK_TO_IT, CLASS_HELLO, FROM_NOTES, NOT_CLEAR, NO_ANSWER, QUIZ_TIME, RIGHT, STILL_THERE, YELL, YOUR_TURN } from "@/lib/roasts.ts";
import { SPOKEN, clean, recorded } from "@/lib/spoken.ts";
import type { Save } from "@/lib/save.ts";
import { buzz } from "@/lib/sound.ts";
import { canListen, clipAt, englishVoices, findRecorded, isQuestion, listen, matchAnswer, playAnswer, playClip, quiet, sayOne, talk, warmUp, type Answer, type Line } from "@/lib/voice.ts";
import { Avalanche } from "./Avalanche.tsx";
import { Avatar, Icon, Teacher } from "./bits.tsx";
import { IdeaView } from "./LessonView.tsx";
import { Quit } from "./Pop.tsx";

type Props = {
  lesson: Lesson;
  know: Know;
  level: number;
  voice: string;
  onVoice: (name: string) => void;
  play: (...notes: number[]) => void;
  onMiss: (question: number) => void;
  onFixed: (question: number) => void;
  onAsked: (questions: number[]) => void;
  /** Who is in class, for the screen and for Lofi's AI. */
  save: Save;
  onLeave: () => void;
  onDone: (perfect: boolean) => void;
};
/** What he's saying, how far he got, and what happens when he finishes. */
type Script = { lines: Line[]; i: number; then: () => void; /** A live answer, which his own voice can read out. */ answer?: Answer };
type Spoken = Extract<Exercise, { kind: "pick" | "true" }>;
type Reply = { picked: string; right: boolean };

/** Questions that make sense without looking at the screen. */
const spoken = (q: Exercise): q is Spoken => q.kind === "true" || (q.kind === "pick" && !q.code);
/** Ways of saying "next, please". */
const GO_ON = /^(no|nope|nah|next|skip|continue|carry on|go on|keep going|ok|okay|i'?m (good|ready)|ready|got it|that'?s all|no questions?)[.! ]*$/i;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** Gives up on the AI after a while, so a class never hangs. */
const soon = (r: ReturnType<typeof askKivo>, ms: number) => Promise.race([r, wait(ms).then(() => ({ problem: "down" }))]);

/**
 * A live class. Lofi explains one part in his own words and asks about it. He listens to the answer,
 * reacts to it, and moves on. The student can cut in at any moment. The quiz comes last.
 * If his AI can't answer, he teaches from his notes instead, so a class always works.
 */
export function LiveClass(props: Props) {
  const { lesson, know, level, voice, onVoice, save, onLeave } = props;
  const p = useRef(props);
  p.current = props;
  // Picked once, when the class starts.
  /** Wrong answers in a row. The third brings the snow down. */
  const heat = useRef(0);
  const [snow, setSnow] = useState("");
  const [picked] = useState(() => quizFor(lesson, know, save.asked[lesson.id] ?? [], save.missed.filter((m) => m.l === lesson.id).map((m) => m.q), shuffle, (q) => spoken(q) && (!SPOKEN[lesson.id] || pagesFor(lesson, know) !== lesson.ideas || recorded(lesson.id, q))));
  const quiz = useMemo(() => picked.map((i) => lesson.quiz[i]).filter(spoken), [lesson, picked]);
  const pages = useMemo(() => pagesFor(lesson, know), [lesson, know]);

  /** This lesson was recorded in his own voice, so he teaches it from that, and his live AI is kept for what they ask him. */
  const own = pages === lesson.ideas ? SPOKEN[lesson.id] : undefined;

  // The class runs by itself between taps, so its state lives in one place that is always up to date.
  const s = useRef({
    /** A page to teach, or -1 before the bell. */
    page: -1,
    /** The question on the board, once the quiz starts. */
    at: -1,
    queue: quiz.map((_, i) => i),
    mistakes: 0,
    reply: null as Reply | null,
    options: [] as string[],
    phase: "bell" as "bell" | "thinking" | "talking" | "yours",
    caption: { text: "", tone: "talk" } as Line,
    said: "",
    paused: false,
    silent: false,
    ear: "off" as "off" | "on" | "blocked",
    /** They've used the microphone, so it opens by itself from now on. */
    handsFree: false,
    /** Why he's on his notes, if he is. */
    notes: save.owner ? "" : "login",
  }).current;
  const [, draw] = useState(0);
  const set = (x: Partial<typeof s>) => {
    Object.assign(s, x);
    draw((n) => n + 1);
  };
  const [typed, setTyped] = useState("");
  const [voices, setVoices] = useState<string[]>([]);
  const [leaving, setLeaving] = useState(false);
  const turns = useRef<Turn[]>([]);
  const script = useRef<Script>({ lines: [], i: 0, then: () => {} });
  /** Goes up whenever something new takes over, so whatever was running knows to stop. */
  const run = useRef(0);
  const hush = useRef(() => {});
  const hangEar = useRef<(() => void) | null>(null);

  useEffect(() => {
    const find = () => setVoices(englishVoices().map((v) => v.name));
    find();
    globalThis.speechSynthesis?.addEventListener?.("voiceschanged", find);
    return () => globalThis.speechSynthesis?.removeEventListener?.("voiceschanged", find);
  }, []);

  const closeEar = () => {
    hangEar.current?.();
    hangEar.current = null;
    if (s.ear === "on") s.ear = "off";
  };
  /** Stops everything: his voice, the microphone, and anything about to happen. */
  const halt = () => {
    run.current++;
    hush.current();
    closeEar();
    return run.current;
  };

  /** Says the script from where it stopped. */
  const go = async () => {
    const me = halt();
    set({ phase: "talking", paused: false });
    const sc = script.current;
    const show = (i: number) => {
      if (run.current !== me) return;
      sc.i = i;
      set({ caption: sc.lines[i] });
    };
    while (sc.i < sc.lines.length) {
      const [line, texts] = [sc.lines[sc.i], sc.lines.map((l) => l.text)];
      set({ caption: line });
      // In a recorded lesson he uses his own voice. Anywhere else most lines are new, so he uses the browser's for all of them.
      const clip = own && !s.silent ? clipAt(texts, sc.i) : null;
      let to = clip?.to ?? 0;
      let said = false;
      if (clip || (sc.answer && !s.silent)) {
        hush.current = quiet;
        said = clip ? await playClip(clip, sc.i, show) : await playAnswer(sc.answer!, sc.i, texts, show);
        if (!clip) to = texts.length;
        if (run.current !== me) return;
      }
      if (said) sc.i = to;
      else {
        // A recording that won't load is shown as captions. A second voice in the middle of a lesson would be worse.
        const one = sayOne(line.text, line.tone, p.current.voice, s.silent || !!clip);
        hush.current = one.stop;
        await one.done;
        if (run.current !== me) return;
        sc.i++;
      }
      await wait(said ? 200 : 120);
      if (run.current !== me) return;
    }
    sc.then();
  };
  const say = (lines: Line[], then: () => void, answer?: Answer) => {
    script.current = { lines, i: 0, then, answer };
    go();
  };

  const ask = (job?: Job, picked?: string, page = Math.max(0, s.page)) =>
    askKivo({ turns: turns.current.slice(-5), missed: p.current.save.missed, know, level, name: p.current.save.name, job, picked, here: { l: lesson.id, p: page, q: s.at >= 0 && (job || !s.reply) ? lesson.quiz.indexOf(now()!) : undefined } });
  const now = () => (s.at >= 0 ? quiz[s.queue[s.at]] : null);

  /** Teaches one part. After the last one, he reacts to the answer and starts the quiz. */
  const teach = async (page: number) => {
    const me = halt();
    const idea = pages[page];
    if (!idea && !turns.current.at(-1)?.me) return startQuiz();
    set({ phase: "thinking", paused: false });
    // There's no point asking again if his AI is off, or they've used up today's answers.
    const r = own || s.notes === "off" || s.notes === "enough" || s.notes === "login" ? { problem: s.notes } : await soon(ask("teach", undefined, page), 14000);
    if (run.current !== me) return;
    if ("said" in r) {
      turns.current.push({ me: false, text: r.said });
      set({ notes: "", page: idea ? page : s.page, said: "" });
      return say(talk(r.said), idea ? yourTurn : startQuiz);
    }
    set({ notes: r.problem, said: "" });
    if (!idea) return startQuiz();
    set({ page });
    // Whatever they said to him before belongs to a page he can't talk about any more.
    turns.current = [];
    say([...(page ? [] : talk(oneOf(CLASS_HELLO[level]))), ...talk(clean(own?.[page] ?? `${idea.text}${idea.example ? ` ${idea.example}` : ""}`)), ...talk(YOUR_TURN[level])], yourTurn);
  };

  /** He's waiting. One nudge if it stays quiet. */
  const yourTurn = async () => {
    const me = run.current;
    set({ phase: "yours" });
    if (s.handsFree) openEar();
    await wait(18000);
    if (run.current !== me || s.ear === "on") return;
    const line = oneOf(STILL_THERE[level]);
    const texts = talk(line).map((l) => l.text);
    const clip = own && !s.silent ? clipAt(texts, 0) : null;
    if (clip) {
      hush.current = quiet;
      return void playClip(clip, 0, () => {});
    }
    hush.current = sayOne(line, "talk", p.current.voice, s.silent || !!own).stop;
  };

  const startQuiz = () => {
    p.current.onAsked(picked);
    question(0, talk(QUIZ_TIME[level][0]));
  };
  const question = (at: number, first: Line[] = []) => {
    set({ at, reply: null, said: "" });
    const q = now()!;
    s.options = q.kind === "true" ? ["True", "False"] : shuffle(q.options);
    say([...first, ...talk(q.ask), ...(q.kind === "true" ? talk("True, or false?") : own ? [] : s.options.map((o, i) => ({ text: `${"ABCD"[i]}. ${o}.`, tone: "talk" as const })))], yourTurn);
  };
  const nextQuestion = () => {
    if (s.at === s.queue.length - 1 && s.reply?.right) {
      halt();
      return p.current.onDone(s.mistakes === 0);
    }
    question(s.at + 1);
  };
  const rightOne = (q: Spoken) => (q.kind === "true" ? (q.answer ? "True" : "False") : q.options[0]);
  const choose = (o: string) => {
    const q = now();
    if (!q || s.reply) return;
    const right = o === rightOne(q);
    set({ reply: { picked: o, right } });
    if (right) {
      if (s.at < quiz.length && p.current.save.missed.some((m) => m.l === lesson.id && m.q === lesson.quiz.indexOf(q))) p.current.onFixed(lesson.quiz.indexOf(q));
      p.current.play(440, 554, 659);
      const calmer = heat.current ? RELIEF : RIGHT;
      heat.current = 0;
      return say([...talk(oneOf(calmer[level])), ...talk(q.why)], async () => {
        const me = run.current;
        await wait(600);
        if (run.current === me) nextQuestion();
      });
    }
    p.current.onMiss(lesson.quiz.indexOf(q));
    set({ mistakes: s.mistakes + 1, queue: [...s.queue, s.queue[s.at]] });
    navigator.vibrate?.(250);
    buzz();
    // He yells first, which gives his AI time to look at the answer they picked.
    const about = own || s.notes ? null : ask("wrong", o);
    const hot = ++heat.current;
    const line = oneOf((hot === TEMPER ? AVALANCHE : hot === 2 ? WARNING : YELL)[level]);
    if (hot === TEMPER) {
      heat.current = 0;
      setSnow(line);
    }
    say(talk(line, "yell"), async () => {
      const me = run.current;
      const r = about && (await soon(about, 6000));
      if (run.current !== me) return;
      say(talk(r && "said" in r ? r.said : q.why), async () => {
        const still = run.current;
        await wait(900);
        if (run.current === still) nextQuestion();
      });
    });
  };

  /** Something the student said or typed: an answer, a question, or "next". */
  const hear = async (words: string) => {
    const said = words.trim().slice(0, 400);
    if (!said || s.phase === "bell" || s.phase === "thinking") return;
    setTyped("");
    const q = now();
    if (q && !s.reply) {
      const i = matchAnswer(said, s.options);
      if (i >= 0 && !isQuestion(said)) return choose(s.options[i]);
    }
    const waiting = s.phase === "yours";
    if (!q && waiting && GO_ON.test(said)) return onward();
    // An answer to his question. He reacts to it as he starts the next part.
    if (!q && waiting && !s.notes && !own && !isQuestion(said)) {
      turns.current.push({ me: true, text: said });
      set({ said });
      return teach(s.page + 1);
    }
    // Anything else is a question. He answers it, then picks up where he stopped.
    const held = script.current;
    const me = halt();
    turns.current.push({ me: true, text: said });
    set({ said, phase: "thinking", paused: false });
    const r = await soon(ask(), 14000);
    if (run.current !== me) return;
    const answer = "said" in r ? r.said : NO_ANSWER[r.problem] ?? NO_ANSWER.down;
    if ("said" in r) {
      turns.current.push({ me: false, text: answer });
    }
    else turns.current.pop();
    say(talk(answer), () => {
      set({ said: "" });
      if (held.i < held.lines.length)
        return say(talk(BACK_TO_IT[level]), () => {
          script.current = held;
          go();
        });
      script.current = held;
      set({ caption: held.lines.at(-1) ?? s.caption });
      held.then();
    }, own && "said" in r && r.voice ? { said: r.said, note: r.voice } : undefined);
  };

  /** Moves on without an answer. */
  const onward = () => {
    if (s.at >= 0) return s.reply ? nextQuestion() : undefined;
    teach(s.page + 1);
  };

  const openEar = () => {
    if (hangEar.current) return;
    const close = () => {
      hangEar.current = null;
      set({ ear: "off" });
    };
    // Browsers say they've stopped right after they've heard something, and that isn't silence.
    let heard = false;
    hangEar.current = listen(
      (guesses) => {
        heard = true;
        close();
        set({ handsFree: true });
        const q = now();
        const best = q && !s.reply ? guesses.find((g) => !isQuestion(g) && matchAnswer(g, s.options) >= 0) : undefined;
        hear(best ?? guesses[0]);
      },
      (problem) => {
        if (heard) return;
        close();
        if (problem === "not-allowed" || problem === "service-not-allowed") set({ ear: "blocked", handsFree: false });
        else if (problem && problem !== "no-speech" && problem !== "aborted") set({ caption: { text: NOT_CLEAR[level][0], tone: "talk" } });
      },
    );
    set({ ear: hangEar.current ? "on" : "blocked" });
  };
  /** The big button: he stops talking and listens. Tapping it again changes their mind. */
  const raise = () => {
    if (s.ear === "on") {
      closeEar();
      draw((n) => n + 1);
      if (script.current.i < script.current.lines.length) go();
      return;
    }
    halt();
    set({ phase: "yours", paused: false });
    openEar();
  };
  const pause = () => {
    if (s.paused) return go();
    halt();
    set({ paused: true });
  };

  // The bell, and then he starts.
  useEffect(() => {
    const me = halt();
    (async () => {
      const ready = findRecorded();
      // The whole class is fetched while he talks, in the order he'll need it.
      if (own) {
        const saidPages = own.map(clean);
        const asked = quiz.flatMap((q) => [q.ask, q.why]);
        warmUp([...CLASS_HELLO[level], saidPages[0], YOUR_TURN[level], ...saidPages.slice(1), ...QUIZ_TIME[level], ...asked, "True, or false?", ...RIGHT[level], ...YELL[level], ...WARNING[level], ...RELIEF[level], ...AVALANCHE[level]].map((t) => talk(t).map((l) => l.text)));
      }
      for (let i = 0; i < 2; i++) {
        p.current.play(880, 1175);
        await wait(420);
        if (run.current !== me) return;
      }
      // Long enough for a slow connection, but the class never waits for ever.
      await Promise.race([ready, wait(5000)]);
      if (run.current !== me) return;
      teach(0);
    })();
    return () => void halt();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const { page, at, reply, phase, caption } = s;
  const idea = at < 0 ? pages[Math.max(0, page)] : null;
  const ex = now();
  const yelling = phase === "talking" && caption.tone === "yell";
  const mood: Mood = yelling ? "shout" : reply && !reply.right ? "shout" : phase === "thinking" ? "roll" : reply || phase === "yours" ? "smug" : "flat";
  const status = phase === "bell" ? "Starting" : s.paused ? "Paused" : s.ear === "on" ? "Listening to you" : phase === "thinking" ? "Thinking" : phase === "yours" ? "Waiting for you" : yelling ? "Yelling" : "Talking";
  const total = pages.length + quiz.length;
  const done = at < 0 ? Math.max(0, page) : pages.length + Math.min(at, quiz.length);
  const canHear = canListen() && s.ear !== "blocked";
  const midway = script.current.i < script.current.lines.length;
  // What tapping instead of talking can say.
  const chips = phase === "thinking" || phase === "bell" ? [] : ex ? (reply ? [] : ["Give me a hint"]) : s.notes ? [] : phase === "yours" && !midway ? ["I don't know"] : ["Say it more simply", "Give me an example"];
  return (
    <section className={`klass ${yelling ? "rage" : ""}`} aria-label="Live class with Lofi">
      {snow && <Avalanche line={snow} sound={!s.silent} onDone={() => setSnow("")} />}
      <header className="kbar">
        <button className="ico" aria-label="Leave the class" onClick={() => setLeaving(true)}><Icon name="close" /></button>
        <div className="ktitle"><strong>{lesson.title}</strong><div className="ksteps" role="img" aria-label={`Part ${Math.min(done + 1, total)} of ${total}`}>{Array.from({ length: total }, (_, i) => <i key={i} className={i < done ? "on" : i === done ? "now" : ""} />)}</div></div>
        {voices.length > 1 && !own && (
          <label className="kvoice"><span className="sr">Lofi&apos;s voice</span>
            <select value={voices.includes(voice) ? voice : ""} onChange={(e) => onVoice(e.target.value)}>
              <option value="">Voice</option>
              {voices.map((v) => <option key={v}>{v}</option>)}
            </select>
          </label>
        )}
      </header>

      <div className="kgrid">
        <div className="kcam">
          <div className={`tile him main ${phase === "talking" && !s.paused ? "on" : ""}`}>
            <div key={yelling ? "yell" : "calm"} className={`face ${phase === "talking" && !s.paused ? "chatty" : phase === "thinking" ? "hmm" : ""}`}><Teacher mood={mood} /></div>
            <span className="tname">Lofi<small>{status}</small></span>
          </div>
          <div className={`tile you ${s.ear === "on" ? "on" : ""}`}>
            <Avatar player={save} big />
            <span className="tname">{save.name.trim() || "You"}{s.ear === "on" && <span className="ear"><i /><i /><i /></span>}</span>
          </div>
        </div>

        <div className={`ktalk ${phase === "yours" && !ex ? "yours" : ""}`}>
          <div className="kcap">
          {s.said && <p className="mine">{s.said}</p>}
          <p className={`cap ${yelling ? "loud" : ""}`} aria-live="polite">{phase === "bell" ? "Class is starting…" : phase === "thinking" ? <span className="dots" aria-label="Lofi is thinking"><i /><i /><i /></span> : caption.text}</p>
          </div>
          <div className="kmore">
          {phase !== "bell" && !reply && (
            <>
              {chips.length > 0 && <div className="row">{chips.map((c) => <button key={c} className="chip" onClick={() => hear(c)}>{c}</button>)}</div>}
              <form onSubmit={(e) => { e.preventDefault(); hear(typed); }}>
                <input aria-label="Say something to Lofi" placeholder={s.notes ? "Say next, or ask him something" : ex ? "Type A, B, C or D" : phase === "yours" && !midway ? "Type your answer" : "Ask him anything"} maxLength={400} value={typed} onFocus={() => s.ear === "on" && (closeEar(), draw((n) => n + 1))} onChange={(e) => setTyped(e.target.value)} />
                <button aria-label="Send" disabled={!typed.trim() || phase === "thinking"}><Icon name="right" /></button>
              </form>
            </>
          )}
          {s.notes !== "login" && FROM_NOTES[s.notes] && <p className="mute small">{FROM_NOTES[s.notes]}</p>}
          {!voices.length && !own && <p className="mute small">This browser has no voice, so Lofi is using captions.</p>}
          {s.ear === "blocked" && <p className="mute small">The microphone is off or this browser can&apos;t listen, so type or tap instead.</p>}
          <p className="mute small">{s.notes === "login" ? FROM_NOTES.login : "Lofi is an AI run by Groq, and can be wrong."} Your browser may use its own service to hear you.</p>
          </div>
        </div>

        <div className="kboard" key={ex ? `q${at}` : `p${page}`}>
          {idea && (page < 0 ? <div className="kwait"><p>{lesson.goal}</p></div> : <IdeaView idea={idea} picture={lesson.picture} first={page === 0} />)}
          {ex && (
            <>
              <p className="tag">{at >= quiz.length ? "You missed this one. Again." : `Question ${at + 1} of ${quiz.length}`}</p>
              <h2 className="q">{ex.ask}</h2>
              <div className="opts one">
                {s.options.map((o, i) => (
                  <button key={o} data-right={o === rightOne(ex)} disabled={!!reply} className={reply && o === rightOne(ex) ? "yes" : reply?.picked === o ? "no" : ""} onClick={() => choose(o)}>
                    <b>{ex.kind === "pick" ? "ABCD"[i] : o[0]}</b>{o}
                  </button>
                ))}
              </div>
              {reply && <p className="why"><strong>{reply.right ? "Right." : "Wrong."}</strong> {ex.why}</p>}
            </>
          )}
        </div>
      </div>

      <nav className="kctl" aria-label="Class controls">
        <button aria-pressed={s.silent} aria-label={s.silent ? "Turn his voice on" : "Turn his voice off"} onClick={() => { set({ silent: !s.silent }); if (phase === "talking" && !s.paused) go(); }}><Icon name={s.silent ? "soundOff" : "soundOn"} /></button>
        <button aria-label={s.paused ? "Resume" : "Pause"} disabled={phase !== "talking" && !s.paused} onClick={pause}><Icon name={s.paused ? "play" : "pause"} /></button>
        {canHear ? (
          <button className={`speak ${s.ear === "on" ? "hot" : ""}`} disabled={phase === "bell" || phase === "thinking" || !!reply} onClick={raise}><Icon name={phase === "yours" || s.ear === "on" ? "mic" : "hand"} />{s.ear === "on" ? "Listening…" : phase === "yours" ? "Answer" : "Raise your hand"}</button>
        ) : (
          <button className="speak" disabled={phase === "bell" || phase === "thinking" || (!!ex && !reply)} onClick={onward}><Icon name="right" />Next</button>
        )}
        <button aria-label="Say it again" disabled={phase === "bell" || phase === "thinking" || !!reply} onClick={() => { script.current.i = 0; go(); }}><Icon name="again" /></button>
        <button aria-label="Next" disabled={phase === "bell" || phase === "thinking" || (!!ex && !reply)} onClick={onward}><Icon name="skip" /></button>
      </nav>
      {leaving && <Quit title="Leave the class?" text="You'll start this lesson again next time. Lofi will act like he doesn't care." stay="Stay in class" onStay={() => setLeaving(false)} onLeave={onLeave} />}
    </section>
  );
}
