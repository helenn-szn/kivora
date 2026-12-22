"use client";
import { useMemo, useState } from "react";
import type { Exercise } from "@/lib/course.ts";
import { shuffle } from "@/lib/game.ts";

type Of<K extends Exercise["kind"]> = Extract<Exercise, { kind: K }>;
type Props<K extends Exercise["kind"]> = { ex: Of<K>; done: boolean; onDone: (right: boolean) => void; onSlip: () => void };

/** One quiz question. It reports back once: right or wrong. */
export function ExerciseView({ ex, ...rest }: { ex: Exercise; done: boolean; onDone: (right: boolean) => void; onSlip: () => void }) {
  if (ex.kind === "pick") return <Pick ex={ex} {...rest} />;
  if (ex.kind === "true") return <TrueFalse ex={ex} {...rest} />;
  if (ex.kind === "match") return <Match ex={ex} {...rest} />;
  if (ex.kind === "bug") return <Bug ex={ex} {...rest} />;
  return <Build ex={ex} {...rest} />;
}

function Pick({ ex, done, onDone }: Props<"pick">) {
  const order = useMemo(() => shuffle(ex.options), [ex]);
  const [picked, setPicked] = useState("");
  return (
    <>
    {ex.code && <Code>{ex.code}</Code>}
    <div className="opts one">
      {order.map((o) => (
        <button
          key={o}
          data-right={o === ex.options[0]}
          disabled={done}
          className={done && o === ex.options[0] ? "yes" : o === picked ? "no" : ""}
          onClick={() => {
            setPicked(o);
            onDone(o === ex.options[0]);
          }}
        >
          {o}
        </button>
      ))}
    </div>
    </>
  );
}

function TrueFalse({ ex, done, onDone }: Props<"true">) {
  const [picked, setPicked] = useState<boolean>();
  return (
    <div className="opts pair">
      {[true, false].map((v) => (
        <button
          key={String(v)}
          data-right={v === ex.answer}
          disabled={done}
          className={done && v === ex.answer ? "yes" : v === picked ? "no" : ""}
          onClick={() => {
            setPicked(v);
            onDone(v === ex.answer);
          }}
        >
          {v ? "True" : "False"}
        </button>
      ))}
    </div>
  );
}

function Match({ ex, done, onDone, onSlip }: Props<"match">) {
  const left = useMemo(() => shuffle(ex.pairs.map((_, i) => i)), [ex]);
  const right = useMemo(() => shuffle(ex.pairs.map((_, i) => i)), [ex]);
  const [held, setHeld] = useState<{ side: 0 | 1; i: number } | null>(null);
  const [found, setFound] = useState<number[]>([]);
  const [slip, setSlip] = useState("");

  function tap(side: 0 | 1, i: number) {
    setSlip("");
    if (!held || held.side === side) return setHeld({ side, i });
    setHeld(null);
    if (held.i !== i) {
      setSlip(`${side}${i} ${held.side}${held.i}`);
      return onSlip();
    }
    const all = [...found, i];
    setFound(all);
    if (all.length === ex.pairs.length) onDone(true);
  }
  const cell = (side: 0 | 1, i: number) => (
    <button
      key={i}
      data-pair={i}
      data-side={side}
      disabled={done || found.includes(i)}
      aria-pressed={held?.side === side && held.i === i}
      className={found.includes(i) ? "yes" : slip.includes(`${side}${i}`) ? "no" : held?.side === side && held.i === i ? "held" : ""}
      onClick={() => tap(side, i)}
    >
      {ex.pairs[i][side]}
    </button>
  );
  return (
    <div className="opts match">
      <div>{left.map((i) => cell(0, i))}</div>
      <div>{right.map((i) => cell(1, i))}</div>
    </div>
  );
}

function Build({ ex, done, onDone }: Props<"build">) {
  const tiles = useMemo(() => shuffle([...ex.words, ...ex.extra].map((word, id) => ({ id, word }))), [ex]);
  const [line, setLine] = useState<number[]>([]);
  const wordOf = (id: number) => tiles.find((t) => t.id === id)!.word;
  return (
    <div className="build">
      <div className="slot" aria-label="Your sentence">
        {line.map((id) => (
          <button key={id} disabled={done} aria-label={`Remove ${wordOf(id)}`} onClick={() => setLine(line.filter((x) => x !== id))}>{wordOf(id)}</button>
        ))}
      </div>
      <div className="bank">
        {tiles.map((t) => (
          <button key={t.id} data-tile={t.id} disabled={done || line.includes(t.id)} onClick={() => setLine([...line, t.id])}>{t.word}</button>
        ))}
      </div>
      {done ? (
        <p>
          <strong>Answer:</strong> {ex.words.join(" ")}
        </p>
      ) : (
        <button className="btn" disabled={!line.length} onClick={() => onDone(line.map(wordOf).join(" ") === ex.words.join(" "))}>Check</button>
      )}
    </div>
  );
}

function Bug({ ex, done, onDone }: Props<"bug">) {
  const [picked, setPicked] = useState(-1);
  return (
    <div className="bug">
      {ex.lines.map((l, i) =>
        l ? (
          <button
            key={i}
            data-right={i === ex.bug}
            disabled={done}
            className={done && i === ex.bug ? "yes" : i === picked ? "no" : ""}
            onClick={() => {
              setPicked(i);
              onDone(i === ex.bug);
            }}
          >
            <code>{l}</code>
          </button>
        ) : <br key={i} />,
      )}
      {done && (
        <p>
          <strong>Fixed:</strong> <code>{ex.fix.trim()}</code>
        </p>
      )}
    </div>
  );
}

export const Code = ({ children }: { children: string }) => (
  <pre className="code" tabIndex={0} aria-label="Move code"><code>{children}</code></pre>
);
