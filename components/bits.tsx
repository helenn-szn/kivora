"use client";
import { useId, useSyncExternalStore, type PointerEvent } from "react";
import { preload } from "react-dom";
import { Photo } from "./Face.tsx";
import { drawFish, EYES, LIDS, LOGO, SEA, type Fish, type Mood } from "@/lib/fish.ts";

export type Player = { name: string; img: string; fish: Fish };

export const FishPic = ({ fish }: { fish: Fish }) => (
  // Safe: drawFish only ever writes its own shapes, chosen by small numbers.
  <span style={{ display: "block" }} dangerouslySetInnerHTML={{ __html: drawFish(fish) }} />
);

type Face = "calm" | "loud";
const picture = (face: Face) => `/teacher/${face}-open.webp`;
// Both faces are fetched once and kept, so switching between them never waits for the network.
const kept: Partial<Record<Face, HTMLImageElement>> = {};
const from: Record<Face, string> = { calm: picture("calm"), loud: picture("loud") };
const here = new Set<Face>();
const waiting = new Set<() => void>();
function fetchFaces() {
  for (const face of ["calm", "loud"] as const) {
    if (kept[face]) continue;
    const img = (kept[face] = new Image());
    let tries = 0;
    img.onload = () => (here.add(face), waiting.forEach((f) => f()));
    // A dropped connection shouldn't leave him without a face.
    img.onerror = () => ++tries < 5 && setTimeout(() => (img.src = from[face] = `${picture(face)}?${tries}`), 800 * tries);
    img.src = picture(face);
  }
}
const hearFaces = (f: () => void) => {
  waiting.add(f);
  fetchFaces();
  return () => void waiting.delete(f);
};

/** Lofi the Yeti, who teaches. The two faces are cut from pictures his own team made. Don't redraw or recolour them. */
export function Teacher({ mood }: { mood?: Mood }) {
  const id = useId();
  const wanted: Face = mood === "shout" ? "loud" : "calm";
  const [calm, loud] = [useSyncExternalStore(hearFaces, () => here.has("calm"), () => false), useSyncExternalStore(hearFaces, () => here.has("loud"), () => false)];
  // His eyes are drawn on top of the picture, so they wait for it. Until the shouting face arrives he keeps the calm one.
  const face: Face = wanted === "loud" && loud ? "loud" : "calm";
  const ready = face === "loud" ? loud : calm;
  preload(picture("calm"), { as: "image" });
  preload(picture("loud"), { as: "image" });
  const [at, size] = wanted === "loud" ? [-4, 208] : [8, 184];
  return (
    <span style={{ display: "block" }}>
      <svg viewBox="0 0 200 200" role="img" aria-label="Lofi the Yeti">
        <svg x={at} y={at} width={size} height={size} viewBox="0 0 1000 1000">
          <image href={from[face]} width="1000" height="1000" {...{ decoding: "sync" }} />
          {ready && EYES[face].map((e, i) => (
            <g key={i} clipPath={`url(#${id}${i})`}>
              <clipPath id={`${id}${i}`}><path d={e.open} /></clipPath>
              <g className={mood === "shut" ? "pupil away" : mood === "smug" ? "pupil side" : mood === "roll" ? "pupil up" : "pupil"}>
                <circle cx={e.pupil[0]} cy={e.pupil[1]} r={e.pupil[2]} fill="#040509" />
                <circle cx={e.shine[0]} cy={e.shine[1]} r={e.shine[2]} fill="#fff" />
              </g>
              {mood === "smug" && <path d={LIDS[i]} fill="#649ad3" stroke="#040509" strokeWidth="11" />}
            </g>
          ))}
        </svg>
      </svg>
    </span>
  );
}
/** Makes his eyes follow the pointer, anywhere inside the element this is given to. */
export function follow(e: PointerEvent<HTMLElement>) {
  const face = e.currentTarget.querySelector(".pupil")?.closest("svg")?.getBoundingClientRect();
  if (!face) return;
  const [x, y] = [e.clientX - (face.left + face.width * 0.66), e.clientY - (face.top + face.height * 0.34)];
  const far = Math.max(1, Math.hypot(x, y));
  const reach = Math.min(1, far / 170);
  e.currentTarget.style.setProperty("--ex", ((x / far) * reach).toFixed(2));
  e.currentTarget.style.setProperty("--ey", ((y / far) * reach).toFixed(2));
}

