"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { CAN_EMAIL, LINK_SAID, forgotPassword, logIn, newPassword, namesTaken, signUp } from "@/lib/account.ts";
import { HOLD_SAID, canHold, type HeldNow } from "@/lib/deposit.ts";
import { PRICE, STAKE, stakeIn, dealFor, doneIn, finished, freeLesson, lessonsIn, minutesIn, pathFor, type Course } from "@/lib/courses.ts";
import { certLevel } from "@/lib/certlook.ts";
import { KNOW, minutesFor, quizSize, type Know, type Lesson } from "@/lib/course.ts";
import { YEARS } from "@/lib/lessons/camp.ts";
import { FACES, randomFish, type Fish, type Mood } from "@/lib/fish.ts";
import { rankFor, shuffle } from "@/lib/game.ts";
import type { Save } from "@/lib/save.ts";
import { Brand, Avatar, follow, Icon, Icon3, GoogleMark, Teacher } from "./bits.tsx";
import { Rude, toSquare } from "./Editor.tsx";
import { Outline, type OutlineProps } from "./Path.tsx";
import { Art, ownerNote } from "./CourseArt.tsx";
import { Poster } from "./Picture.tsx";
import { Pop } from "./Pop.tsx";

// Wallets only exist in the browser, so this part loads there.
const Claim = dynamic(() => import("./Claim.tsx"), { ssr: false, loading: () => <section className="card claim"><p className="mute">Loading your certificate…</p></section> });
const Hold = dynamic(() => import("./Hold.tsx"), { ssr: false, loading: () => <button className="btn light" disabled>Getting it ready…</button> });
const WalletLogin = dynamic(() => import("./WalletLogin.tsx"), { ssr: false, loading: () => <><button type="button" className="btn" disabled><span className="gmark"><GoogleMark /></span>Continue with Google</button><button type="button" className="btn alt" disabled><Icon name="mail" />Continue with email</button></> });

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
        <Brand />
        <h1>Forgot it already?</h1>
        <p>Lofi isn&apos;t surprised. Pick one you&apos;ll remember.</p>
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

/** The first screen: a new account, or back into an old one. Lofi watches, and looks away for the password. */
export function Welcome({ problem, start, tried, onTry, onBack }: { problem: string; /** Whether to open on logging in. */ start?: boolean; /** Back to the first page, if they came from there. */ onBack?: () => void; /** They've done a lesson, and need an account to keep it. */ tried: boolean; onTry: (call: boolean) => void }) {
  const [login, setLogin] = useState(!!start);
  const [said, setSaid] = useState(LINK_SAID);
  const [busy, setBusy] = useState(false);
  /** The ways in, then the email form, or asking for a password email and the address it went to. */
  const [step, setStep] = useState<"ways" | "email" | "forgot" | "sent">("ways");
  const [email, setEmail] = useState("");
  const [secret, setSecret] = useState(false);
  const run = async (task: Promise<string>) => {
    setBusy(true);
    const no = await task;
    setSaid(no);
    setBusy(false);
    return no;
  };
  const go = (to: typeof step, back = login) => {
    setStep(to);
    setLogin(back);
    setSecret(false);
    setSaid("");
  };
  const wrong = said || problem;
  const line = secret ? "I'm not looking." : wrong ? "Well, that went badly." : step === "forgot" ? "Forgot it already?" : step === "sent" ? "Now go and look." : step === "email" ? "Go on. I don't bite." : login ? "You came back. I'm almost touched." : tried ? "You survived. Now sign up." : "I teach Sui. Loudly.";
  const title = step === "sent" ? "Check your email" : step === "forgot" ? "Get a new password" : login ? "Log in" : tried ? "Keep your progress" : "Create your account";
  const under = step === "sent" ? `If ${email.trim()} has a Kivora account, a link is on its way. Open it on this device. Look in spam too.` : step === "forgot" ? "We'll email you a link to pick one." : step === "email" ? "" : login ? "Your courses are where you left them." : tried ? "Your lessons and XP come with you." : "It's free, and so is your first lesson.";
  const mail = <label>Email<input type="email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" autoFocus required /></label>;
  return (
    <section className="welcome door" onPointerMove={follow}>
      <div className="greet">
        <div className="wtop">{onBack && <button className="ico" aria-label="Back" onClick={onBack}><Icon name="left" /></button>}<Brand /></div>
        <p key={line} className="bub" aria-live="polite">{line}</p>
        <div className="dkivo"><Teacher mood={secret ? "shut" : wrong ? "shout" : "smug"} /></div>
      </div>
      <div className="panel">
        <div className="dform">
          <div>
            <h1>{title}</h1>
            {under && <p className="mute">{under}</p>}
          </div>
          <form
            className="wform"
            onSubmit={async (e) => {
              e.preventDefault();
              if (step === "forgot") {
                if (!(await run(forgotPassword(email.trim())))) setStep("sent");
              } else if (step === "email") run((login ? logIn : signUp)(email.trim(), String(new FormData(e.currentTarget).get("password"))));
            }}
          >
            {step === "ways" && <WalletLogin onSay={setSaid} email={<button type="button" className="btn alt" onClick={() => go("email")}><Icon name="mail" />Continue with email</button>} />}
            {step === "email" && (
              <>
                {mail}
                <div onFocus={() => setSecret(true)} onBlur={() => setSecret(false)}><PasswordBox key={String(login)} old={login} /></div>
                {login && CAN_EMAIL && <button type="button" className="textlink end" onClick={() => go("forgot")}>Forgot password?</button>}
              </>
            )}
            {step === "forgot" && mail}
            {wrong && <p className="said" role="alert">{wrong}</p>}
            {step === "email" && <button className="btn" disabled={busy}>{busy ? "One moment…" : login ? "Log in" : "Create account"}</button>}
            {step === "forgot" && <button className="btn" disabled={busy}>{busy ? "Sending…" : "Send me the link"}</button>}
            {step === "email" && <button type="button" className="textlink" onClick={() => go("ways")}>{login ? "Log in another way" : "Sign up another way"}</button>}
            {(step === "forgot" || step === "sent") && <button type="button" className="textlink" onClick={() => go("email", true)}>Back to log in</button>}
          </form>
          <div className="dfoot">
            <p>{login ? "New here?" : "Already have an account?"} <button onClick={() => go(step === "email" ? "email" : "ways", !login)}>{login ? "Sign up" : "Log in"}</button></p>
            {!login && !tried && step === "ways" && <p>Not sure yet? <button onClick={() => onTry(true)}>Try a class first</button></p>}
          </div>
        </div>
      </div>
    </section>
  );
}

