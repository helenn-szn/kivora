"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { CAN_EMAIL, LINK_SAID, forgotPassword, hasGoogle, logIn, newPassword, namesTaken, signUp, withGoogle } from "@/lib/account.ts";
import { HOLD_SAID, canHold, type HeldNow } from "@/lib/deposit.ts";
import { STAKE, stakeIn, dealFor, doneIn, finished, freeLesson, lessonsIn, minutesIn, pathFor, type Course } from "@/lib/courses.ts";
import { KNOW, minutesFor, quizSize, type Know, type Lesson } from "@/lib/course.ts";
import { YEARS } from "@/lib/lessons/camp.ts";
import { KIVO, randomFish, type Fish } from "@/lib/fish.ts";
import { rankFor, shuffle } from "@/lib/game.ts";
import type { Save } from "@/lib/save.ts";
import { Avatar, FishPic, Icon, Icon3 } from "./bits.tsx";
import { Modes, Rude, toSquare } from "./Editor.tsx";
import { Outline, type OutlineProps } from "./Path.tsx";
import { Art, ownerNote } from "./CourseArt.tsx";
import { Poster } from "./Picture.tsx";
import { Pop } from "./Pop.tsx";
import { Sticker } from "./Badges.tsx";
import { BADGES } from "@/lib/badges.ts";

// Wallets only exist in the browser, so this part loads there.
const Claim = dynamic(() => import("./Claim.tsx"), { ssr: false, loading: () => <section className="card claim"><p className="mute">Loading your certificate…</p></section> });
const Hold = dynamic(() => import("./Hold.tsx"), { ssr: false, loading: () => <button className="btn light" disabled>Getting it ready…</button> });
const WalletLogin = dynamic(() => import("./WalletLogin.tsx"), { ssr: false, loading: () => <button type="button" className="btn light" disabled><Icon name="wallet" />Connect Sui wallet</button> });

/** A password box that can show what's typed. */
function PasswordBox({ label = "Password", old }: { label?: string; /** They already have this password, rather than picking one. */ old?: boolean }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="pass">
      <label htmlFor="password">{label}</label>
      <span>
        <input id="password" type={shown ? "text" : "password"} name="password" placeholder={old ? "Your password" : "8 characters or more"} autoComplete={old ? "current-password" : "new-password"} autoCapitalize="none" autoCorrect="off" spellCheck={false} minLength={old ? undefined : 8} maxLength={72} required />
        <button type="button" aria-label={shown ? "Hide password" : "Show password"} onClick={() => setShown(!shown)}>{shown ? "Hide" : "Show"}</button>
      </span>
    </div>
  );
}

/** Where the link in a password email leads. */
export function NewPassword({ email, onDone }: { email: string; onDone: () => void }) {
  const [said, setSaid] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <section className="welcome reset">
      <div className="pitch">
        <span className="brand">Kivora</span>
        <h1>Forgot it already?</h1>
        <p>Kivo isn&apos;t surprised. Pick one you&apos;ll remember.</p>
      </div>
      <div className="panel">
        <div>
          <h2>Pick a new password</h2>
          <p className="mute">For {email}</p>
        </div>
        <form
          className="wform"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            const no = await newPassword(String(new FormData(e.currentTarget).get("password")));
            setBusy(false);
            setSaid(no);
            if (!no) onDone();
          }}
        >
          <PasswordBox label="New password" />
          {said && <p className="said" role="alert">{said}</p>}
          <button className="btn ink" disabled={busy}>{busy ? "Saving…" : "Save and go in"}</button>
          <button type="button" className="textlink" onClick={onDone}>Keep my old password</button>
        </form>
      </div>
    </section>
  );
}

