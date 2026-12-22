import { drawFish, SEA, type Fish, type Mood } from "@/lib/fish.ts";

export type Player = { name: string; img: string; fish: Fish };

export const FishPic = ({ fish, mood }: { fish: Fish; mood?: Mood }) => (
  // Safe: drawFish only ever writes its own shapes, chosen by small numbers.
  <span style={{ display: "block" }} dangerouslySetInnerHTML={{ __html: drawFish(fish, mood) }} />
);

export function Avatar({ player, big }: { player: Player; big?: boolean }) {
  return (
    <span className={big ? "av big" : "av"} style={player.img ? undefined : { background: SEA[player.fish.w] }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {player.img ? <img src={player.img} alt="" /> : <FishPic fish={player.fish} />}
    </span>
  );
}

const PATHS = {
  star: "M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.8 9.2l7.1-.9Z",
  heart: "M12 21C3 14.5 1.5 10.5 1.5 7.7A5.5 5.5 0 0 1 12 5.2 5.5 5.5 0 0 1 22.5 7.7C22.5 10.5 21 14.5 12 21Z",
  flame: "M12 1c1 5 6.5 7 6.5 13a6.5 6.5 0 0 1-13 0c0-3 1.5-5 3-6.5 0 2 .8 3 1.8 3.5C10 7 10 4 12 1Z",
  lock: "M7 10V7.5a5 5 0 0 1 10 0V10h1.5a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5v-8A1.5 1.5 0 0 1 5.5 10Zm2.5 0h5V7.5a2.5 2.5 0 0 0-5 0Z",
  tick: "M9.2 19.5 2.5 12.8l2.9-2.9 3.8 3.8 9.4-9.4 2.9 2.9Z",
  soundOn: "M3 9v6h4l6 5V4L7 9Zm13-1.5a6 6 0 0 1 0 9v-2.6a3.5 3.5 0 0 0 0-3.8Z",
  soundOff: "M3 9v6h4l6 5V4L7 9Zm12.3.7 1.4-1.4L19 10.6l2.3-2.3 1.4 1.4L20.4 12l2.3 2.3-1.4 1.4L19 13.4l-2.3 2.3-1.4-1.4L17.6 12Z",
};

export const Icon = ({ name, color = "currentColor" }: { name: keyof typeof PATHS; color?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={PATHS[name]} fill={color} />
  </svg>
);

export const Stars = ({ n }: { n: number }) => (
  <div className="stars" role="img" aria-label={`${n} of 3 stars`}>
    {[0, 1, 2].map((i) => (
      <Icon key={i} name="star" color={i < n ? "#ffd33d" : "#a9b4d8"} />
    ))}
  </div>
);
