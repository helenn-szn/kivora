"use client";
import { useState } from "react";
import { board, find, weekWinners } from "@/lib/contest.ts";
import type { Fish } from "@/lib/fish.ts";
import type { Save } from "@/lib/save.ts";
import { Avatar, Icon } from "./bits.tsx";

export type Climber = { name: string; points: number; img?: string; fish?: Fish; me?: boolean; prize?: number; /** Shown in place of points. */ line?: string };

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
              <em>{!p ? "Could be you" : p.prize ? `$${p.prize}${p.line ? "" : " prize"}` : `${p.points} points`}</em>
              <div className="block"><b>{i + 1}</b></div>
            </li>
          );
        })}
      </ol>
      {people.length > 3 && (
        <ol className="rest" start={4}>
          {people.slice(3).map((p, i) => (
            <li key={p.name + i} className={p.me ? "mine" : ""}>
              <b>{i + 4}</b><Face p={p} />
              <span><strong>{p.name}</strong>{p.line && <small>{p.line}</small>}</span>
              <em>{p.prize ? `$${p.prize}` : `${p.points}`}</em>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

/** The people in the player's last contest, with prizes for the top three. */
export function contestClimbers(save: Save): Climber[] {
  const e = save.contest;
  if (!e) return [];
  const { prizes } = find(e.id);
  return board(e, save.name.trim() || "You").map((r, i) => ({ ...r, img: r.me ? save.img : "", fish: r.me ? save.fish : r.fish, prize: r.points ? prizes[i] : undefined }));
}

/** On the Battle page: who won this week, and how you compare with your friends. */
export function Leaders({ save }: { save: Save }) {
  const [friends, setFriends] = useState(false);
  const me = { name: save.name.trim() || "You", img: save.img, fish: save.fish, me: true };
  const pals: Climber[] = [{ ...me, points: save.best }, ...save.rivals].sort((a, b) => b.points - a.points);
  const place = pals.findIndex((p) => p.me);
  const winners: Climber[] = weekWinners(save).map((w) => ({ ...w, ...(w.me ? me : {}), points: w.won, prize: w.won, line: `${w.wins} ${w.wins === 1 ? "win" : "wins"}` }));
  return (
    <section className="stage leaders">
      <div className="chead"><h2>{friends ? "You and your friends" : "This week's winners"}</h2>{!friends && <span className="mute">Resets Monday</span>}</div>
      <div className="tabs" role="group" aria-label="Which leaderboard?">
        <button aria-pressed={!friends} onClick={() => setFriends(false)}>Contests</button>
        <button aria-pressed={friends} onClick={() => setFriends(true)}>Friends</button>
      </div>
      <Podium people={friends ? pals : winners} />
      <p className="mute center">
        {!friends ? winners.length ? "Test version. The other players are the computer." : "Nobody has won yet this week. That could be you."
          : !save.rivals.length ? "Battle your friends to fill the podium."
          : place ? `${pals[place - 1].points - pals[place].points} more points and you pass ${pals[place - 1].name}.` : "You're on top. Kivo is disgusted."}
      </p>
    </section>
  );
}
