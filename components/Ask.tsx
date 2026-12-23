"use client";
import { useEffect, useRef, useState } from "react";
import { askKivo } from "@/lib/account.ts";
import { KIVO, type Mood } from "@/lib/fish.ts";
import type { Here, Turn } from "@/lib/kivo.ts";
import { NO_ANSWER } from "@/lib/roasts.ts";
import type { Save } from "@/lib/save.ts";
import { canListen, listen, sayOne, sentences } from "@/lib/voice.ts";
import { FishPic, Icon } from "./bits.tsx";

const HELLO = ["Go on. Ask me something. I'll pretend it's a good question.", "What do you want to know? Make it worth waking up for.", "What the hell do you want to know now?"];
type About = Pick<Save, "missed" | "know" | "level" | "name" | "voice">;
type Props = { onMemory?: () => void; save: About; /** Set when they ask from inside a lesson. */ here?: Here; onLeave: () => void };

/** A chat with Kivo's AI: ask anything about the courses, by typing or out loud. */
export function Ask({ save, here, onLeave, onMemory }: Props) {
  const starters = here ? ["Explain that more simply", "Show me a real example", "Why does it matter?"] : [...(save.missed.length ? ["Roast my mistakes"] : []), "What should I learn next?", "How are gas fees worked out?", "Why would anyone use Sui?"].slice(0, 3);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [left, setLeft] = useState<number | null>(null);
  const [silent, setSilent] = useState(false);
  const [talking, setTalking] = useState(false);
  const [ear, setEar] = useState<"off" | "on" | "blocked">("off");
  const hush = useRef(() => {});
  const hangEar = useRef<(() => void) | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const quiet = useRef(false);
  quiet.current = silent;

  useEffect(() => () => {
    hush.current();
    hangEar.current?.();
  }, []);
  // The braces matter: some browsers return a promise here, and React would call it.
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [turns, busy, problem]);

  const speak = async (said: string) => {
    let live = true;
    let stop = () => {};
    hush.current = () => {
      live = false;
      stop();
      setTalking(false);
    };
    if (quiet.current) return;
    setTalking(true);
    for (const s of sentences(said)) {
      if (!live) return;
      const one = sayOne(s, save.level > 0 && /!$/.test(s) ? "yell" : "talk", save.voice, false);
      stop = one.stop;
      await one.done;
    }
    if (live) setTalking(false);
  };

  const send = async (words: string) => {
    const said = words.trim();
    if (!said || busy) return;
    hush.current();
    const next = [...turns, { me: true, text: said }];
    setTurns(next);
    setText("");
    setProblem("");
    setBusy(true);
    const r = await askKivo({ turns: next.slice(-7), missed: save.missed, know: save.know, level: save.level, name: save.name, here });
    setBusy(false);
    if ("problem" in r) {
      // Put the question back, so nothing they typed is lost.
      setTurns(turns);
      setText(said);
      return setProblem(NO_ANSWER[r.problem] ?? NO_ANSWER.down);
    }
    setTurns([...next, { me: false, text: r.said }]);
    setLeft(r.left);
    speak(r.said);
  };

  const talk = () => {
    if (hangEar.current) {
      hangEar.current();
      hangEar.current = null;
      return setEar("off");
    }
    hush.current();
    setProblem("");
    hangEar.current = listen(
      (guesses) => {
        hangEar.current = null;
        setEar("off");
        send(guesses[0].slice(0, 400));
      },
      (why) => {
        hangEar.current = null;
        const blocked = why === "not-allowed" || why === "service-not-allowed";
        setEar(blocked ? "blocked" : "off");
        if (why) setProblem(blocked ? "The microphone is blocked, so type your question instead." : "Didn't catch that. Say it again, or type it.");
      },
    );
    setEar(hangEar.current ? "on" : "blocked");
  };

  const mood: Mood = busy ? "flat" : talking && save.level === 2 ? "shout" : turns.length ? "smug" : "flat";
  return (
    <section className={`asking ${here ? "over" : ""}`} aria-label="Ask Kivo">
      <header>
        <button className="ico" aria-label={here ? "Back to the lesson" : "Back"} onClick={onLeave}><Icon name="left" /></button>
        <div className={`face ${talking ? "chatty" : ""}`}><FishPic fish={KIVO} mood={mood} /></div>
        <div><h1>Kivo</h1><span>{busy ? "Thinking…" : ear === "on" ? "Listening…" : talking ? "Talking" : "Live"}</span></div>
        {onMemory && <button className="handup" onClick={onMemory}><Icon name="lock" />Memory</button>}
        <button className="ico" aria-pressed={silent} aria-label={silent ? "Turn his voice on" : "Turn his voice off"} onClick={() => { if (!silent) hush.current(); setSilent(!silent); }}><Icon name={silent ? "soundOff" : "soundOn"} /></button>
      </header>
      <div className="talkbox" aria-live="polite">
        <p className="his">{HELLO[save.level]}</p>
        {turns.map((t, i) => <p key={i} className={t.me ? "mine" : "his"}>{t.text}</p>)}
        {busy && <p className="his dots" aria-label="Kivo is thinking"><i /><i /><i /></p>}
        {!turns.length && <div className="row">{starters.map((s) => <button key={s} disabled={busy} onClick={() => send(s)}>{s}</button>)}</div>}
        {problem && <p className="oops" role="alert">{problem}</p>}
        <div ref={end} />
      </div>
      <footer>
        <form onSubmit={(e) => { e.preventDefault(); send(text); }}>
          <input aria-label="Your question" placeholder="Ask about Sui…" maxLength={400} value={text} onChange={(e) => setText(e.target.value)} />
          {!text.trim() && canListen() && ear !== "blocked" ? (
            <button type="button" className={ear === "on" ? "hot" : ""} aria-label={ear === "on" ? "Stop listening" : "Ask out loud"} disabled={busy} onClick={talk}><Icon name="mic" /></button>
          ) : (
            <button aria-label="Send" disabled={busy || !text.trim()}><Icon name="right" /></button>
          )}
        </form>
        <p>{left !== null && left <= 5 ? `${left} questions left today. ` : ""}Kivo is an AI and can be wrong. Your questions, and a few related older ones, go to Groq, who run it. Never share a password or recovery phrase.</p>
      </footer>
    </section>
  );
}