/** The first screen: a new account, or back into an old one. */
export function Welcome({ problem, start, tried, onTry, onBack }: { problem: string; /** Whether to open on logging in. */ start?: boolean; /** Back to the first page, if they came from there. */ onBack?: () => void; /** They've done a lesson, and need an account to keep it. */ tried: boolean; onTry: (call: boolean) => void }) {
  const [login, setLogin] = useState(!!start);
  const [google, setGoogle] = useState(false);
  const [said, setSaid] = useState(LINK_SAID);
  const [busy, setBusy] = useState(false);
  /** Asking for a password email, and then the address it went to. */
  const [forgot, setForgot] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const [email, setEmail] = useState("");
  useEffect(() => void hasGoogle().then(setGoogle), []);
  const run = async (task: Promise<string>) => {
    setBusy(true);
    setSaid(await task);
    setBusy(false);
  };
  const pick = (to: boolean) => () => {
    setLogin(to);
    setForgot(false);
    setSentTo("");
    setSaid("");
  };
  return (
    <section className="welcome">
      <div className="pitch">
        <div className="wtop">{onBack && <button className="ico" aria-label="Back" onClick={onBack}><Icon name="left" /></button>}<span className="brand">Kivora</span></div>
        <h1>Learn Sui from a teacher who talks back</h1>
        <p>Live classes, battles and contests, run by one very rude pufferfish.</p>
        <div className="tryit">
          <button className="btn light" onClick={() => onTry(true)}><Icon name="mic" />{tried ? "Take it again" : "Try a class now"}</button>
          <button className="btn ghosty" onClick={() => onTry(false)}><Icon name="book" />Read a lesson</button>
        </div>
        <Preview />
      </div>
      <div className="panel">
        <div className="tabs" role="group" aria-label="New or returning"><button aria-pressed={!login} onClick={pick(false)}>Sign up</button><button aria-pressed={login} onClick={pick(true)}>Log in</button></div>
        {forgot ? (
          <>
            <div>
              <h2>{sentTo ? "Check your email" : "Forgot your password?"}</h2>
              <p className="mute">{sentTo ? `If ${sentTo} has a Kivora account, a link is on its way. Open it on this device to pick a new password. Look in spam too.` : "Type your email and we'll send you a link to pick a new one."}</p>
            </div>
            <form
              className="wform"
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                const no = await forgotPassword(email.trim());
                setBusy(false);
                setSaid(no);
                if (!no) setSentTo(email.trim());
              }}
            >
              {!sentTo && <label>Email<input type="email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required /></label>}
              {said && <p className="said" role="alert">{said}</p>}
              {!sentTo && <button className="btn ink" disabled={busy}>{busy ? "Sending…" : "Send me the link"}</button>}
              <button type="button" className={sentTo ? "btn ink" : "textlink"} onClick={pick(true)}>Back to log in</button>
            </form>
          </>
        ) : (
          <>
        <div>
          <h2>{login ? "You came back" : tried ? "Keep your progress" : "Create your account"}</h2>
          <p className="mute">{login ? "Your courses are where you left them. So is Kivo." : tried ? "Your lessons and XP move into your new account." : "It's free, and so is your first lesson."}</p>
        </div>
        <form
          className="wform"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            run((login ? logIn : signUp)(String(f.get("email")).trim(), String(f.get("password"))));
          }}
        >
          <WalletLogin onSay={setSaid} />
          {google && <button type="button" className="btn light" disabled={busy} onClick={() => run(withGoogle())}><Google />Continue with Google</button>}
          <span className="or">or use your email</span>
          <label>Email<input type="email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required /></label>
          <PasswordBox key={String(login)} old={login} />
          {login && CAN_EMAIL && <button type="button" className="textlink end" onClick={() => { setForgot(true); setSaid(""); }}>Forgot password?</button>}
          {(said || problem) && <p className="said" role="alert">{said || problem}</p>}
          <button className="btn ink" disabled={busy}>{busy ? "One moment…" : login ? "Log in" : "Create account"}</button>
        </form>
          </>
        )}
      </div>
    </section>
  );
}

/** A peek at the app beside the form: a class in progress, two courses and a few badges. */
const Preview = () => (
  <div className="peek" aria-hidden="true">
    <div className="pk1">
      <div className="pkcam"><div className="face chatty"><FishPic fish={KIVO} /></div><span className="tname">Kivo<small>Talking</small></span></div>
      <div className="pksay"><p className="his">So who can spend your coins?</p><p className="mine">Whoever has my key?</p><p className="his">Correct. I had an insult ready and everything.</p></div>
    </div>
    <div className="pk2"><Art name="zero" /><strong>Sui from zero</strong><small>First lesson free</small></div>
    <div className="pk3"><Art name="nft" /><strong>NFTs</strong><small>Owning things</small></div>
    <div className="pk4">{[1, 3, 7].map((i) => <Sticker key={i} badge={BADGES[i]} on />)}</div>
  </div>
);