/** Lofi with his stick, put together from his team's own drawing. */
// eslint-disable-next-line @next/next/no-img-element
export const Logo = () => <img className="logo" src={LOGO} alt="" width={512} height={512} />;
/** The logo and the name. */
export const Brand = () => <span className="brand"><Logo />Kivora</span>;

/** A photo from the device, or their NFT, or the face they picked. */
export function Avatar({ player, big }: { player: Player; big?: boolean }) {
  return (
    <span className={big ? "av big" : "av"} style={player.img ? undefined : { background: SEA[player.fish.w] }}>
      {player.img ? <Photo src={player.img}><FishPic fish={player.fish} /></Photo> : <FishPic fish={player.fish} />}
    </span>
  );
}

const PATHS = {
  mail: "M4 5h16a2 2 0 0 1 2 1.6l-10 6-10-6A2 2 0 0 1 4 5Zm-2 4.200 10 6 10-6V17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z",
  star: "M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.8 9.2l7.1-.9Z",
  heart: "M12 21C3 14.5 1.5 10.5 1.5 7.7A5.5 5.5 0 0 1 12 5.2 5.5 5.5 0 0 1 22.5 7.7C22.5 10.5 21 14.5 12 21Z",
  flame: "M12 1c1 5 6.5 7 6.5 13a6.5 6.5 0 0 1-13 0c0-3 1.5-5 3-6.5 0 2 .8 3 1.8 3.5C10 7 10 4 12 1Z",
  lock: "M7 10V7.5a5 5 0 0 1 10 0V10h1.5a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5v-8A1.5 1.5 0 0 1 5.5 10Zm2.5 0h5V7.5a2.5 2.5 0 0 0-5 0Z",
  search: "M10.5 3a7.5 7.5 0 0 1 6 12l4.7 4.700-1.900 1.900-4.700-4.700a7.500 7.500 0 1 1-4.100-13.900Zm0 2.600a4.900 4.900 0 1 0 0 9.800 4.900 4.900 0 0 0 0-9.800Z",
  tick: "M9.2 19.5 2.5 12.8l2.9-2.9 3.8 3.8 9.4-9.4 2.9 2.9Z",
  hand: "M8 11V5a1.500 1.500 0 0 1 3 0V3.500a1.500 1.500 0 0 1 3 0V5a1.500 1.500 0 0 1 3 0v8.500a7 7 0 0 1-7 7c-3 0-4.500-1.500-6-4l-2.300-4a1.500 1.500 0 0 1 2.500-1.600Z",
  close: "M6.500 4 12 9.500 17.500 4 20 6.500 14.500 12 20 17.500 17.500 20 12 14.500 6.500 20 4 17.500 9.500 12 4 6.500Z",
  clock: "M12 2.500a9.500 9.500 0 1 0 0 19 9.500 9.500 0 0 0 0-19Zm1.300 4v5l3.500 2.200-1.400 2.200-4.700-3V6.500Z",
  cut: "M4 5h16v5H4Zm0 9h10v5H4Zm12.500 0 1.500 1.200 1.500-1.200 1 1.200-1.200 1.300 1.200 1.400-1 1.200-1.500-1.200-1.500 1.200-1-1.200 1.200-1.400-1.200-1.300Z",
  map: "M9 3 3 5.500V21l6-2.500 6 2.500 6-2.500V3l-6 2.500Zm.8 3 4.400 1.800V18l-4.400-1.800Z",
  mic: "M12 2a4 4 0 0 1 4 4v5a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4ZM4.500 11H7a5 5 0 0 0 10 0h2.500a7.500 7.500 0 0 1-6.200 7.400V22h-2.600v-3.600A7.500 7.500 0 0 1 4.500 11Z",
  pause: "M6 4h4.500v16H6ZM13.500 4H18v16h-4.500Z",
  photo: "M9 4h6l1.500 2.500H20A1.500 1.500 0 0 1 21.500 8v10.500A1.500 1.500 0 0 1 20 20H4a1.500 1.500 0 0 1-1.500-1.500V8A1.500 1.500 0 0 1 4 6.500h3.500ZM12 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z",
  play: "M7 3.500v17l14-8.500Z",
  skip: "M4 4v16l11-8ZM16.500 4H20v16h-3.500Z",
  again: "M12 5V1.500L6 6.500l6 5V8a5 5 0 1 1-5 5H4a8 8 0 1 0 8-8Z",
  right: "M8.500 4.500 16 12l-7.500 7.500-2-2L12 12 6.500 6.500Z",
  book: "M3 4.500c3-1 6-.5 8 1v14c-2-1.500-5-2-8-1Zm18 0c-3-1-6-.5-8 1v14c2-1.500 5-2 8-1Z",
  bolt: "M13.500 1.500 4 13.500h6.500L9.500 22.500 20 9.500h-7Z",
  bars: "M4 13h4v8H4Zm6-10h4v18h-4Zm6 6h4v12h-4Z",
  home: "M12 2.500 2.500 10.500V21h6.500v-6.500h6V21h6.500V10.500Z",
  left: "M15.500 4.500 8 12l7.500 7.500 2-2L12 12l5.500-5.500Z",
  cap: "M12 3.500 1 9l11 5.500L21 10v6h2V9ZM5 13v4.500c2 2 4.500 3 7 3s5-1 7-3V13l-7 3.500Z",
  trophy: "M7 3h10v2h4v2.500a4.500 4.500 0 0 1-4.600 4.500A5.200 5.200 0 0 1 13.200 14v2.800H16V19H8v-2.200h2.800V14a5.200 5.200 0 0 1-3.200-2A4.500 4.500 0 0 1 3 7.500V5h4Zm0 4H5v.5a2.500 2.500 0 0 0 2 2.400Zm10 0v2.900a2.500 2.500 0 0 0 2-2.400V7ZM6.500 20.200h11V22h-11Z",
  wallet: "M4 5h14a2 2 0 0 1 2 2v1.500h1a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-1V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm12.500 6a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3Z",
  down: "M4.500 8.500 12 16l7.500-7.500-2-2L12 12 6.500 6.500Z",
  soundOn: "M3 9v6h4l6 5V4L7 9Zm13-1.5a6 6 0 0 1 0 9v-2.6a3.5 3.5 0 0 0 0-3.8Z",
  soundOff: "M3 9v6h4l6 5V4L7 9Zm12.3.7 1.4-1.4L19 10.6l2.3-2.3 1.4 1.4L20.4 12l2.3 2.3-1.4 1.4L19 13.4l-2.3 2.3-1.4-1.4L17.6 12Z",
};

