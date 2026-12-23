import { rankFor } from "@/lib/game.ts";
import type { Save } from "@/lib/save.ts";
import { KIVO } from "@/lib/fish.ts";
import { Avatar, FishPic, Icon3 } from "./bits.tsx";
import type { Tab } from "./Home.tsx";

const NAV = [["home", "Home", "home"], ["courses", "Courses", "cap"], ["battle", "Battle", "bolt"], ["progress", "Progress", "bars"]] as const;

type NavProps = { tab?: Tab; onTab: (t: Tab) => void };
const Links = ({ tab, onTab }: NavProps) =>
  NAV.map(([t, text, icon]) => (
    <button key={t} aria-current={t === tab ? "page" : undefined} onClick={() => onTab(t)}><Icon3 name={icon} />{text}</button>
  ));

/** The menu on phones. */
export const Dock = (p: NavProps) => <div className="dock"><nav aria-label="Main"><Links {...p} /></nav></div>;

type SideProps = NavProps & { save: Save; onWallet: () => void; onPlayer: () => void; onAsk: () => void; at: string };

/** The menu on wide screens. It stays on every page except lessons, live classes and battles. */
export function Side({ save, onWallet, onPlayer, onAsk, at, ...nav }: SideProps) {
  return (
    <aside className="side-nav">
      <span className="brand">Kivora</span>
      <nav aria-label="Main">
        <Links {...nav} />
        <button onClick={onAsk}><span className="i3"><FishPic fish={KIVO} /></span>Ask Kivo</button>
        <button aria-current={at === "wallet" ? "page" : undefined} onClick={onWallet}><Icon3 name="wallet" />Wallet</button>
      </nav>
      <button className="whoami" aria-current={at === "player" ? "page" : undefined} onClick={onPlayer}>
        <Avatar player={save} />
        <span><strong>{save.name.trim() || "You"}</strong><small>{rankFor(save.xp)}</small></span>
      </button>
    </aside>
  );
}
