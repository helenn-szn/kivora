import { Icon } from "./bits.tsx";
import type { Show, Tone } from "@/lib/shows.ts";

const cls = (base: string, t?: Tone) => (t ? `${base} t-${t}` : base);
const Mark = ({ ok }: { ok: boolean }) => <i className={ok ? "mk ok" : "mk no"}><Icon name={ok ? "tick" : "close"} color="#fff" /></i>;

const Rows = ({ rows }: { rows: [string, string, Tone?][] }) => (
  <dl>{rows.map(([k, v, t]) => <div key={k}><dt>{k}</dt><dd className={cls("", t).trim()}>{v}</dd></div>)}</dl>
);
/** Bars share one scale. Anything too small to see still gets a sliver. */
const Bars = ({ rows }: { rows: [string, number, string, Tone?][] }) => {
  const most = Math.max(...rows.map((r) => r[1]));
  return (
    <div className="sbars">
      {rows.map(([k, n, v, t]) => (
        <div key={k}><p><span>{k}</span><b>{v}</b></p><i className={cls("", t).trim()} style={{ width: `${Math.max(1.2, (n / most) * 100)}%` }} /></div>
      ))}
    </div>
  );
};

/** The visual on a lesson page: a real event, a record, a wallet screen, a comparison or a set of steps. */
export function ShowIt({ show: s }: { show: Show }) {
  switch (s.k) {
    case "case":
      return (
        <figure className="illus s-case">
          <p className="swhen"><b>It really happened</b>{s.when}</p>
          <p className="sbig">{s.big} <span>{s.what}</span></p>
          {s.bars && <Bars rows={s.bars.map(([k, n, v], i) => [k, n, v, i ? "bad" : "gold"])} />}
          <figcaption>{s.text} <a href={s.url} target="_blank" rel="noreferrer">{s.src}</a></figcaption>
        </figure>
      );
    case "scan":
      return (
        <figure className="illus s-scan">
          <p className="shead"><Icon name="search" />{s.title}</p>
          <Rows rows={s.rows} />
          {s.note && <figcaption>{s.note}</figcaption>}
        </figure>
      );
    case "phone":
      return (
        <figure className="illus s-phone">
          <div className="scr">
            <p className="shead"><Icon name="wallet" />{s.ask}</p>
            <Rows rows={s.rows} />
            {s.warn && <p className="swarn">{s.warn}</p>}
            <p className="sbtns" aria-hidden="true">{s.no && <span>{s.no}</span>}<span className="yes">{s.yes}</span></p>
          </div>
        </figure>
      );
    case "flow":
      return (
        <figure className="illus s-flow">
          <ol>{s.steps.map(([a, b, t], i) => <li key={i} className={cls("", t).trim()}><strong>{a}</strong><span>{b}</span></li>)}</ol>
          {s.foot && <figcaption>{s.foot}</figcaption>}
        </figure>
      );
    case "bars":
      return <figure className="illus s-bars"><Bars rows={s.rows} />{s.foot && <figcaption>{s.foot}</figcaption>}</figure>;
    case "split":
      return (
        <figure className="illus s-split">
          <div className={s.cols.length > 3 ? "cols four" : "cols"}>{s.cols.map(([a, lines, t]) => <div key={a} className={cls("", t).trim()}><strong>{a}</strong>{lines.map((l) => <span key={l}>{l}</span>)}</div>)}</div>
          {s.foot && <figcaption>{s.foot}</figcaption>}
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
          <ul>{s.rows.map(([u, ok, why]) => <li key={u}><Mark ok={ok} /><p><b>{u}</b><span>{why}</span></p></li>)}</ul>
          {s.foot && <figcaption>{s.foot}</figcaption>}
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
