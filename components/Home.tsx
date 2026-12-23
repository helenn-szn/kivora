"use client";
import { COURSES, DAYS, STAKE, atStake, daysLeft, doneIn, finished, lessonsIn, minutesIn, placeIn, type Course } from "@/lib/courses.ts";
import { KIVO } from "@/lib/fish.ts";
import { rankFor, rankProgress, toNextRank } from "@/lib/game.ts";
import { BOSS, STAGES } from "@/lib/questions.ts";
import { LEVELS } from "@/lib/roasts.ts";
import { streakNow, type Rival, type Save } from "@/lib/save.ts";
import { BadgeCard } from "./Badges.tsx";
import { Avatar, FishPic, Icon } from "./bits.tsx";

export type Tab = "home" | "courses" | "battle" | "progress";
type Props = {
  tab: Tab;
  onTab: (t: Tab) => void;
  save: Save;
  brokenLink?: boolean;
  /** Opens a course page. */
  onCourse: (c: Course) => void;
  /** Carries on with a course, by reading or on a call. */
  onGo: (c: Course, call: boolean) => void;
  onBattle: () => void;
  onPlayer: () => void;
  onSound: () => void;
};

const TITLES: Record<Tab, string> = { home: "", courses: "Courses", battle: "Battle", progress: "Progress" };
const NAV = [["home", "Home", "home"], ["courses", "Courses", "cap"], ["battle", "Battle", "bolt"], ["progress", "Progress", "bars"]] as const;

export function Home(p: Props) {
  const { tab, save } = p;
  const streak = streakNow(save);
  return (
    <div className={`home t-${tab}`}>
      <header className="head">
        <h1>{TITLES[tab] || `Hi, ${save.name.trim() || "you"}`}</h1>
        <span className="streak"><Icon name="flame" color="#f0541e" />{streak} {streak === 1 ? "day" : "days"}</span>
        <button className="mebtn" aria-label="Edit your player" onClick={p.onPlayer}><Avatar player={save} /></button>
      </header>

      {tab === "home" && <Overview {...p} />}

      {tab === "courses" && (
        <>
          <p className="mute lead">Pick one. Put ${STAKE} down, finish in {DAYS} days, get it back.</p>
          {COURSES.map((c) => <CourseCard key={c.id} course={c} save={save} onOpen={() => p.onCourse(c)} />)}
        </>
      )}

      {tab === "battle" && (
        <>
          <Podium save={save} />
          <section className="card">
            <h2>Challenge someone</h2>
            <ol className="how">
              <li><b>1</b>Answer five questions, ten seconds each.</li>
              <li><b>2</b>Send your battle link on X or anywhere else.</li>
              <li><b>3</b>They get the same five. The higher score wins.</li>
            </ol>
            <button className="btn" onClick={p.onBattle}><Icon name="play" />Start a battle</button>
          </section>
        </>
      )}

      {tab === "progress" && (
        <>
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
          <BadgeCard save={save} />
          <section className="card setting">
            <button onClick={p.onSound} role="switch" aria-checked={save.sound}><span><strong>Sounds</strong><small>Beeps, buzzers and victory notes</small></span><i className="sw" /></button>
            <button onClick={p.onPlayer}><span><strong>Kivo&apos;s mood: {LEVELS[save.level]}</strong><small>Change how rude he is, your name and your picture</small></span><Icon name="right" /></button>
          </section>
        </>
      )}

      <div className="dock">
        <nav aria-label="Main">
          {NAV.map(([t, text, icon]) => (
            <button key={t} aria-current={t === tab ? "page" : undefined} onClick={() => p.onTab(t)}><Icon name={icon} />{text}</button>
          ))}
        </nav>
      </div>
    </div>
  );
}

