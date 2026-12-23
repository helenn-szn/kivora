"use client";
import { useState } from "react";
import { board, find, weekWinners } from "@/lib/contest.ts";
import type { Fish } from "@/lib/fish.ts";
import type { Save } from "@/lib/save.ts";
import { Avatar, Icon } from "./bits.tsx";

export type Climber = { name: string; points: number; img?: string; fish?: Fish; me?: boolean; prize?: number; /** Shown in place of points. */ line?: string };

const FLOORS = [1, 2, 3, 4];
const SPOTS = FLOORS.reduce((a, b) => a + b, 0);

/** First place at the top, then two, three and four. Everyone after tenth goes in a list below. */
export function Pyramid({ people, floors = 4 }: { people: Climber[]; floors?: number }) {
  let next = 0;
  return (
    <>
      <ol className="pyramid">
        {FLOORS.slice(0, Math.max(floors, FLOORS.findIndex((_, i) => (i + 1) * (i + 2) / 2 >= Math.min(people.length, SPOTS)) + 1)).map((size, f) => (
          <li key={size} className={`floor f${size}`}>
            <ol start={next + 1}>
              {Array.from({ length: size }, () => {
                const at = next++;
                const p = people[at] as Climber | undefined;
                return (
                  <li key={at} className={`${p?.me ? "mine" : ""} ${p ? "" : "gap"}`}>
                    {f === 0 && <span className="crown"><Icon name="crown" /></span>}
                    {p?.fish ? <Avatar player={{ name: p.name, img: p.img ?? "", fish: p.fish }} /> : <span className="av ghost">?</span>}
                    <b>{at + 1}</b>
                    <strong>{p ? p.name : "Free spot"}</strong>
                    {p && <small>{p.line ?? p.points}</small>}
                    {!!p?.prize && <em>${p.prize}</em>}
                  </li>
                );
              })}
            </ol>
          </li>
        ))}
      </ol>
      {people.length > SPOTS && (
        <ol className="lboard card" start={SPOTS + 1}>
          {people.slice(SPOTS).map((p, i) => <li key={p.name + i} className={p.me ? "me2" : ""}><b>{SPOTS + i + 1}</b><span>{p.name}</span><strong>{p.points}</strong></li>)}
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
    <section className="card leaders">
      <div className="chead"><h2>{friends ? "You and your friends" : "This week's winners"}</h2>{!friends && <span className="mute">Resets Monday</span>}</div>
      <div className="tabs" role="group" aria-label="Which leaderboard?">
        <button aria-pressed={!friends} onClick={() => setFriends(false)}>Contests</button>
        <button aria-pressed={friends} onClick={() => setFriends(true)}>Friends</button>
      </div>
      <Pyramid people={friends ? pals : winners} floors={3} />
      <p className="mute center">
        {!friends ? winners.length ? "Test version. The other players are the computer." : "Nobody has won yet this week. That could be you."
          : !save.rivals.length ? "Battle your friends to fill the pyramid."
          : place ? `${pals[place - 1].points - pals[place].points} more points and you pass ${pals[place - 1].name}.` : "You're on top. Kivo is disgusted."}
      </p>
    </section>
  );
}
