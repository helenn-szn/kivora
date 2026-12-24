"use client";
import { COURSES, PRICE, stakeIn, dealFor, doneIn, finished, freeLesson, lessonsIn, minutesIn, nextCourse, pathFor, placeIn, restFor, type Course } from "@/lib/courses.ts";
import type { Contests } from "@/lib/contest.ts";
import { KNOW } from "@/lib/course.ts";
import { YEARS } from "@/lib/lessons/camp.ts";
import { rankFor, rankProgress, toNextRank } from "@/lib/game.ts";
import { BOSS, STAGES } from "@/lib/questions.ts";
import { LEVELS } from "@/lib/roasts.ts";
import { streakNow, type Save } from "@/lib/save.ts";
import { BadgeCard } from "./Badges.tsx";
import { Avatar, Icon, Icon3, Teacher } from "./bits.tsx";
import { Art } from "./CourseArt.tsx";
import { Poster } from "./Picture.tsx";
import { ContestCard, ContestLine } from "./Hosting.tsx";
import { GrudgeCard } from "./Grudge.tsx";
import { Leaders } from "./Podium.tsx";
import { Dock } from "./Side.tsx";

export type Tab = "home" | "courses" | "battle" | "progress";
type Props = {
  tab: Tab;
  onTab: (t: Tab) => void;
  save: Save;
  brokenLink?: boolean;
  /** Opens a course page. */
  onCourse: (c: Course) => void;
  /** Carries on with a course, by reading or in a live class. */
  onGo: (c: Course, call: boolean) => void;
  onCommit: (c: Course) => void;
  onWallet: () => void;
  /** Empty until they load. */
  contests: Contests | null;
  /** Opens one contest, by its code or id. */
  onEvent: (key: string) => void;
  onHost: () => void;
  onContests: () => void;
  /** Looks for a stranger to play. */
  onMatch: () => void;
  onBattle: () => void;
  onPlayer: () => void;
  /** Opens a live chat with Lofi's AI. */
  onAsk: () => void;
  onMemory: () => void;
  /** Goes back over the questions they got wrong. */
  onSettle: () => void;
  onSound: () => void;
};

const TITLES: Record<Tab, string> = { home: "", courses: "Courses", battle: "Contest", progress: "Progress" };

