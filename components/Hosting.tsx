"use client";
import { useEffect, useRef, useState } from "react";
import { cancelContest, cleanCode, CONTEST_SECONDS, getBoard, hostContest, LASTS, NAME_MAX, potOf, POTS, prizeFor, splitOf, TOPICS, until, WAITS, type Board, type Contest, type Contests, type Plan, type Topic } from "@/lib/contest.ts";
import { KIVO } from "@/lib/fish.ts";
import { defaultLook, factsOf, getFlyer, LOOKS, saveFlyer, type Facts, type Flyer as Design, type Look } from "@/lib/flyer.ts";
import { usePictures } from "@/lib/pictures.ts";
import type { Save } from "@/lib/save.ts";
import { Avatar, FishPic, Icon } from "./bits.tsx";
import { Flyer, shareFlyer, shrink, TOPIC_ART } from "./Flyer.tsx";
import { Podium, contestClimbers } from "./Podium.tsx";

/** Redraws now and then, so countdowns move. */
function useNow() {
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 5000);
    return () => clearInterval(t);
  }, []);
  return Date.now();
}
const nth = (n: number) => `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
const people = (n: number) => `${n} ${n === 1 ? "player" : "players"}`;
const by = (c: Contest) => (c.host.me ? "Yours" : `By ${c.host.name}`);
const when = (c: Contest, now: number) => (now < c.starts ? `Starts in ${until(c.starts, now)}` : now < c.ends ? `${until(c.ends, now)} left` : "Closed");

function Row({ c, now, onOpen }: { c: Contest; now: number; onOpen: () => void }) {
  const pictures = usePictures(c.host.me ? [] : [c.host.name]);
  return (
  <li>
    <button className="crow" onClick={onOpen}>
      {c.host.fish ? <Avatar player={{ name: "", img: pictures[c.host.name] ?? "", fish: c.host.fish }} /> : <span className="av"><FishPic fish={KIVO} mood="smug" /></span>}
      <span><strong>{c.title}</strong><small>{by(c)}, {when(c, now).toLowerCase()}</small></span>
      <em>{c.mine ? nth(c.mine.place) : c.prizes.length ? `$${potOf(c)}` : "For fun"}</em>
    </button>
  </li>
  );
}

type CardProps = { contests: Contests | null; onOpen: (key: string) => void; onHost: () => void; onAll: () => void };
/** Contests on the Battle page: host one, join with a code, or pick one that's on. */
export function ContestCard({ contests, onOpen, onHost, onAll }: CardProps) {
  const now = useNow();
  const list = contests?.list.filter((c) => now < c.ends) ?? [];
  return (
    <section className="hero main chub">
      <h2>Contests</h2>
      <p>Same questions, one try, best score wins. Always free to enter.</p>
      <div className="cta"><button className="btn light" onClick={onHost}>Host a contest</button><JoinForm onOpen={onOpen} /></div>
      {list.length > 0 && <ul className="crows">{list.slice(0, 3).map((c) => <Row key={c.id} c={c} now={now} onOpen={() => onOpen(c.id)} />)}</ul>}
      {list.length > 3 ? <button className="swap" onClick={onAll}>See all {list.length}</button> : contests?.last && <button className="swap" onClick={() => onOpen(contests.last!.id)}>See your last contest</button>}
      {contests && !list.length && <p className="tiny">Nothing on right now. Be the one who starts it.</p>}
    </section>
  );
}

function JoinForm({ onOpen }: { onOpen: (key: string) => void }) {
  const [text, setText] = useState("");
  const code = cleanCode(text);
  return (
    <form className="cjoin" onSubmit={(e) => { e.preventDefault(); if (code) onOpen(code); }}>
      <input aria-label="Contest code" placeholder="Got a code?" autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={80} value={text} onChange={(e) => setText(e.target.value)} />
      <button disabled={!code}>Join</button>
    </form>
  );
}

const Top = ({ title, about, onBack, children }: { title: string; about?: string; onBack: () => void; children?: React.ReactNode }) => (
  <section className="ctop2 main chead2">
    <div className="cin">
      <button className="ico" aria-label="Back" onClick={onBack}><Icon name="left" /></button>
      <div><h1>{title}</h1>{about && <p>{about}</p>}{children}</div>
    </div>
  </section>
);

/** Everything that's on or coming up. */
export function AllContests({ contests, onOpen, onHost, onBack }: Omit<CardProps, "onAll"> & { onBack: () => void }) {
  const now = useNow();
  return (
    <div className="cpage">
      <Top title="Contests" about="On now and coming up" onBack={onBack} />
      <div className="home">
        <section className="card"><ul className="crows">{contests?.list.filter((c) => now < c.ends).map((c) => <Row key={c.id} c={c} now={now} onOpen={() => onOpen(c.id)} />)}</ul></section>
        <button className="btn" onClick={onHost}>Host a contest</button>
      </div>
    </div>
  );
}

const Pick = <T extends string | number>({ name, options, value, onPick }: { name: string; options: [T, string][]; value: T; onPick: (v: T) => void }) => (
  <fieldset className="hpick"><legend>{name}</legend>
    <div>{options.map(([v, text]) => <button type="button" key={v} aria-pressed={v === value} onClick={() => onPick(v)}>{text}</button>)}</div>
  </fieldset>
);
const PROBLEMS: [string, string][] = [["bad name", "Use a name of 3 to 40 characters."], ["three open", "You already have three contests going. Let one finish first."], ["enough", "That's ten today. Try again tomorrow."]];

/** Setting up a contest: the choices on one side, and the flyer they make on the other. */
export function HostForm({ save, onDone, onBack }: { save: Save; onDone: (c: Contest, pot: number) => void; onBack: () => void }) {
  const [p, setP] = useState<Plan>({ name: "", topic: "all", size: 5, pot: 0, wait: 0, lasts: 60 });
  const [look, setLook] = useState<Look | null>(null);
  const [image, setImage] = useState("");
  const [own, setOwn] = useState(false);
  const [problem, setProblem] = useState("");
  const [badPicture, setBadPicture] = useState("");
  const [busy, setBusy] = useState(false);
  const name = useRef<HTMLInputElement>(null);
  const pick = useRef<HTMLInputElement>(null);
  const [opened] = useState(() => Date.now());
  const set = (x: Partial<Plan>) => { setProblem(""); setP({ ...p, ...x }); };
  const short = p.pot > save.wallet;
  const starts = opened + p.wait * 60000;
  const facts: Facts = { title: p.name.trim() || "Friday Sui night", topic: p.topic, size: p.size, pot: p.pot, starts, ends: starts + p.lasts * 60000, now: opened, host: save.name.trim() || "you" };
  const shown = look ?? defaultLook(p.pot);
  const design: Design = own && image ? { look: shown, image } : { look: shown };

  async function upload(file?: File) {
    if (!file) return;
    setBadPicture("");
    try {
      setImage(await shrink(file));
      setOwn(true);
    } catch (e) {
      setBadPicture((e as Error).message === "size" ? "That picture is too detailed to shrink. Try a simpler one." : "That file didn't open. Use a JPG or PNG under 25 MB.");
    }
  }
  async function create() {
    if (p.name.trim().length < 3) { name.current?.focus(); return setProblem("Give it a name first."); }
    setBusy(true);
    try {
      const c = await hostContest(p);
      await saveFlyer(c.id, design).catch(() => {});
      onDone(c, p.pot);
    } catch (e) {
      const why = String((e as Error).message);
      setProblem(PROBLEMS.find(([k]) => why.includes(k))?.[1] ?? "That didn't work. Check your internet and try again.");
      setBusy(false);
    }
  }
  return (
    <div className="cpage">
      <Top title="Host a contest" about="Kivo asks the questions and keeps the score. You bring the people." onBack={onBack} />
      <form className="home hostpage" onSubmit={(e) => { e.preventDefault(); create(); }}>
        <div className="card hform">
          <label className="hname">Name<input ref={name} type="text" value={p.name} maxLength={NAME_MAX} placeholder="Friday Sui night" onChange={(e) => set({ name: e.target.value })} /></label>
          <fieldset className="htopics"><legend>What&apos;s it about?</legend>
            <div>
              {(Object.entries(TOPICS) as [Topic, string][]).map(([k, text]) => (
                <button type="button" key={k} aria-pressed={k === p.topic} onClick={() => set({ topic: k })}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {k === "all" ? <span className="allk"><FishPic fish={KIVO} mood="smug" /></span> : <img src={TOPIC_ART[k].file} alt="" />}
                  <b>{text}</b>
                </button>
              ))}
            </div>
          </fieldset>
          <div className="hgrid">
            <Pick name="Questions" options={[[5, "5"], [10, "10"]]} value={p.size} onPick={(size) => set({ size: size as 5 | 10 })} />
            <Pick name="Starts" options={WAITS} value={p.wait} onPick={(wait) => set({ wait })} />
            <Pick name="Open for" options={LASTS} value={p.lasts} onPick={(lasts) => set({ lasts })} />
            <Pick name="Prize" options={POTS.map((n) => [n, n ? `$${n}` : "None"])} value={p.pot} onPick={(pot) => set({ pot })} />
          </div>
          {p.pot > 0 && (
            <div className="hsplit">
              {splitOf(p.pot).map((n, i) => <span key={i}><small>{nth(i + 1)}</small><b>${n}</b></span>)}
              <p>From your test wallet. What nobody wins comes back.</p>
            </div>
          )}
        </div>
        <div className="card hflyer">
          <h2>Flyer</h2>
          <Flyer design={design} facts={facts} wide={760} />
          <div className="hlooks" role="group" aria-label="Flyer design">
            {(Object.entries(LOOKS) as [Look, string][]).map(([k, text]) => (
              <button type="button" key={k} aria-pressed={!design.image && k === shown} aria-label={`${text} template`} onClick={() => { setLook(k); setOwn(false); }}><Flyer design={{ look: k }} facts={facts} wide={200} label="" /></button>
            ))}
            <button type="button" className="mine" aria-pressed={!!design.image} onClick={() => (image && !own ? setOwn(true) : pick.current?.click())}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {image ? <img src={image} alt="" /> : <b>+</b>}<span>{image ? (own ? "Change" : "Yours") : "Upload yours"}</span>
            </button>
          </div>
          <input ref={pick} type="file" accept="image/*" hidden onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
          {badPicture ? <p className="err" role="alert">{badPicture}</p> : <p className="mute small">{design.image ? "Anyone with the link will see your picture." : "It fills itself in. The join code appears when you create the contest."}</p>}
        </div>
        <div className="hgo">
          {(problem || short) && <p className="err" role="alert">{problem || `You have $${save.wallet} in your wallet.`}</p>}
          <button className="btn" disabled={busy || short}>{busy ? "Creating it…" : "Create contest"}</button>
        </div>
      </form>
    </div>
  );
}

function Share({ c }: { c: Contest }) {
  const [copied, setCopied] = useState(false);
  const link = `${location.origin}/j/${c.code}`;
  const text = `${c.title}: ${c.size} questions on Kivora, one try, free to enter. Beat me if you can.`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { prompt("Copy this link", link); }
  };
  return (
    <section className="card cshare">
      <div><span className="mute">Code to join</span><strong>{c.code}</strong></div>
      <button className="btn" onClick={copy}>{copied ? "Copied" : "Copy the link"}</button>
      <a className="btn alt" href={`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(link)}`} target="_blank" rel="noreferrer">Post on X</a>
    </section>
  );
}

type PageProps = { /** Its code or id. */ at: string; save: Save; onPlay: (c: Contest) => void; onCancelled: (c: Contest) => void; onBack: () => void };
/** One contest, before, during and after: what it is, who's winning, and how to invite people. */
export function ContestPage({ at, save, onPlay, onCancelled, onBack }: PageProps) {
  const now = useNow();
  const [b, setB] = useState<Board | null | undefined>();
  const [problem, setProblem] = useState("");
  const [flyer, setFlyer] = useState<Awaited<ReturnType<typeof getFlyer>>>(null);
  const alive = useRef(true);
  const id = b?.id;
  useEffect(() => {
    let live = true;
    if (id) getFlyer(id).then((f) => { if (live) setFlyer(f); }, () => {});
    return () => { live = false; };
  }, [id]);
  const look = async () => {
    try {
      const got = await getBoard(at);
      if (alive.current) { setB(got); setProblem(""); }
    } catch {
      if (alive.current) setProblem("Couldn't load it. Trying again in a few seconds.");
    }
  };
  useEffect(() => {
    alive.current = true;
    look();
    const often = setInterval(() => void (document.visibilityState === "visible" && look()), 6000);
    return () => { alive.current = false; clearInterval(often); };
  }, [at]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!b)
    return (
      <div className="cpage">
        <Top title={b === null ? "No contest with that code" : "Finding the contest"} about={b === null ? "Check it with whoever sent it to you." : problem || "One second."} onBack={onBack} />
        {b === null && <div className="home"><button className="btn" onClick={onBack}>Back to contests</button></div>}
      </div>
    );
  const early = now < b.starts;
  const over = now >= b.ends;
  const host = b.host.me;
  const prize = prizeFor(b);
  const open = !early && !over && b.ends - now > 120000;
  const facts = factsOf(b, now);
  const design: Design = flyer ?? { look: defaultLook(facts.pot) };
  const news = b.mine?.done || (b.mine && over) ? `${over ? "You finished" : "You're"} ${nth(b.mine.place)}. ${prize ? (over ? `$${prize} is in your wallet.` : `Stay there and $${prize} is yours.`) : ""}` : "";
  return (
    <div className="cpage">
      <Top title={b.title} about={news || `${by(b) === "Yours" ? "Your contest" : by(b)}. ${TOPICS[b.topic]}.`} onBack={onBack}>
        <div className="facts"><span>{when(b, now)}</span><span>{b.size} questions, {CONTEST_SECONDS} sec each</span><span>{b.prizes.length ? `Prizes ${b.prizes.map((n) => `$${n}`).join(", ")}` : "Just for fun"}</span></div>
      </Top>
      <div className="home cgo">
        <section className="card cflyer">
          <Flyer design={design} facts={facts} />
          <button className="btn alt" onClick={() => shareFlyer(design, facts).catch(() => setProblem("The flyer didn't save. Try again."))}>Save the flyer</button>
          {host && flyer && !flyer.kept && <p className="mute small">Your flyer couldn&apos;t be stored, so other people see our design. You can still save it and post it yourself.</p>}
        </section>
        <div className="cside">
        {!host && !over && !b.mine?.done && (
          <section className="card center">
            <p>{early ? "You can play as soon as it starts. Keep this page open." : b.mine ? "You're halfway through. Your place is saved." : open ? "You get one try. Faster answers score more, and leaving the page costs you that question." : "It's about to close, so nobody new can enter."}</p>
            {(b.mine || open) && <button className="btn" onClick={() => onPlay(b)}>{b.mine ? "Carry on playing" : "Start playing"}</button>}
          </section>
        )}
        {!over && <Share c={b} />}
        <section className="stage"><div className="chead"><h2>{over ? "Final scores" : "Scores so far"}</h2><span className="mute">{people(b.players)}</span></div>{b.players ? <Podium people={contestClimbers(save, b)} /> : <p>{over ? "Nobody played this one." : "Nobody has played yet. First one in takes first place, for a while."}</p>}</section>
        {host && !over && !b.players && (
          <button className="btn plain" onClick={async () => { try { await cancelContest(b.id); onCancelled(b); } catch { setProblem("Somebody just entered, so it has to go ahead."); look(); } }}>Cancel this contest</button>
        )}
        {problem && <p className="err" role="alert">{problem}</p>}
        <p className="mute center small">{host ? "You're the host, so you can't play in this one. " : ""}Prizes are test dollars for now.</p>
        </div>
      </div>
    </div>
  );
}

/** One line on the home page, only while there's a contest they could still play. */
export function ContestLine({ list = [], onOpen }: { list?: Contest[]; onOpen: (key: string) => void }) {
  const now = useNow();
  const c = list.find((x) => now >= x.starts && now < x.ends && !x.host.me && !x.mine?.done && (x.mine || x.open));
  if (!c) return null;
  return (
    <button className="card playnow on" onClick={() => onOpen(c.id)}>
      <span><strong>{c.title}</strong><small>{c.mine ? "You haven't finished yet" : c.prizes.length ? `$${potOf(c)} in prizes, free to enter` : "Free to enter"}. {until(c.ends, now)} left</small></span>
      <Icon name="right" />
    </button>
  );
}