/** The first page after signing in: carry on, what's at stake, and what's new. */
function Overview({ save, brokenLink, onCourse, onGo, onTab }: Props) {
  const active = COURSES.find((c) => c.id === save.course && !finished(save, c));
  const place = active && placeIn(save, active);
  const started = active && save.deposits[active.id];
  const total = active ? lessonsIn(active).length : 0;
  const call = save.mode === "call";
  const camp = COURSES[COURSES.length - 1];
  const says = brokenLink
    ? "That battle link is broken. Or somebody tried to cheat. I respect it."
    : !active ? "No course yet? Bold. Pick one before I pick for you." : save.stars[BOSS] ? "You beat me. Don't tell anyone." : save.xp ? "Oh. You again. Good. Sit." : "Your money's down. Now I'm interested.";
  return (
    <>
      {active && place && started ? (
        <section className={`hero ${active.look}`}>
          <div className="hrow"><small>{active.name}</small><span className="left">{daysLeft(started) ? `${daysLeft(started)} days left` : "Time's up"}</span></div>
          <h2>{place.lesson?.title ?? `Battle: ${STAGES[place.stage].name}`}</h2>
          <div className="hprog"><div className="meter"><i style={{ width: `${(doneIn(save, active) / total) * 100}%` }} /></div><span>{doneIn(save, active)} of {total} lessons</span></div>
          <div className="cta">
            <button className="btn light" onClick={() => onGo(active, call)}><Icon name={call && place.lesson ? "phone" : "play"} />{!place.lesson ? "Start the battle" : call ? "Take the call" : "Read lesson"}</button>
            {place.lesson && <button className="btn ghosty" aria-label={call ? "Read it instead" : "Call Kivo instead"} onClick={() => onGo(active, !call)}><Icon name={call ? "book" : "phone"} />{call ? "Read" : "Call"}</button>}
          </div>
        </section>
      ) : (
        <section className="hero k1">
          <small>Your next move</small>
          <h2>Pick a course and put your money where your mouth is</h2>
          <div className="cta"><button className="btn light" onClick={() => onTab("courses")}>See the courses</button></div>
        </section>
      )}
      <section className="note">
        <span className="kivo"><FishPic fish={KIVO} mood={save.stars[BOSS] ? "smug" : "flat"} /></span>
        <p>{says}</p>
      </section>
      <section className="tiles">
        <div className="money"><b>${atStake(save)}</b>on the line</div>
        <div><b>{save.lessons.length}</b>lessons done</div>
        <div><b>{save.xp}</b>XP</div>
      </section>
      <div className="ohead"><h2>What&apos;s new on Sui</h2></div>
      <CourseCard course={camp} save={save} onOpen={() => onCourse(camp)} />
      <div className="ohead"><h2>All courses</h2><button className="more" onClick={() => onTab("courses")}>See all</button></div>
      <div className="rail">
        {COURSES.slice(0, -1).map((c) => (
          <button key={c.id} className={`mini ${c.look}`} onClick={() => onCourse(c)}><small>{c.tag}</small><strong>{c.name}</strong><span>{lessonsIn(c).length} lessons</span></button>
        ))}
      </div>
    </>
  );
}

function CourseCard({ course: c, save, onOpen }: { course: Course; save: Save; onOpen: () => void }) {
  const n = lessonsIn(c).length;
  const done = doneIn(save, c);
  const since = save.deposits[c.id];
  return (
    <button className={`ccard ${c.look}`} onClick={onOpen}>
      <span className="ctag">{finished(save, c) ? "Finished" : since ? `${daysLeft(since)} days left` : c.tag}</span>
      <strong>{c.name}</strong>
      <span>{c.about}</span>
      <span className="cfoot"><span>{since ? `${done} of ${n} lessons` : `${n} lessons, ${minutesIn(c)} min`}</span><b>{finished(save, c) ? "Done" : since ? "Continue" : `$${STAKE} to start`}</b></span>
    </button>
  );
}

/** You and the friends you've really battled. Nobody here is made up. */
function Podium({ save }: { save: Save }) {
  const me: Rival & { me?: boolean } = { name: save.name.trim() || "You", fish: save.fish, points: save.best, me: true };
  const all = [me, ...save.rivals].sort((a, b) => b.points - a.points);
  const place = all.indexOf(me);
  const above = all[place - 1];
  const spots = [all[1], all[0], all[2]];
  return (
    <section className="card podium">
      <h2>You and your friends</h2>
      <p className="mute">
        {!save.rivals.length
          ? "When you play a friend's battle link, they'll appear here."
          : above ? `You need ${above.points - me.points} more points to catch ${above.name}.` : "You're on top. Kivo is disgusted."}
      </p>
      <ol>
        {spots.map((r, i) => {
          const rank = [2, 1, 3][i];
          return (
            <li key={rank} className={`p${rank} ${r === me ? "mine" : ""} ${r ? "" : "empty"}`}>
              {r ? <Avatar player={{ name: r.name, img: r === me ? save.img : "", fish: r.fish }} /> : <span className="av ghost">?</span>}
              <span className="nm">{r ? r.name : "Invite"}</span>
              <div><b>{rank}</b>{r ? `${r.points} pts` : "Free spot"}</div>
            </li>
          );
        })}
      </ol>
      {all.length > 3 && (
        <ol className="others" start={4}>
          {all.slice(3, 10).map((r, i) => <li key={r.name + i}><b>{i + 4}</b><Avatar player={{ name: r.name, img: r === me ? save.img : "", fish: r.fish }} /><span>{r.name}</span><strong>{r.points} pts</strong></li>)}
        </ol>
      )}
    </section>
  );
}