/** The 3D picture for each level, and what Lofi sounds like at each setting. */
const LEVEL_ART: Record<Know, string> = { new: "zero", some: "money", pro: "move" };
const SOUNDS: { line: string; mood: Mood }[] = [
  { line: "Not quite. Try again.", mood: "flat" },
  { line: "Did your elbow answer that?", mood: "smug" },
  { line: "WHAT was that?", mood: "shout" },
];

/** Three short steps after signing up: who you are, what you know, how you want to learn. Your character introduces you, then Lofi takes over. */
export function Setup({ save, nft, onChange, onName, onDone }: { save: Save; /** Lets them wear a Lofi NFT instead of a drawn face. */ nft?: React.ReactNode; onChange: (s: Partial<Save>) => void; onName: (name: string) => Promise<string>; onDone: () => void }) {
  const [step, setStep] = useState(0);
  const [know, setKnow] = useState<Know | null>(null);
  const [name, setName] = useState(save.name);
  const me = name.trim();
  useEffect(() => void window.scrollTo(0, 0), [step]);
  const line = [me ? `Hi. I'm ${me}.` : "Hi. I'm… who am I?", KNOW.find((k) => k.id === know)?.reply ?? "Fine. What do you know?", SOUNDS[save.level].line][step];
  return (
    <section className="welcome door setup2" onPointerMove={follow}>
      <div className="greet">
        <div className="wtop"><Brand /></div>
        <p key={step ? line : 0} className="bub" aria-live="polite">{line}</p>
        <div className="dkivo">{step === 0 ? <Avatar player={save} big /> : <Teacher mood={step === 2 ? SOUNDS[save.level].mood : know ? "smug" : "flat"} />}</div>
      </div>
      <div className="panel">
        <div className="ask">
          <div className="sttop">{step > 0 && <button className="ico" aria-label="Back" onClick={() => setStep(step - 1)}><Icon name="left" /></button>}<div className="steps" role="img" aria-label={`Step ${step + 1} of 3`}>{[0, 1, 2].map((i) => <i key={i} className={i <= step ? "on" : ""} />)}</div></div>
          {step === 0 && <Who nft={nft} save={save} name={name} onType={setName} onChange={onChange} onDone={async () => { const no = await onName(me); if (!no) setStep(1); return no; }} />}
          {step === 1 && (
            <>
              <div><h1>What&apos;s your level?</h1><p className="mute">Your lessons change to fit. Switch any time.</p></div>
              <div className="levels" role="group" aria-label="Your level">
                {KNOW.map((k) => (
                  <button key={k.id} aria-pressed={know === k.id} onClick={() => { setKnow(k.id); onChange({ know: k.id }); }}>
                    <Art name={LEVEL_ART[k.id]} />
                    <span><strong>{k.name}</strong><small>{k.about}</small></span>
                    <i><Icon name="tick" /></i>
                  </button>
                ))}
              </div>
              <div className={know ? "route" : "route none"} aria-live="polite">
                <strong>{know ? `Your path: ${pathFor(know).length} courses` : "Pick one, and your path shows up here"}</strong>
                <ol key={know}>{pathFor(know ?? "new").map((c) => <li key={c.id}><Art name={c.id} /><span>{c.name}</span></li>)}</ol>
              </div>
              <button className="btn go2" disabled={!know} onClick={() => setStep(2)}>Continue</button>
            </>
          )}
          {step === 2 && (
            <>
              <div><h1>Set up your teacher</h1><p className="mute">You can change both later.</p></div>
              <div className="ways2" role="group" aria-label="How you want your lessons">
                {([["call", "mic", "Live class", "He teaches out loud"], ["read", "cap", "Read", "Short pages, your speed"]] as const).map(([id, icon, title, about]) => (
                  <button key={id} aria-pressed={save.mode === id} onClick={() => onChange({ mode: id })}><Icon3 name={icon} /><strong>{title}</strong><small>{about}</small><i><Icon name="tick" /></i></button>
                ))}
              </div>
              <Rude level={save.level} onLevel={(level) => onChange({ level })} />
              <button className="btn go2" onClick={onDone}>Let&apos;s go</button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

const MOST = 14;
/** Names close to the one they wanted. */
const ideasFor = (name: string) => {
  const n = 10 + Math.floor(Math.random() * 89);
  return [`${name}${n}`, `its${name}`, `hey${name}`, `the${name}`, `${name}onsui`, `${name}_${n}`].filter((x) => x.length <= MOST);
};
/** Six different people, with the player's own first. */
export const sixFish = (mine: Fish): Fish[] => [mine, ...shuffle([0, 1, 2, 3, 4, 5, 6].filter((c) => c !== mine.c)).slice(0, 5).map((c) => ({ ...randomFish(), c }))];
export const same = (a: Fish, b: Fish) => a.c === b.c && a.w === b.w && a.e === b.e && a.x === b.x;

type WhoProps = { nft?: React.ReactNode; save: Save; name: string; onType: (n: string) => void; onChange: (s: Partial<Save>) => void; onDone: () => Promise<string> };

/** The name and the face. The name is checked while they type. */
function Who({ nft, save, name, onType, onChange, onDone }: WhoProps) {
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

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setProblem(await onDone());
        setBusy(false);
      }}
    >
      <div><h1>Who&apos;s asking?</h1><p className="mute">Pick a name and a face. Other players see both.</p></div>
      <div className="namebox">
        <label className="f" htmlFor="name">Name</label>
        <div className={known ? (known.taken ? "no" : "yes") : ""}>
          <input id="name" type="text" maxLength={MOST} autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder="What should Lofi call you?" value={name} aria-describedby="namesays" onChange={(e) => { onType(e.target.value); setProblem(""); }} />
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
          <button key={i} type="button" aria-label={FACES[f.c]} aria-pressed={!save.img && same(f, save.fish)} onClick={() => onChange({ fish: f, img: "" })}><Avatar player={{ name: "", img: "", fish: f }} /></button>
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
      {save.img && !save.nft && <p className="mute">Your picture stays on this device. Other players see the face you picked.</p>}
      {nft}
      <button className="btn go2" disabled={busy || !want || known?.taken}>{busy ? "Saving…" : "Continue"}</button>
    </form>
  );
}

type PageProps = { course: Course; save: Save; outline: OutlineProps; onBack: () => void; onCommit: () => void; onTry: () => void; onGo: () => void; onClaim: (to: string) => Promise<string> };

/** One course: what it is, what's inside, and the way in. */
export function CoursePage({ course: c, save, outline, onBack, onCommit, onTry, onGo, onClaim }: PageProps) {
  const deal = dealFor(save, c);
  const n = lessonsIn(c, save.know).length;
  const done = doneIn(save, c);
  const tried = save.lessons.includes(freeLesson(c, save.know).id);
  const [title, line, button, act] =
    deal === "free" ? finished(save, c) ? ["All done", "Lofi has nothing left to say. Enjoy the quiet.", "Again", onGo] : ["Free from start to finish", "No deposit needed", done ? "Continue" : "Start", onGo]
    : deal === "back" ? [`${stakeIn(save, c)} back in your wallet`, "You kept your word. Lofi is pretending not to care.", "Again", onGo]
    : deal === "on" && finished(save, c) ? [`${stakeIn(save, c)} is on its way back`, "Sui usually needs a few seconds.", "Again", onGo]
    : deal === "on" ? [`${stakeIn(save, c)} on this one`, "Finish and it all comes back. Take as long as you need.", "Continue", onGo]
    : tried ? [`Unlock it with ${PRICE}`, "Finish and it all comes back, however long you take", "Unlock", onCommit]
    : ["First lesson free", `Like it? The rest unlocks with ${PRICE} you get back`, "Try it", onTry] as const;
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
          {finished(save, c) && <Claim course={c.name} player={save.name.trim() || "You"} level={certLevel(save)} mine={save.certificates[c.id]} onClaim={onClaim} />}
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
        <span className="kivo"><Teacher mood="smug" /></span>
        <span><strong>{finishedIn(lessons) === lessons.length ? "Now battle Lofi" : "Know it already? Battle Lofi"}</strong><small>Ten questions about all three years</small></span>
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
        <div className="note"><span className="kivo"><Teacher mood="smug" /></span><p>People quit free things. Let&apos;s make this one count.</p></div>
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