/** Three short steps after signing up: who you are, what you know, how you want to learn. */
export function Setup({ save, onChange, onName, onDone }: { save: Save; onChange: (s: Partial<Save>) => void; onName: (name: string) => Promise<string>; onDone: () => void }) {
  const [step, setStep] = useState(0);
  const [know, setKnow] = useState<Know | null>(null);
  const [name, setName] = useState(save.name);
  const [says, setSays] = useState("");
  const line = [says, KNOW.find((k) => k.id === know)?.reply ?? "Be honest. I'll find out anyway.", "Last question. Choose how you want to suffer."][step];
  return (
    <div className="setup">
      <aside className="idcard main">
        <span className="brand">Kivora</span>
        <div className="you">
          <Avatar player={save} big />
          <div><strong className={name.trim() ? "" : "blank"}>{name.trim() || "Your name"}</strong><small>{rankFor(save.xp)}</small></div>
        </div>
        <div className="wart" aria-live="polite"><span className="kivo"><FishPic fish={KIVO} mood={step === 1 && know ? "smug" : "flat"} /></span><p>{line}</p></div>
      </aside>
      <section className="ask">
        <div className="sttop">{step > 0 && <button className="ico" aria-label="Back" onClick={() => setStep(step - 1)}><Icon name="left" /></button>}<div className="steps" role="img" aria-label={`Step ${step + 1} of 3`}>{[0, 1, 2].map((i) => <i key={i} className={i <= step ? "on" : ""} />)}</div></div>
        {step === 0 && <Who save={save} name={name} onType={setName} onSay={setSays} onChange={onChange} onDone={async () => { const no = await onName(name.trim()); if (!no) setStep(1); return no; }} />}
        {step === 1 && (
          <>
            <h1>What&apos;s your level?</h1>
            <p className="mute">Your courses and lessons change to fit. You can switch any time.</p>
            <div className="pickone">
              {KNOW.map((k) => <button key={k.id} aria-pressed={know === k.id} onClick={() => { setKnow(k.id); onChange({ know: k.id }); }}><strong>{k.name}</strong><small>{k.about}</small></button>)}
            </div>
            {know && <div className="plan" aria-live="polite"><span className="f">Your path</span><ol>{pathFor(know).map((c) => <li key={c.id}>{c.name}</li>)}</ol></div>}
            <button className="btn" disabled={!know} onClick={() => setStep(2)}>Continue</button>
          </>
        )}
        {step === 2 && (
          <>
            <h1>Set up your teacher</h1>
            <Modes mode={save.mode} onMode={(mode) => onChange({ mode })} />
            <Rude level={save.level} onLevel={(level) => onChange({ level })} />
            <button className="btn" onClick={onDone}>Let&apos;s go</button>
          </>
        )}
      </section>
    </div>
  );
}

const MOST = 14;
/** Names close to the one they wanted. */
const ideasFor = (name: string) => {
  const n = 10 + Math.floor(Math.random() * 89);
  return [`${name}${n}`, `its${name}`, `hey${name}`, `the${name}`, `${name}onsui`, `${name}_${n}`].filter((x) => x.length <= MOST);
};
/** Six different fish, with the player's own first. */
const sixFish = (mine: Fish): Fish[] => [mine, ...shuffle([0, 1, 2, 3, 4, 5, 6].filter((c) => c !== mine.c)).slice(0, 5).map((c) => ({ ...randomFish(), c }))];
const same = (a: Fish, b: Fish) => a.c === b.c && a.w === b.w && a.e === b.e && a.x === b.x;

type WhoProps = { save: Save; name: string; onType: (n: string) => void; onSay: (s: string) => void; onChange: (s: Partial<Save>) => void; onDone: () => Promise<string> };

