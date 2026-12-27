"use client";
import { useEffect, useState } from "react";
import { getLeaders, type Board, type Leader } from "@/lib/contest.ts";
import type { Fish } from "@/lib/fish.ts";
import { rankFor } from "@/lib/game.ts";
import { usePictures } from "@/lib/pictures.ts";
import type { Save } from "@/lib/save.ts";
import { Avatar, Icon } from "./bits.tsx";

export type Climber = { name: string; points: number; img?: string; fish?: Fish; me?: boolean; prize?: number; /** Shown under the name in the list. */ line?: string; unit?: string; /** Where they really stand, when the list skips some. */ place?: number };

const Face = ({ p }: { p?: Climber }) =>
  p?.fish ? <Avatar player={{ name: p.name, img: p.img ?? "", fish: p.fish }} /> : <span className="av ghost">?</span>;

/** The top three stand on blocks, first in the middle. Everyone else is listed below, or the whole field with their points. */
export function Podium({ people: all, whole }: { people: Climber[]; whole?: boolean }) {
  const pictures = usePictures(all.filter((p) => !p.me).map((p) => p.name));
  const people = all.map((p) => (p.me ? p : { ...p, img: p.img || pictures[p.name] }));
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
      {people.length > (whole ? 0 : 3) && (
        <ol className={whole ? "rest whole" : "rest"} start={whole ? 1 : 4}>
          {people.slice(whole ? 0 : 3).map((p, i) => (
            <li key={p.name + i} className={p.me ? "mine" : ""}>
              <b>{p.place ?? i + (whole ? 1 : 4)}</b><Face p={p} />
              <span><strong>{p.name}{whole && p.me ? " (you)" : ""}</strong>{whole ? !!p.prize && <small>${p.prize} prize</small> : p.line && <small>{p.line}</small>}</span>
              <em>{whole ? <>{p.points.toLocaleString("en")}<small> points</small></> : p.prize ? `$${p.prize}` : `${p.points}${p.unit ? ` ${p.unit}` : ""}`}</em>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

/** The people in a contest, with prizes for the top three. */
export const contestClimbers = (save: Save, c: Board): Climber[] =>
  c.rows.map((r, i) => ({ ...r, img: r.me ? save.img : "", prize: r.points ? c.prizes[i] : undefined, place: r.me ? c.mine?.place : i + 1 }));

type Tab = "all" | "friends";
const TABS: [Tab, string, string][] = [["all", "Everyone", "Most XP of all"], ["friends", "Friends", "You and your friends"]];

/** On the Battle page: who has the most XP, and how you compare with your friends. */
export function Leaders({ save }: { save: Save }) {
  const [tab, setTab] = useState<Tab>("all");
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
    all: (all ?? []).map((p) => ({ ...p, ...(p.me ? me : {}), unit: "XP", line: rankFor(p.points) })),
    friends: pals,
  };
  const mine = all?.find((p) => p.me);
  const foot: Record<Tab, string> = {
    all: lost ? "Couldn't load it. Check your internet and try again." : !all ? "Loading…" : mine ? `You're number ${mine.place}. Lessons and battles earn XP.` : "Finish a lesson and you're on the board.",
    friends: !save.rivals.length ? "Battle your friends to fill the podium." : place ? `${pals[place - 1].points - pals[place].points} more points and you pass ${pals[place - 1].name}.` : "You're on top. Lofi is disgusted.",
  };
  return (
    <section className="stage leaders">
      <div className="chead"><h2>{TABS.find(([t]) => t === tab)![2]}</h2></div>
      <div className="tabs" role="group" aria-label="Which leaderboard?">
        {TABS.map(([t, text]) => <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>{text}</button>)}
      </div>
      <Podium people={people[tab]} />
      <p className="mute center" aria-live="polite">{foot[tab]}</p>
    </section>
  );
}