export function Home(p: Props) {
  const { tab, save } = p;
  const streak = streakNow(save);
  return (
    <div className={`home t-${tab}`}>
      <header className="head">
        <h1>{TITLES[tab] || `Hi, ${save.name.trim() || "you"}`}</h1>
        <span className="streak"><Icon3 name="flame" />{streak}<span className="sr"> days in a row</span></span>
        <button className="cash" aria-label="Wallet" onClick={p.onWallet}><Icon3 name="wallet" /></button>
        <button className="mebtn" aria-label="Edit your player" onClick={p.onPlayer}><Avatar player={save} /></button>
      </header>

      {tab === "home" && <Overview {...p} />}

      {tab === "courses" && (
        <>
          <p className="mute lead">The first lesson of every course is free. After that it&apos;s {PRICE}, and you get it back when you finish, however long you take. Sui Basecamp is free all the way through.</p>
          <div className="ohead"><h2>Your path</h2><button className="more" onClick={p.onPlayer}>{KNOW.find((k) => k.id === save.know)!.name}</button></div>
          <div className="cgrid four">{pathFor(save.know).map((c, i) => <CourseCard key={c.id} course={c} save={save} step={i + 1} onOpen={() => p.onCourse(c)} />)}</div>
          <div className="ohead"><h2>More courses</h2></div>
          <div className="cgrid">{restFor(save.know).map((c) => <CourseCard key={c.id} course={c} save={save} onOpen={() => p.onCourse(c)} />)}</div>
        </>
      )}

      {tab === "battle" && (
        <div className="cols">
          <div className="col">
          <ContestCard contests={p.contests} onOpen={p.onEvent} onHost={p.onHost} onAll={p.onContests} />
          <button className="card playnow" onClick={p.onMatch}><span><strong>Play a stranger</strong><small>A quick match for XP and pride. Always free.</small></span><Icon name="right" /></button>
          <section className="card">
            <h2>Play a friend</h2>
            <ol className="how">
              <li><b>1</b>Answer five questions, ten seconds each.</li>
              <li><b>2</b>Send your link on X or anywhere else.</li>
              <li><b>3</b>They get the same five. The higher score wins.</li>
            </ol>
            <button className="btn" onClick={p.onBattle}><Icon name="play" />Start a match</button>
          </section>
          </div>
          <Leaders save={save} />
        </div>
      )}

      {tab === "progress" && (
        <div className="cols">
          <div className="col">
          <section className="card rank">
            <Avatar player={save} big />
            <div>
              <span className="mute">{save.name.trim() ? `${save.name.trim()}, you're` : "You're"} {/^[AEIOU]/.test(rankFor(save.xp)) ? "an" : "a"}</span>
              <strong>{rankFor(save.xp)}</strong>
              <div className="meter"><i style={{ width: `${rankProgress(save.xp)}%` }} /></div>
              <span className="mute">{save.xp} XP. {toNextRank(save.xp)}</span>
            </div>
          </section>
          <section className="tiles">
            <div><b>{save.lessons.length}</b>lessons done</div>
            <div><b>{save.stars.reduce((a, b) => a + b, 0)}</b>stars won</div>
            <div><b>{save.wins}</b>friends beaten</div>
          </section>
          <section className="card setting">
            <button onClick={p.onSound} role="switch" aria-checked={save.sound}><Icon3 name="bell" /><span><strong>Sounds</strong><small>Beeps, buzzers and victory notes</small></span><i className="sw" /></button>
            <button onClick={p.onPlayer}><span className="i3"><Teacher mood={save.level ? "shout" : "flat"} /></span><span><strong>Lofi&apos;s mood: {LEVELS[save.level]}</strong><small>Change how rude he is, your name and your picture</small></span><Icon name="right" /></button>
            <button onClick={p.onMemory}><Icon3 name="lock" /><span><strong>What Lofi remembers</strong><small>{save.memory?.blob ? "Locked with your wallet, on Walrus" : "See it, clear it, or lock it with your wallet"}</small></span><Icon name="right" /></button>
          </section>
          </div>
          <BadgeCard save={save} />
        </div>
      )}

      <Dock tab={tab} onTab={p.onTab} />
    </div>
  );
}

