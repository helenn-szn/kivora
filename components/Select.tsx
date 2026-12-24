"use client";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "./bits.tsx";
import { Pic, type PicName } from "./Pics.tsx";

export type Option<T> = { v: T; text: string; /** A few words under it, in the list. */ note?: string; pic?: PicName };
type Props<T> = { name: string; pic?: PicName; options: Option<T>[]; value: T; /** What to show when it isn't the option's own text. */ shown?: string; onPick: (v: T) => void };

/** A dropdown that shows pictures and notes. Works with a keyboard and a screen reader like an ordinary one. */
export function Select<T extends string | number>({ name, pic, options, value, shown, onPick }: Props<T>) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const chosen = Math.max(0, options.findIndex((o) => o.v === value));
  const [at, setAt] = useState(chosen);
  const now = options[chosen];
  const show = () => {
    const r = box.current!.getBoundingClientRect();
    const need = Math.min(options.length * 58 + 16, 374);
    setUp(innerHeight - r.bottom < need && r.top > innerHeight - r.bottom);
    setAt(chosen);
    setOpen(true);
  };
  const take = (i: number) => {
    onPick(options[i].v);
    setOpen(false);
  };
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  useEffect(() => {
    // Only the list scrolls, never the page.
    const [l, o] = [list.current, list.current?.children[at] as HTMLElement | undefined];
    if (!open || !l || !o) return;
    if (o.offsetTop < l.scrollTop) l.scrollTop = o.offsetTop - 8;
    else if (o.offsetTop + o.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = o.offsetTop + o.offsetHeight - l.clientHeight + 8;
  }, [open, at]);
  const key = (e: React.KeyboardEvent) => {
    const go = { ArrowDown: Math.min(at + 1, options.length - 1), ArrowUp: Math.max(at - 1, 0), Home: 0, End: options.length - 1 }[e.key];
    if (e.key === "Tab" || (open && e.key === "Escape")) return setOpen(false);
    if (go === undefined && e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    if (!open) show();
    else if (go === undefined) take(at);
    else setAt(go);
  };
  return (
    <div className={open ? "dd open" : "dd"} ref={box}>
      <button type="button" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}l`} aria-labelledby={`${id}n ${id}v`} aria-activedescendant={open ? `${id}${at}` : undefined} onClick={() => (open ? setOpen(false) : show())} onKeyDown={key} onBlur={() => setOpen(false)}>
        {(now.pic ?? pic) && <Pic name={(now.pic ?? pic)!} />}
        <span><small id={`${id}n`}>{name}</small><b id={`${id}v`}>{shown ?? now.text}</b></span>
        <Icon name="down" />
      </button>
      {open && (
        <ul id={`${id}l`} role="listbox" aria-labelledby={`${id}n`} className={up ? "up" : ""} ref={list}>
          {options.map((o, i) => (
            // The press must not take the focus off the button, or the list would close before the tap lands.
            <li key={o.v} id={`${id}${i}`} role="option" aria-selected={i === chosen} className={i === at ? "at" : ""} onPointerMove={() => i !== at && setAt(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => take(i)}>
              {o.pic && <Pic name={o.pic} />}<span>{o.text}{o.note && <small>{o.note}</small>}</span>{i === chosen && <Icon name="tick" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