/** The name and the face. The name is checked while they type. */
function Who({ save, name, onType, onSay, onChange, onDone }: WhoProps) {
  const [fish, setFish] = useState(() => sixFish(save.fish));
  const [check, setCheck] = useState<{ name: string; taken: boolean; ideas: string[] } | null>(null);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const want = name.trim();
  const known = check?.name === want ? check : null;

  useEffect(() => {
    if (!want) return;
    let old = false;
    const t = setTimeout(async () => {
      const ideas = ideasFor(want);
      const taken = await namesTaken([want, ...ideas]);
      if (!old) setCheck({ name: want, taken: taken.includes(want), ideas: ideas.filter((x) => !taken.includes(x)).slice(0, 3) });
    }, 350);
    return () => {
      old = true;
      clearTimeout(t);
    };
  }, [want]);
  const says = !want ? "Well? I need something to call you." : known?.taken ? `There's already a ${want}. One was enough.` : known ? "Fine. I'll try to remember it." : "Go on. I'm waiting.";
  useEffect(() => onSay(says), [says]);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setProblem(await onDone());
        setBusy(false);
      }}
    >
      <h1>Who&apos;s asking?</h1>
      <p className="mute">Pick a name and a face. Other players see both.</p>
      <div className="namebox">
        <label className="f" htmlFor="name">Name</label>
        <div className={known ? (known.taken ? "no" : "yes") : ""}>
          <input id="name" type="text" maxLength={MOST} autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder="What should Kivo call you?" value={name} aria-describedby="namesays" onChange={(e) => { onType(e.target.value); setProblem(""); }} />
          {known && !known.taken && <Icon name="tick" />}
        </div>
        <p id="namesays" className={problem || known?.taken ? "err" : "mute"} aria-live="polite">{problem || (!known ? `Up to ${MOST} letters` : known.taken ? "Someone already has that name." : "It's yours if you want it.")}</p>
        {known?.taken && known.ideas.length > 0 && (
          <div className="row"><span className="mute">Free:</span>{known.ideas.map((x) => <button key={x} type="button" className="chip" onClick={() => onType(x)}>{x}</button>)}</div>
        )}
      </div>
      <fieldset className="faces">
        <legend className="f">Face</legend>
        {fish.map((f, i) => (
          <button key={i} type="button" aria-label={`Fish ${i + 1}`} aria-pressed={!save.img && same(f, save.fish)} onClick={() => onChange({ fish: f, img: "" })}><Avatar player={{ name: "", img: "", fish: f }} /></button>
        ))}
        <button type="button" className="tool" onClick={() => { const six = sixFish(randomFish()); setFish(six); onChange({ fish: six[0], img: "" }); }}><Icon name="again" /><small>More</small></button>
        <label className={`tool ${save.img ? "on" : ""}`}>
          {save.img ? <Avatar player={save} /> : <><Icon name="photo" /><small>Photo</small></>}
          <input
            type="file"
            accept="image/*"
            aria-label="Use my picture"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              try {
                onChange({ img: await toSquare(file) });
                setProblem("");
              } catch {
                setProblem("That file didn't open. Try a JPG or PNG picture.");
              }
            }}
          />
        </label>
      </fieldset>
      {save.img && <p className="mute">Your picture stays on this device. Other players see your fish.</p>}
      <button className="btn" disabled={busy || !want || known?.taken}>{busy ? "Saving…" : "Continue"}</button>
    </form>
  );
}

const Google = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285f4" d="M22.500 12.200c0-.8-.1-1.500-.2-2.200H12v4.300h5.900a5 5 0 0 1-2.200 3.300v2.800h3.600c2.100-2 3.200-4.800 3.200-8.200Z" />
    <path fill="#34a853" d="M12 23c3 0 5.500-1 7.300-2.700l-3.600-2.700c-1 .7-2.200 1-3.700 1-2.900 0-5.300-1.900-6.200-4.500H2.200v2.800A11 11 0 0 0 12 23Z" />
    <path fill="#fbbc05" d="M5.800 14.100a6.600 6.600 0 0 1 0-4.200V7H2.200a11 11 0 0 0 0 9.900Z" />
    <path fill="#ea4335" d="M12 5.400c1.600 0 3 .6 4.200 1.600l3.200-3.100A11 11 0 0 0 2.200 7l3.600 2.900C6.700 7.300 9.100 5.400 12 5.400Z" />
  </svg>
);

