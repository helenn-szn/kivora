"use client";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Icon } from "./bits.tsx";

type PopProps = { label: string; className?: string; style?: CSSProperties; onClose: () => void; children: ReactNode | ((close: () => void) => ReactNode) };

/** A window over the page. Escape, the cross, or a tap outside closes it. */
export function Pop({ label, className = "", style, onClose, children }: PopProps) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => box.current?.showModal(), []);
  const close = () => box.current?.close();
  return (
    <dialog ref={box} className={`sheet ${className}`} style={style} aria-label={label} onClose={onClose} onClick={(e) => e.target === box.current && close()}>
      <div>
        <button className="ico cross" aria-label="Close" onClick={close}><Icon name="close" /></button>
        {typeof children === "function" ? children(close) : children}
      </div>
    </dialog>
  );
}

/** "Are you sure?", before walking out of a class, battle or contest. */
export const Quit = ({ title, text, stay, onStay, onLeave }: { title: string; text: string; stay: string; onStay: () => void; onLeave: () => void }) => (
  <Pop label={title} className="quit" onClose={onStay}>
    {(close) => (
      <>
        <h2>{title}</h2>
        <p>{text}</p>
        <div className="two"><button className="btn alt" onClick={onLeave}>Leave</button><button className="btn" autoFocus onClick={close}>{stay}</button></div>
      </>
    )}
  </Pop>
);