/** The first page after signing in: carry on, what's at stake, and what's new. */
function Overview({ save, brokenLink, onCourse, onGo, onCommit, onTab, onAsk, onEvent, onSettle, contests }: Props) {
  const c = nextCourse(save);
  const place = c && placeIn(save, c);
  const deal = c && dealFor(save, c);
  const total = c ? lessonsIn(c, save.know).length : 0;
  const free = c && freeLesson(c, save.know);
  const tried = free && save.lessons.includes(free.id);
  const call = save.mode === "call";
  const camp = COURSES.find((x) => x.id === "camp")!;
  const says = brokenLink
    ? "That battle link is broken. Or somebody tried to cheat. I respect it."
    : !c ? "You finished everything. Now I have to retire." : save.stars[BOSS] ? "You beat me. Don't tell anyone." : deal === "none" && tried ? "That was the free one. Now show me you mean it." : save.xp ? "Oh. You again. Good. Sit." : "First lesson's on me. Don't make it weird.";
  const other = <button className="btn ghosty" aria-label={call ? "Read it instead" : "Join a live class instead"} onClick={() => c && onGo(c, !call)}><Icon name={call ? "book" : "mic"} />{call ? "Read" : "Live class"}</button>;
  const courses = [...pathFor(save.know), ...restFor(save.know)].filter((x) => x !== camp);
  return (
    <>
      <div className={c !== camp ? "tops withcamp" : "tops"}>
      <section className={c ? `hero lit lk-${c.id}` : "hero main"}>
        {c && (c.free ? <Cities /> : <Art name={c.id} />)}
        {!c || !place || !free ? (
          <div className="hin"><small>All done</small><h2>You finished every course</h2><div className="cta"><button className="btn light" onClick={() => onTab("battle")}>Go and win something</button></div></div>
        ) : (
          <div className="hin">
            <div className="hrow"><small>{c.name}</small>{deal !== "back" && <span className="left">{deal === "free" ? "Free course" : deal === "none" ? tried ? `${PRICE} to unlock` : "Free lesson" : `${stakeIn(save, c)} back when you finish`}</span>}</div>
            <h2>{deal === "none" ? (tried ? "Liked it? Keep going" : free.title) : place.lesson?.title ?? `Battle: ${STAGES[place.stage].name}`}</h2>
            {deal === "none" && tried ? (
              <div className="cta"><button className="btn light" onClick={() => onCommit(c)}>Unlock the course</button></div>
            ) : (
              <div className="cta">
                <button className="btn light" onClick={() => onGo(c, call)}><Icon name={call && place.lesson ? "mic" : "play"} />{!place.lesson ? "Start the battle" : deal === "none" ? (call ? "Join free class" : "Try it free") : call ? "Join class" : "Read lesson"}</button>
                {place.lesson && other}
              </div>
            )}
            <div className="hprog"><div className="meter"><i style={{ width: `${(doneIn(save, c) / total) * 100}%` }} /></div><span>{doneIn(save, c)} of {total} lessons</span></div>
          </div>
        )}
      </section>
      {c !== camp && (
        <button className="campline" onClick={() => onCourse(camp)}>
          <Cities />
          <span className="cwords"><strong>{camp.name}</strong><span>{camp.about}</span><b>{doneIn(save, camp) ? "Continue" : "Start free"}</b></span>
        </button>
      )}
      </div>
      <GrudgeCard missed={save.missed} onSettle={onSettle} />
      <div className="under">
        <section className="note">
          <span className="kivo"><Teacher mood={save.stars[BOSS] ? "smug" : "flat"} /></span>
          <p>{says}</p>
          <button className="askbtn" onClick={onAsk}><Icon name="hand" />Ask Lofi</button>
        </section>
        <section className="tiles">
          <div><b>{save.lessons.length}</b>{save.lessons.length === 1 ? "lesson done" : "lessons done"}</div>
          <div><b>{Object.keys(save.badges).length}</b>{Object.keys(save.badges).length === 1 ? "badge" : "badges"}</div>
          <div><b>{save.xp}</b>XP</div>
        </section>
      </div>
      <ContestLine list={contests?.list} onOpen={onEvent} />
      <div className="ohead"><h2>Courses</h2><button className="more" onClick={() => onTab("courses")}>See all</button></div>
      <div className="rail">
        {courses.map((x) => (
          <button key={x.id} className={`mini lk-${x.id}`} onClick={() => onCourse(x)}><Art name={x.id} /><strong>{x.name}</strong><span>{lessonsIn(x, save.know).length} lessons</span></button>
        ))}
      </div>
    </>
  );
}

/** Basecamp's three cities, side by side. */
const Cities = () => <span className="cities">{YEARS.map((y) => <Poster key={y.year} name={y.picture} />)}</span>;

function CourseCard({ course: c, save, step, onOpen }: { course: Course; save: Save; /** Where it comes on their path. */ step?: number; onOpen: () => void }) {
  const n = lessonsIn(c, save.know).length;
  const deal = dealFor(save, c);
  const tried = save.lessons.includes(freeLesson(c, save.know).id);
  const all = finished(save, c);
  return (
    <button className={`ccard lk-${c.id}`} onClick={onOpen}>
      {c.free ? <Cities /> : <Art name={c.id} />}
      <span className="ctag">{deal === "back" ? "Finished" : deal === "on" ? `${stakeIn(save, c)} back at the end` : step === 1 ? "Start here" : step ? `Step ${step}` : c.tag}</span>
      <strong>{c.name}</strong>
      <span>{c.about}</span>
      <span className="cfoot"><span>{deal === "none" || (deal === "free" && !doneIn(save, c)) ? `${n} lessons, ${minutesIn(c, save.know)} min` : `${doneIn(save, c)} of ${n} lessons`}</span><b>{deal === "free" ? (all ? "Done" : doneIn(save, c) ? "Continue" : "Start") : deal === "back" ? "Done" : deal !== "none" ? "Continue" : tried ? "Unlock" : "Try free"}</b></span>
    </button>
  );
}