type PageProps = { course: Course; save: Save; outline: OutlineProps; onBack: () => void; onCommit: () => void; onTry: () => void; onGo: () => void; onClaim: (to: string) => Promise<string> };

/** One course: what it is, what's inside, and the way in. */
export function CoursePage({ course: c, save, outline, onBack, onCommit, onTry, onGo, onClaim }: PageProps) {
  const deal = dealFor(save, c);
  const n = lessonsIn(c, save.know).length;
  const done = doneIn(save, c);
  const tried = save.lessons.includes(freeLesson(c, save.know).id);
  const [title, line, button, act] =
    deal === "free" ? finished(save, c) ? ["All done", "Kivo has nothing left to say. Enjoy the quiet.", "Again", onGo] : ["Free from start to finish", "No deposit needed", done ? "Continue" : "Start", onGo]
    : deal === "back" ? [`${stakeIn(save, c)} back in your wallet`, "You kept your word. Kivo is pretending not to care.", "Again", onGo]
    : deal === "on" && finished(save, c) ? [`${stakeIn(save, c)} is on its way back`, "Sui usually needs a few seconds.", "Again", onGo]
    : deal === "on" ? [`${stakeIn(save, c)} on this one`, "Finish and it all comes back. Take as long as you need.", "Continue", onGo]
    : tried ? [`Unlock it with $${STAKE}`, "Finish and it all comes back, however long you take", "Unlock", onCommit]
    : ["First lesson free", `Like it? The rest unlocks with $${STAKE} you get back`, "Try it", onTry] as const;
  return (
    <div className="cpage">
      <section className={c.free ? "ctop2 main" : `ctop2 lit lk-${c.id}`}>
        {!c.free && <Art name={c.id} />}
        <div className="cin">
          <button className="ico" aria-label="Back" onClick={onBack}><Icon name="left" /></button>
          <h1>{c.name}</h1>
          <p>{c.about}</p>
          <div className="facts"><span>{n} lessons</span><span>{minutesIn(c, save.know)} min</span><span>{c.tag}</span></div>
          {c.free ? <button className="btn go" onClick={act}>{button}<Icon name="right" /></button> : <div className="deal"><button className="btn go" onClick={act}>{button}</button><span><strong>{title}</strong>{line}</span></div>}
          {deal !== "none" && <div className="hprog"><div className="meter"><i style={{ width: `${(done / n) * 100}%` }} /></div><span>{done} of {n}</span></div>}
        </div>
      </section>
      <div className={c.free ? "home wide" : "home course"}>
        <div className="col">
          {finished(save, c) && <Claim course={c.name} mine={save.certificates[c.id]} onClaim={onClaim} />}
          {c.free ? <Events course={c} save={save} outline={outline} /> : <Outline {...outline} course={c} />}
          {save.held[c.id] && <HeldLink held={save.held[c.id]} />}
          {ownerNote(c.id) && <p className="mute small">{ownerNote(c.id)}</p>}
        </div>
      </div>
    </div>
  );
}

/** Lets anyone check the deposit without taking our word for it. */
const HeldLink = ({ held }: { held: Save["held"][string] }) => (
  <p className="mute small">
    {held.back === "yes" ? "Your deposit went back to your wallet." : <a href={held.back ? `https://suiscan.xyz/testnet/tx/${held.back}` : `https://suiscan.xyz/testnet/object/${held.id}`} target="_blank" rel="noreferrer">{held.back ? "See your deposit going back to you, on Sui" : "See your deposit on Sui"}</a>}
  </p>
);

