"use client";
import { KIVO } from "@/lib/fish.ts";
import { rankFor, rankProgress, toNextRank } from "@/lib/game.ts";
import { BOSS } from "@/lib/questions.ts";
import { LEVELS } from "@/lib/roasts.ts";
import { streakNow, type Rival, type Save } from "@/lib/save.ts";
import { BadgeCard } from "./Badges.tsx";
import { Avatar, FishPic, Icon } from "./bits.tsx";
import { Outline, type OutlineProps } from "./Path.tsx";
import { Sea } from "./Scene.tsx";

export type Tab = "learn" | "battle" | "progress";
type Props = {
  tab: Tab;
  onTab: (t: Tab) => void;
  save: Save;
  brokenLink?: boolean;
  outline: OutlineProps;
  next: { text: string; go: () => void; call?: () => void };
  onBattle: () => void;
  onPlayer: () => void;
  onSound: () => void;
};

const TITLES: Record<Tab, string> = { learn: "Learn Sui", battle: "Battle", progress: "Progress" };

export function Home(p: Props) {
  const { tab, save } = p;
  const streak = streakNow(save);
  const says = p.brokenLink
    ? "That battle link is broken. Or somebody tried to cheat. I respect it."
    : save.stars[BOSS] ? "You beat me. Don't tell anyone." : save.xp ? "Oh. You again. Good. Sit." : "I'm Kivo, your teacher. I don't do gold stars. Fine, I do. Three of them.";
  return (
    <div className={`home t-${tab}`}>
      <div className="top">
        {tab === "learn" ? <Sea /> : <i className="burst" />}
        <div className="in">
          <header className="head">
            <h1>{TITLES[tab]}</h1>
            <span className="streak"><Icon name="flame" color="#e8501f" />{streak} {streak === 1 ? "day" : "days"}</span>
            <button className="mebtn" aria-label="Edit your player" onClick={p.onPlayer}><Avatar player={save} /></button>
          </header>
          {tab === "learn" && (
            <section className="hero">
              <div className="bubble">{says}</div>
              <div className="fishy bob"><FishPic fish={KIVO} mood={save.stars[BOSS] ? "smug" : "flat"} /></div>
            </section>
          )}
          {tab === "battle" && <Podium save={save} />}
          {tab === "progress" && (
            <section className="rank">
              <Avatar player={save} big />
              <div>
                <span>{save.name.trim() ? `${save.name.trim()}, you're` : "You're"} {/^[AEIOU]/.test(rankFor(save.xp)) ? "an" : "a"}</span>
                <strong>{rankFor(save.xp)}</strong>
                <div className="meter"><i style={{ width: `${rankProgress(save.xp)}%` }} /></div>
                <span>{save.xp} XP. {toNextRank(save.xp)}</span>
              </div>
            </section>
          )}
        </div>
      </div>

      <div className="body">
        {tab === "learn" && <Outline {...p.outline} />}
        {tab === "battle" && (
          <section className="card">
            <h2>Challenge someone</h2>
            <ol className="how">
              <li><b>1</b>Answer five questions, ten seconds each.</li>
              <li><b>2</b>Send your battle link on X or anywhere else.</li>
              <li><b>3</b>They get the same five. The higher score wins.</li>
            </ol>
          </section>
        )}
        {tab === "progress" && (
          <>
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
      </div>

      <div className="dock">
        {tab !== "progress" && (
          <div className="cta">
            {tab === "learn" ? (
              <button className="btn wide" onClick={p.next.go}><Icon name="play" /><span>{p.next.text}</span></button>
            ) : (
              <button className="btn wide" onClick={p.onBattle}><Icon name="play" /><span>Start a battle</span></button>
            )}
            {tab === "learn" && p.next.call && (
              <button className="kivo" aria-label="Call Kivo" onClick={p.next.call}><FishPic fish={KIVO} /><i><Icon name="phone" /></i></button>
            )}
          </div>
        )}
        <nav aria-label="Main">
          {(["learn", "battle", "progress"] as const).map((t) => (
            <button key={t} aria-current={t === tab ? "page" : undefined} onClick={() => p.onTab(t)}>
              <Icon name={t === "learn" ? "book" : t === "battle" ? "bolt" : "bars"} />
              {t === "learn" ? "Learn" : t === "battle" ? "Battle" : "Progress"}
            </button>
          ))}
        </nav>
      </div>
    </div>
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
    <section className="podium">
      <h2>You and your friends</h2>
      <p>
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
