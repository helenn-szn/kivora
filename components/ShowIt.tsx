import { Icon } from "./bits.tsx";
import { Pic, type PicName } from "./Pics.tsx";
import type { Show, Tone } from "@/lib/shows.ts";

const cls = (base: string, t?: Tone) => (t ? `${base} t-${t}` : base);
const Mark = ({ ok }: { ok: boolean }) => <i className={ok ? "mk ok" : "mk no"}><Icon name={ok ? "tick" : "close"} color="#fff" /></i>;
/** A drawing on its plate. The ring round it says good, bad or worth noticing. */
const Plate = ({ name, t, big }: { name?: string; t?: Tone; big?: boolean }) => (name ? <span className={cls(big ? "plate big" : "plate", t)}><Pic name={name as PicName} /></span> : null);
const Rows = ({ rows }: { rows: [string, string, Tone?][] }) => (
  <dl>{rows.map(([k, v, t]) => <div key={k}><dt>{k}</dt><dd className={cls("", t).trim()}>{(v === "Yes" || v === "No") && t ? <b className="yn">{v}</b> : v}</dd></div>)}</dl>
);
/** Bars share one scale. Anything too small to see still gets a sliver. */
const Bars = ({ rows, art = [] }: { rows: [string, number, string, Tone?][]; art?: string[] }) => {
  const most = Math.max(...rows.map((r) => r[1]));
  return (
    <div className="sbars">
      {rows.map(([k, n, v, t], i) => (
        <div key={k} className={art[i] ? "drawn" : ""}><Plate name={art[i]} t={t} /><p><span>{k}</span><b>{v}</b></p><i className={cls("", t).trim()} style={{ width: `${Math.max(1.6, (n / most) * 100)}%` }} /></div>
      ))}
    </div>
  );
};

/** The words that go with a visual, for whoever wants the whole story. */
export const captionOf = (s: Show): string => (s.k === "case" ? s.text : s.k === "scan" ? s.note ?? "" : s.k === "flow" || s.k === "bars" || s.k === "split" || s.k === "urls" ? s.foot ?? "" : "");

/** The visual on a lesson page: a real event, a record, a wallet screen, a comparison or a set of steps. `art` names its drawings. */
export function ShowIt({ show: s, art: names = "" }: { show: Show; art?: string }) {
  const art = names.split(" ").filter(Boolean);
  switch (s.k) {
    case "case":
      return (
        <figure className="illus s-case">
          <Plate name={art[0]} big />
          <p className="swhen"><b>It really happened</b>{s.when}</p>
          <p className="sbig">{s.big} <span>{s.what}</span></p>
          {s.bars && <Bars rows={s.bars.map(([k, n, v], i) => [k, n, v, i ? "bad" : "gold"])} />}
          <a href={s.url} target="_blank" rel="noreferrer">Read it at {s.src}</a>
        </figure>
      );
    case "scan":
      return (
        <figure className="illus s-scan">
          <Plate name={art[0]} big />
          <div><p className="shead">{s.title}</p><Rows rows={s.rows} /></div>
        </figure>
      );
    case "phone":
      return (
        <figure className="illus s-phone">
          <div className="scr">
            <Plate name={art[0]} big />
            <p className="shead">{s.ask}</p>
            <Rows rows={s.rows} />
            {s.warn && <p className="swarn">{s.warn}</p>}
            <p className="sbtns" aria-hidden="true">{s.no && <span>{s.no}</span>}<span className="yes">{s.yes}</span></p>
          </div>
        </figure>
      );
    case "flow":
      return (
        <figure className="illus s-flow">
          <ol>{s.steps.map(([a, b, t], i) => <li key={i} className={cls("", t).trim()}><Plate name={art[i]} t={t} /><strong>{a}</strong><span>{b}</span></li>)}</ol>
        </figure>
      );
    case "bars":
      return <figure className="illus s-bars"><Bars rows={s.rows} art={art} /></figure>;
    case "split":
      return (
        <figure className="illus s-split">
          <div className={s.cols.length > 3 ? "cols four" : "cols"}>{s.cols.map(([a, lines, t], i) => <div key={a} className={cls("", t).trim()}><Plate name={art[i]} t={t} /><strong>{a}</strong>{lines.map((l) => <span key={l}>{l}</span>)}</div>)}</div>
        </figure>
      );
    case "cells":
      return (
        <figure className="illus s-cells">
          <div className={s.total > 10 ? "cells many" : "cells"} aria-hidden="true">{Array.from({ length: s.total }, (_, i) => <i key={i} className={i < s.on ? "on" : i < s.on + (s.bad ?? 0) ? "bad" : ""} />)}</div>
          <figcaption><b>{s.left}</b> {s.foot}</figcaption>
        </figure>
      );
    case "urls":
      return (
        <figure className="illus s-urls">
          {s.rows.length === 1 && <Plate name="search" big />}
          <ul>{s.rows.map(([u, ok, why]) => <li key={u}><Mark ok={ok} /><p><b>{u}</b><span>{why}</span></p></li>)}</ul>
        </figure>
      );
    case "book":
      return (
        <figure className="illus s-book">
          <div className="cols">
            {([["Buyers", s.buys, "good"], ["Sellers", s.sells, "bad"]] as const).map(([who, rows, t]) => (
              <div key={who} className={`t-${t}`}><strong>{who}</strong>{rows.map(([price, n]) => <p key={price}><b>${price}</b><span>{n} SUI</span></p>)}</div>
            ))}
          </div>
          <figcaption>{s.foot}</figcaption>
        </figure>
      );
    case "chat":
      return (
        <figure className="illus s-chat">
          {s.rows.map(([who, t], i) => <p key={i} className={who}><span className="sr">{who === "you" ? "You: " : who === "ai" ? "AI agent: " : "Them: "}</span>{t}</p>)}
          {s.foot && <figcaption>{s.foot}</figcaption>}
        </figure>
      );
  }
}