/** Basecamp: a poster for each year, which opens that year's lessons, and then the battle. */
function Events({ course: c, save, outline }: { course: Course; save: Save; outline: OutlineProps }) {
  const [open, setOpen] = useState<(typeof YEARS)[number] | null>(null);
  const [stage] = c.stages;
  const lessons = lessonsIn(c, save.know);
  const finishedIn = (ls: Lesson[]) => ls.filter((l) => save.lessons.includes(l.id)).length;
  const of = (y: (typeof YEARS)[number]) => lessons.filter((l) => l.picture === y.picture);
  return (
    <>
      <h2>Pick a year</h2>
      <div className="events">
        {YEARS.map((y) => {
          const mine = of(y);
          const done = finishedIn(mine);
          return (
            <div key={y.year} className={`event ${y.picture}`}>
              <Poster name={y.picture} />
              <button className="open" onClick={() => setOpen(y)}>
                {done === mine.length && <span className="seen"><Icon name="tick" />Done</span>}
                <b>{y.year}</b>
                <strong>{y.city}</strong>
                <span>{y.about}</span>
                <small>{mine.length} lessons, {mine.reduce((n, l) => n + minutesFor(l, save.know), 0)} min</small>
                <em>{done && done < mine.length ? `${done} of ${mine.length} done` : "See the lessons"}</em>
              </button>
            </div>
          );
        })}
      </div>
      <button className="vsbar" onClick={() => outline.onBattle(stage)}>
        <span className="kivo"><FishPic fish={KIVO} mood="smug" /></span>
        <span><strong>{finishedIn(lessons) === lessons.length ? "Now battle Kivo" : "Know it already? Battle Kivo"}</strong><small>Five questions about all three years</small></span>
        <Icon name="right" />
      </button>
      {open && (
        <Pop label={`${open.city} ${open.year}`} className={`yearbox ${open.picture}`} onClose={() => setOpen(null)}>
          <header><Poster name={open.picture} /><h2>{open.city} {open.year}</h2></header>
          <ol>
            {of(open).map((l, i) => {
              const done = save.lessons.includes(l.id);
              return (
                <li key={l.id}>
                  <button className="go1" onClick={() => outline.onLesson(stage, l)}>
                    <span className={done ? "num ok" : "num on"}>{done ? <Icon name="tick" color="#157a3e" /> : i + 1}</span>
                    <span><strong>{l.title}</strong><small>{l.goal}</small><small className="meta">{minutesFor(l, save.know)} min, {quizSize(l, save.know)} questions</small></span>
                  </button>
                  <button className="phone" aria-label={`Join a live class about ${l.title}`} onClick={() => outline.onCall(stage, l)}><Icon3 name="mic" /></button>
                </li>
              );
            })}
          </ol>
        </Pop>
      )}
    </>
  );
}

type CommitProps = { course: Course; save: Save; onBack: () => void; onPay: () => void; onAdd: () => void; onAsk: () => Promise<HeldNow | { problem: string }>; onHeld: (now: HeldNow) => void };
/** The commitment, after the free lesson. It's held on Sui Testnet, or in test dollars for anyone without a wallet. */
export function Commit({ course: c, save, onBack, onPay, onAdd, onAsk, onHeld }: CommitProps) {
  const short = save.wallet < STAKE;
  const [sui, setSui] = useState(canHold);
  const what = sui ? HOLD_SAID : `$${STAKE}`;
  return (
    <section className="commit main">
      <div className="cin">
        <button className="ico" aria-label="Back" onClick={onBack}><Icon name="left" /></button>
        <div className="note"><span className="kivo"><FishPic fish={KIVO} mood="smug" /></span><p>People quit free things. Let&apos;s make this one count.</p></div>
        <p className={sui ? "amount coin" : "amount"}>{what}</p>
        <h1>A promise to finish {c.name}</h1>
        <ol>
          <li><b>Now</b>{what} leaves your wallet and is held {sui ? "on Sui. Nobody can spend it, not even us" : "for you"}.</li>
          <li><b>Your pace</b>Finish the lessons and win the battles. There&apos;s no deadline.</li>
          <li><b>Done</b>{sui ? `All ${what} goes back to the wallet it came from, and we pay the fee.` : `All ${what} comes back to you.`}</li>
        </ol>
        {sui ? <Hold course={c} onAsk={onAsk} onHeld={onHeld} /> : (
          <>
            <button className="btn light" onClick={short ? onAdd : onPay}>{short ? "Add test dollars first" : `Commit $${STAKE}`}</button>
            <p className="test">You have ${save.wallet} in test dollars. No real money moves.</p>
          </>
        )}
        {canHold && <button className="swap" onClick={() => setSui(!sui)}>{sui ? "No wallet? Use test dollars" : "Hold it on Sui instead"}</button>}
      </div>
    </section>
  );
}
