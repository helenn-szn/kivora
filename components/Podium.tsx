"use client";
import { useEffect, useState } from "react";
import { getLeaders, type Board, type Contests, type Leader } from "@/lib/contest.ts";
import type { Fish } from "@/lib/fish.ts";
import { rankFor } from "@/lib/game.ts";
import type { Save } from "@/lib/save.ts";
import { Avatar, Icon } from "./bits.tsx";

export type Climber = { name: string; points: number; img?: string; fish?: Fish; me?: boolean; prize?: number; /** Shown under the name in the list. */ line?: string; unit?: string; /** Where they really stand, when the list skips some. */ place?: number };

const Face = ({ p }: { p?: Climber }) =>
  p?.fish ? <Avatar player={{ name: p.name, img: p.img ?? "", fish: p.fish }} /> : <span className="av ghost">?</span>;

/** The top three stand on blocks, first in the middle. Everyone else is listed below. */
export function Podium({ people }: { people: Climber[] }) {
  return (
    <>
      <ol className="podium">
        {[0, 1, 2].map((i) => {
          const p = people[i] as Climber | undefined;
          return (
            <li key={i} className={`s${i + 1} ${p?.me ? "mine" : ""} ${p ? "" : "gap"}`}>
              {i === 0 && <span className="trophy"><Icon name="trophy" /></span>}
              <Face p={p} />
              <strong>{p ? p.name : "Free spot"}</strong>
              <em>{!p ? "Could be you" : p.prize ? `$${p.prize}${p.line ? "" : " prize"}` : `${p.points} ${p.unit ?? "points"}`}</em>
              <div className="block"><b>{i + 1}</b></div>
            </li>
          );
        })}
      </ol>
      {people.length > 3 && (
        <ol className="rest" start={4}>
          {people.slice(3).map((p, i) => (
            <li key={p.name + i} className={p.me ? "mine" : ""}>
              <b>{p.place ?? i + 4}</b><Face p={p} />
              <span><strong>{p.name}</strong>{p.line && <small>{p.line}</small>}</span>
              <em>{p.prize ? `$${p.prize}` : `${p.points}${p.unit ? ` ${p.unit}` : ""}`}</em>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

/** The people in a contest, with prizes for the top three. */
export const contestClimbers = (save: Save, c: Board): Climber[] =>
  c.rows.map((r, i) => ({ ...r, img: r.me ? save.img : "", prize: r.points ? c.prizes[i] : undefined }));

type Tab = "week" | "all" | "friends";
const TABS: [Tab, string, string][] = [["week", "Contests", "This week's winners"], ["all", "Everyone", "Most XP of all"], ["friends", "Friends", "You and your friends"]];

/** On the Battle page: who won this week, who has the most XP, and how you compare with your friends. */
export function Leaders({ save, week }: { save: Save; week?: Contests["week"] }) {
  const [tab, setTab] = useState<Tab>("week");
  const [all, setAll] = useState<Leader[] | null>(null);
  const [lost, setLost] = useState(false);
  useEffect(() => {
    if (tab !== "all") return;
    setLost(false);
    getLeaders().then(setAll, () => setLost(true));
  }, [tab]);
  const me = { name: save.name.trim() || "You", img: save.img, fish: save.fish, me: true };
  const pals: Climber[] = [{ ...me, points: save.best }, ...save.rivals].sort((a, b) => b.points - a.points);
  const place = pals.findIndex((p) => p.me);
  const people: Record<Tab, Climber[]> = {
    week: (week ?? []).map((w) => ({ ...w, ...(w.me ? me : {}), points: w.won, prize: w.won, line: `${w.wins} ${w.wins === 1 ? "win" : "wins"}` })),
    all: (all ?? []).map((p) => ({ ...p, ...(p.me ? me : {}), unit: "XP", line: rankFor(p.points) })),
    friends: pals,
  };
  const mine = all?.find((p) => p.me);
  const foot: Record<Tab, string> = {
    week: !week ? "Loading…" : week.length ? "From Kivora's surprise contests. Prizes are test dollars for now." : "Win one of Kivora's surprise contests to get on here.",
    all: lost ? "Couldn't load it. Check your internet and try again." : !all ? "Loading…" : mine ? `You're number ${mine.place}. Lessons and battles earn XP.` : "Finish a lesson and you're on the board.",
    friends: !save.rivals.length ? "Battle your friends to fill the podium." : place ? `${pals[place - 1].points - pals[place].points} more points and you pass ${pals[place - 1].name}.` : "You're on top. Kivo is disgusted.",
  };
  return (
    <section className="stage leaders">
      <div className="chead"><h2>{TABS.find(([t]) => t === tab)![2]}</h2>{tab === "week" && <span className="mute">Resets Monday</span>}</div>
      <div className="tabs" role="group" aria-label="Which leaderboard?">
        {TABS.map(([t, text]) => <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>{text}</button>)}
      </div>
      <Podium people={people[tab]} />
      <p className="mute center" aria-live="polite">{foot[tab]}</p>
    </section>
  );
}