export const Icon = ({ name, color = "currentColor" }: { name: keyof typeof PATHS; color?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={PATHS[name]} fill={color} />
  </svg>
);

/** The 3D icons in public/icons, for menus and headings. The scenes that made them are in art/icons.py. */
export const Icon3 = ({ name }: { name: "home" | "cap" | "bolt" | "bars" | "wallet" | "flame" | "lock" | "bell" | "mic" }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img className="i3" src={`/icons/${name}.webp`} alt="" width={160} height={160} />
);

export const Stars = ({ n }: { n: number }) => (
  <div className="stars" role="img" aria-label={`${n} of 3 stars`}>
    {[0, 1, 2].map((i) => (
      <Icon key={i} name="star" color={i < n ? "#f0a800" : "#cfd3dc"} />
    ))}
  </div>
);

/** Google's own mark, in its own colours. */
export const GoogleMark = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285f4" d="M22.500 12.200c0-.8-.1-1.500-.2-2.200H12v4.300h5.900a5 5 0 0 1-2.200 3.300v2.800h3.600c2.100-2 3.200-4.800 3.200-8.200Z" />
    <path fill="#34a853" d="M12 23c3 0 5.500-1 7.300-2.700l-3.600-2.700c-1 .7-2.200 1-3.700 1-2.900 0-5.300-1.900-6.200-4.500H2.200v2.800A11 11 0 0 0 12 23Z" />
    <path fill="#fbbc05" d="M5.800 14.100a6.600 6.600 0 0 1 0-4.200V7H2.200a11 11 0 0 0 0 9.900Z" />
    <path fill="#ea4335" d="M12 5.400c1.600 0 3 .6 4.200 1.600l3.200-3.100A11 11 0 0 0 2.200 7l3.600 2.900C6.700 7.300 9.100 5.400 12 5.400Z" />
  </svg>
);

/** Opens X with the words ready. Nothing is posted until they press Post there. */
export const PostOnX = ({ text }: { text: string }) => <a className="btn alt" href={`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(location.origin)}`} target="_blank" rel="noreferrer">Post his words on X</a>;
