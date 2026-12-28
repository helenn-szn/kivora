"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { LINK_SAID, askDeposit, pass, claimCertificate, cameToReset, claimName, claimNear, isGuest, logOut, playAsGuest, pull, push, watchUser, wear, type User } from "@/lib/account.ts";
import type { Challenge } from "@/lib/challenge.ts";
import { LESSON_XP, PERFECT_XP, lessonsAt, type Lesson } from "@/lib/course.ts";
import { COURSES, atStake, owedOnSui, stakeIn, commit, courseOf, dealFor, finished, freeLesson, placeIn, settle, type Course } from "@/lib/courses.ts";
import { didTask, type Task } from "@/lib/tasks.ts";
import { behind, forgetMemory, memoryOf, tuck } from "@/lib/memory.ts";
import { deal, dealMixed, oneOf, rankFor, rankProgress, score, starsFor, toCards, xpFor, type Answer, type Card } from "@/lib/game.ts";
import { award } from "@/lib/badges.ts";
import { BOSS, STAGES, questionsFor } from "@/lib/questions.ts";
import { RUN_OVER, VERDICT } from "@/lib/roasts.ts";
import { forget, join, load, meet, miss, fixed, seen, move, playedToday, store, streakNow, type Save } from "@/lib/save.ts";
import { stillTheirs } from "@/lib/pictures.ts";
import { beep } from "@/lib/sound.ts";
import { wakeVoice } from "@/lib/voice.ts";
import { Battle } from "./Battle.tsx";
import { Avatar, Icon, Icon3, PostOnX, Stars, type Player, Teacher } from "./bits.tsx";
import { Chat } from "./Chat.tsx";
import { LiveClass } from "./LiveClass.tsx";
import { Editor } from "./Editor.tsx";
import { Landing } from "./Landing.tsx";
import { LessonView } from "./LessonView.tsx";
import { Home, type Tab } from "./Home.tsx";
import { copyText } from "@/lib/copy.ts";
import { Side } from "./Side.tsx";
import { WearYeti } from "./WearYeti.tsx";
import type { Progress } from "./Path.tsx";
import { collect, computerPlayer, getContests, type Contest, type Contests, type Foe } from "@/lib/contest.ts";
import { ContestRun } from "./Contest.tsx";
import { AllContests, ContestPage, HostForm } from "./Hosting.tsx";
import { Finish, Judge } from "./Finish.tsx";
import { Guest, Keep } from "./Guest.tsx";
import { TOUR_COURSE, tourFrom } from "@/lib/tour.ts";
import { Finding, Wallet } from "./Match.tsx";
import { Commit, CoursePage, NewPassword, Setup, Welcome } from "./Start.tsx";


const Doing = dynamic(() => import("./Doing.tsx"), { ssr: false, loading: () => <div className="home"><p className="mute center" role="status">Getting it ready…</p></div> });
const Memory = dynamic(() => import("./Memory.tsx"), { ssr: false, loading: () => <div className="home"><p className="mute center" role="status">Opening his memory…</p></div> });
const NO_CERTIFICATE: Record<string, string> = {
  login: "Your login ran out. Log in again, then come back for it.",
  unfinished: "We can't see that this course is finished yet. Win its last battle, then try again.",
  guest: "Create an account first. Your place is saved.",
  "no-win": "We can't see a top three place for you in this contest. Refresh the page and look again.",
  empty: "Kivora is out of practice coins for fees. It's still yours, so try again later.",
  down: "Sui didn't answer in time. Nothing is lost, so try again in a moment.",
};
type Run = { id: number; cards: Card[]; stage?: number; rival?: Challenge; foe?: Foe };
type View =
  | { at: "map" }
  | { at: "player" }
  | { at: "course"; course: Course }
  | { at: "commit"; course: Course }
  | { at: "wallet"; back: View }
  | { at: "finding"; foe: Foe }
  | { at: "contests" }
  | { at: "host" }
  /** One contest's own page, by its code or id. */
  | { at: "event"; key: string }
  | { at: "contest"; contest: Contest }
  | { at: "lesson"; lesson: Lesson; stage: number; call?: boolean }
  | { at: "learned"; lesson: Lesson; stage: number; perfect: boolean; xp: number; verdict: string; rankUp: string; call?: boolean }
  /** The end of a course. */
  | { at: "done"; course: Course; line?: string }
  | { at: "judge" }
  | { at: "memory"; back: View }
  | { at: "task"; task: Task }
  | { at: "invite"; rival: Challenge }
  | { at: "battle"; run: Run }
  | { at: "result"; run: Run; answers: Answer[]; rankUp: string; line: string };

export function Game({ challenge, brokenLink, invite, judge }: { challenge?: Challenge | null; brokenLink?: boolean; /** Came by the judges' link. */ judge?: boolean; /** The code of a contest they were invited to, or empty when they still have to type it. */ invite?: string }) {
  const [save, setSave] = useState<Save | null>(null);
  const [view, setView] = useState<View>(challenge ? { at: "invite", rival: challenge } : judge ? { at: "judge" } : { at: "map" });

  // Someone logged in who came to type a code finds the box for it on the contests tab.
  const [tab, setTab] = useState<Tab>(invite === "" ? "battle" : "home");
  // Undefined while we find out who is logged in.
  const [user, setUser] = useState<User | null>();
  const [problem, setProblem] = useState("");
  /** They opened the link in a password email, and haven't picked the new one yet. */
  /** Which form a visitor opened: "in", "up", joining a contest as a guest, or none yet. */
  const [form, setForm] = useState<"in" | "up" | "guest" | null>(invite !== undefined ? "guest" : null);
  /** The name a contest guest just typed, waiting for their new account. */
  const guestName = useRef("");
  const [resetting, setResetting] = useState(cameToReset);
  const [contests, setContests] = useState<Contests | null>(null);
  const who = useRef<User | null>(null);
  const last = useRef<Save | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  /** Joins this device's progress with the account's, and saves the result in both places. */
  const sync = async () => {
    const u = who.current;
    if (!u) return false;
    try {
      const saved = await pull(u.id);
      if (who.current !== u) return false;
      const s = join(last.current!, u.id, saved);
      last.current = s;
      setSave(s);
      store(s);
      await push(u.id, s);
      return true;
    } catch {
      // It's still on the device, so try again in a while.
      clearTimeout(timer.current);
      if (who.current === u) timer.current = setTimeout(sync, 10000);
      return false;
    }
  };

  // The save is only in the browser, so the first drawing waits for it.
  useEffect(() => {
    const s = load();
    store(s);
    last.current = s;
    setSave(s);
    const stop = watchUser(async (u) => {
      if (u && u.id === who.current?.id) {
        // A guest who just made an account is the same player, now with an email.
        if (u.email !== who.current.email) setUser(Object.assign({}, Object.assign(who.current, u)));
        return;
      }
      who.current = u;
      if (!u) return setUser(null);
      const ok = await sync();
      if (who.current !== u) return;
      // A guest has said who they are, so they skip the set-up. If no name works, the set-up asks for one.
      if (ok && guestName.current) {
        const name = await claimNear(u.id, guestName.current, last.current!.fish);
        guestName.current = "";
        if (who.current !== u) return;
        if (name) update({ ...last.current!, name, ready: true });
      }
      // Without their saved progress, only someone already on this device can carry on.
      if (ok || last.current!.owner === u.id) return setUser(u);
      who.current = null;
      setProblem("Couldn't load your progress. Check your internet and refresh.");
      setUser(null);
    });
    // Coming back to the tab picks up what they did on another device.
    const back = () => void (document.visibilityState === "visible" && sync());
    document.addEventListener("visibilitychange", back);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", back);
    };
  }, []);
  const update = (now: Save) => {
    // Always later than the last change, even if the device's clock jumps back.
    const s = { ...award(settle(now)), at: Math.max(Date.now(), last.current!.at + 1) };
    last.current = s;
    setSave(s);
    store(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(sync, 800);
  };

  /** Gets what's on, and puts any new prize in the wallet. */
  const refresh = async () => {
    const u = who.current;
    try {
      const now = await getContests();
      if (who.current !== u) return;
      setContests(now);
      // A guest's prize waits until they have an account.
      const s = u && isGuest(u) ? last.current! : collect(last.current!, now.won);
      if (s !== last.current) update(s);
    } catch {
      // Tried again in a few seconds.
    }
  };
  // Contests can start at any time, so look for them while the player is on a page that shows them.
  const watching = !!user && ["map", "wallet", "contests", "event"].includes(view.at);
  /** The next time one starts or closes. */
  const ends = contests?.list.flatMap((c) => [c.starts, c.ends]).filter((t) => t > Date.now()).sort((a, b) => a - b)[0];
  useEffect(() => {
    if (!watching) return;
    refresh();
    const often = setInterval(() => void (document.visibilityState === "visible" && refresh()), 15000);
    const closing = ends && ends > Date.now() ? setTimeout(refresh, Math.min(ends - Date.now() + 1000, 2 ** 31 - 1)) : undefined;
    return () => {
      clearInterval(often);
      clearTimeout(closing);
    };
  }, [watching, view.at, ends, user?.id, user?.email]);
  const toContests = () => {
    setTab("battle");
    setView({ at: "map" });
  };
  const playGuest = async (name: string, code: string, fish: Save["fish"]) => {
    // Kept on the device first, so the new account starts with this face.
    update({ ...last.current!, fish, img: "", nft: null });
    guestName.current = name;
    invited.current = code;
    setProblem("");
    const no = await playAsGuest();
    if (no) guestName.current = "";
    return no;
  };
  // Someone who came by an invite sees the contest as soon as they're signed in and set up.
  const invited = useRef(invite);
  useEffect(() => {
    if (!user || !save?.ready || !invited.current) return;
    setView({ at: "event", key: invited.current });
    invited.current = "";
  }, [user?.id, save?.ready]);
  // An NFT that was sold stops being their picture.
  useEffect(() => {
    if (!user || !save?.nft) return;
    stillTheirs().then((yes) => {
      if (!yes && last.current!.nft) update({ ...last.current!, nft: null, img: "" });
    });
  }, [user?.id, !!save?.nft]);
  // Someone who finished after the old deadline is owed their money, so it's paid when they open the app.
  useEffect(() => {
    if (user && save?.ready && settle(save) !== save) update(save);
  }, [user?.id, save?.ready]);
  // Coins held on Sui for a finished course go back by themselves. If Sui can't be reached, the next page they open tries again.
  const sending = useRef(false);
  const owed = save ? owedOnSui(save).map((c) => c.id).join() : "";
  const giveBack = async () => {
    const u = who.current;
    if (!u || !owed || sending.current) return;
    sending.current = true;
    clearTimeout(timer.current);
    // The server reads the saved progress, so that goes up first.
    if (await sync())
      for (const id of owed.split(",")) {
        const now = await askDeposit(id);
        if (who.current === u && !("problem" in now) && now.state === "back") update({ ...last.current!, held: { ...last.current!.held, [id]: { id: now.id, back: now.tx ?? "yes" } } });
      }
    sending.current = false;
  };
  useEffect(() => {
    if (user) giveBack();
  }, [user?.id, owed, view.at]);
  /** Puts anything new Lofi remembers in the locked copy, if they've turned that on. */
  const tuckIn = async () => {
    const [u, l] = [who.current, last.current?.memory];
    if (!u || !l?.blob) return;
    const m = memoryOf(u.id);
    // Walrus keeps it for a set time, so an old copy is saved again before it runs out.
    if (behind(m, l) || (m.saved && Date.now() - l.at < 20 * 86400000)) return;
    try {
      const now = await tuck(u.id, l.address);
      if (who.current === u && last.current!.memory?.blob === l.blob) update({ ...last.current!, memory: now });
    } catch {
      // It's still on this device. The next page they open tries again.
    }
  };
  const talking = ["ask", "lesson", "memory"].includes(view.at);
  useEffect(() => {
    if (user && !talking) tuckIn();
  }, [user?.id, talking]);
  // The braces matter: some browsers return a promise from scrollTo, and React would call it.
  useEffect(() => {
    scrollTo(0, 0);
  }, [view]);
  if (!save) return <main aria-busy="true" />;

  const play = (...notes: number[]) => {
    if (save.sound) beep(...notes);
  };
  const name = save.name.trim() || "You";
  /** Questions from the lesson they just did that they got wrong. */
  const still = view.at === "learned" ? save.missed.filter((m) => m.l === view.lesson.id).length : 0;
  const streak = streakNow(save);

  const begin = (run: Omit<Run, "id">) => {
    play(330, 440);
    setView({ at: "battle", run: { ...run, id: Date.now() } });
  };
  const dive = (stage: number) => begin({ stage, cards: deal(questionsFor(stage, save.know)) });

  const learn = (stage: number, lesson: Lesson, call = false) => {
    if (call) wakeVoice();
    else play(330, 440);
    setView({ at: "lesson", stage, lesson, call });
  };
  const nextIn = (stage: number) => lessonsAt(stage, save.know).find((l) => !save.lessons.includes(l.id));
  /** The first lesson of a course is free. Everything else needs the money down. */
  const paid = (stage: number, then: () => void, lesson?: Lesson) => {
    const c = courseOf(stage);
    if (dealFor(save, c) !== "none" || lesson?.id === freeLesson(c, save.know).id) then();
    else setView({ at: "commit", course: c });
  };
  /** Goes on with this level: its next lesson, or its battle. A live class leads to another one. */
  const goOn = (stage: number, call = false) => {
    const l = nextIn(stage);
    paid(stage, () => (l ? learn(stage, l, call) : dive(stage)), l);
  };
  const go = (c: Course, call: boolean) => {
    if (save.course !== c.id) update({ ...save, course: c.id });
    goOn(placeIn(save, c).stage, call);
  };
  const progressIn = (c: Course): Progress => {
    const { stage, lesson } = placeIn(save, c);
    return { stars: save.stars, lessons: save.lessons, know: save.know, free: dealFor(save, c) === "none" ? freeLesson(c, save.know).id : undefined, current: stage, next: lesson?.id };
  };
  const goHome = () => {
    setTab("home");
    setView({ at: "map" });
  };
  /** Playing before signing up. There are no pages to go back to yet, only the start. */
  const guest = !user;
  const start: View = save.tour ? { at: "judge" } : { at: "map" };
  const backTo = (stage: number) => () => setView(guest ? start : { at: "course", course: courseOf(stage) });
  /** One lesson with Lofi, without an account. */
  const tryLesson = (call: boolean) => learn(0, lessonsAt(0, "some")[0], call);

  function learned(stage: number, lesson: Lesson, perfect: boolean, call?: boolean) {
    const first = !save!.lessons.includes(lesson.id);
    const xp = (first ? LESSON_XP : LESSON_XP / 2) + (perfect ? PERFECT_XP : 0);
    const after = { ...playedToday(save!), xp: save!.xp + xp };
    if (first) after.lessons = [...save!.lessons, lesson.id];
    if (perfect) {
      after.perfect++;
      after.missed = after.missed.filter((m) => m.l !== lesson.id);
    }
    if (call) after.calls++;
    update(after);
    play(523, 659, 784, 1047);
    const c = courseOf(stage);
    if (!finished(save!, c) && finished(after, c)) return setView({ at: "done", course: c });
    const rank = rankFor(after.xp);
    setView({ at: "learned", stage, lesson, perfect, xp, verdict: oneOf(VERDICT[save!.level][perfect ? 1 : 0]), call, rankUp: rank === rankFor(save!.xp) ? "" : rank });
  }

  function finish(run: Run, answers: Answer[]) {
    const s = score(answers);
    const stars = run.stage === undefined ? 0 : starsFor(s);
    const after = { ...playedToday(save!), xp: save!.xp + xpFor(s.points) };
    if (run.foe) after.xp += s.points > run.foe.points ? 20 : 0;
    else if (run.stage !== undefined) after.stars = save!.stars.map((n, i) => (i === run.stage ? Math.max(n, stars) : n));
    else {
      after.best = Math.max(save!.best, s.points);
      if (run.rival) {
        after.rivals = meet(save!.rivals, run.rival);
        if (s.points > run.rival.points) after.wins++;
      }
    }
    update(after);
    const rank = rankFor(after.xp);
    const c = run.stage === undefined ? undefined : courseOf(run.stage);
    if (c && !finished(save!, c) && finished(after, c)) {
      play(523, 659, 784, 1047);
      return setView({ at: "done", course: c, line: run.stage === BOSS ? "You beat me. Don't tell anyone." : undefined });
    }
    if (run.stage === undefined || stars) play(523, 659, 784, 1047);
    else play(300, 220, 150);
    setView({
      at: "result",
      run,
      answers,
      rankUp: rank === rankFor(save!.xp) ? "" : rank,
      line: RUN_OVER[save!.level][s.right === 5 ? 2 : s.right > 2 ? 1 : 0],
    });
  }

  const rename = async (name: string) => {
    const no = user ? await claimName(user.id, name, save.fish) : "";
    if (!no) update({ ...last.current!, name });
    return no;
  };
  /** Asks for a certificate. The server reads the saved progress, so that goes up first. */
  const claim = async (course: Course, to: string) => {
    clearTimeout(timer.current);
    if (!(await sync())) return NO_CERTIFICATE.down;
    const r = await claimCertificate({ course: course.id }, to);
    if ("problem" in r) return NO_CERTIFICATE[r.problem] ?? NO_CERTIFICATE.down;
    update({ ...last.current!, certificates: { ...last.current!.certificates, [course.id]: r.id } });
    play(523, 659, 784, 1047);
    return "";
  };
  /** Asks for a winner's badge. The server checks the final scores for itself. */
  const claimWin = async (contest: string, to: string) => {
    const r = await claimCertificate({ contest }, to);
    if ("problem" in r) return NO_CERTIFICATE[r.problem] ?? NO_CERTIFICATE.down;
    update({ ...last.current!, certificates: { ...last.current!.certificates, [`win:${contest}`]: r.id } });
    play(523, 659, 784, 1047);
    return "";
  };
  const leave = async () => {
    await tuckIn();
    clearTimeout(timer.current);
    if (!(await sync())) return setProblem("Couldn't save your progress, so you're still logged in. Check your internet.");
    // Cleared first, so the next person on this device never sees it.
    forget();
    forgetMemory();
    last.current = load();
    setSave(last.current);
    setProblem("");
    setContests(null);
    who.current = null;
    setUser(null);
    setForm(null);
    setTab("home");
    setView({ at: "map" });
    import("@/lib/sui.ts").then((m) => m.forgetGoogle()).catch(() => {});
    await logOut();
  };
  // Choosing a photo or a character puts the NFT away.
  const setPlayer = (p: Player) => {
    if (save.nft) wear({ off: true });
    update({ ...save, ...p, nft: null });
  };

  const yeti = user && <WearYeti player={save} id={user.id} wallet={user.wallet} now={save.nft} onPick={(nft) => update({ ...last.current!, nft, img: nft?.image ?? "" })} />;

  // Lessons, calls, battles and one-question pages get the whole screen.
  if (resetting && user) return <main><NewPassword email={user.email} onDone={() => setResetting(false)} /></main>;
  const known = user || (user === undefined && save.owner);
  const framed = known && save.ready && ["map", "course", "wallet", "board", "player", "memory", "task", "contests", "host", "event"].includes(view.at);
  return (
    <div className={framed ? "frame" : undefined}>
      {framed && (
        <Side
          save={save}
          at={view.at}
          tab={view.at === "map" ? tab : view.at === "course" || view.at === "task" ? "courses" : ["event", "host", "contests"].includes(view.at) ? "battle" : undefined}
          onTab={(t) => {
            setTab(t);
            setView({ at: "map" });
            scrollTo(0, 0);
          }}
          onWallet={() => setView({ at: "wallet", back: { at: "map" } })}
          onPlayer={() => setView({ at: "player" })}
        />
      )}
      <header className="hud" hidden={!["result", "learned"].includes(view.at)}>
        <button className="who" aria-label="Edit your player" disabled>
          <Avatar player={save} />
          <span>
            {name} <small>{rankFor(save.xp)}</small>
            <span className="xp"><i style={{ width: `${rankProgress(save.xp)}%` }} /></span>
          </span>
        </button>
        <span className="pill"><Icon3 name="flame" />{streak} {streak === 1 ? "day" : "days"}</span>
        <button className="ico" aria-label={save.sound ? "Turn sound off" : "Turn sound on"} onClick={() => update({ ...save, sound: !save.sound })}>
          <Icon name={save.sound ? "soundOn" : "soundOff"} />
        </button>
      </header>
      {known && save.ready && <Chat save={save} shown={!!framed} onMemory={() => view.at !== "memory" && setView({ at: "memory", back: view })} />}
      <main>
        {view.at === "map" && !known && user === null && (form === "guest"
          ? <Guest code={invite ?? ""} face={save.fish} problem={problem} onPlay={playGuest} onForm={() => setForm("in")} />
          : form || problem || LINK_SAID || save.lessons.length > 0
          ? <Welcome key={form} problem={problem} start={form === "in"} tried={save.lessons.length > 0} onTry={tryLesson} onBack={form ? () => setForm(invite === undefined ? null : "guest") : undefined} />
          : <Landing onTry={tryLesson} onForm={(login) => { setForm(login ? "in" : "up"); scrollTo(0, 0); }} />)}
        {view.at === "map" && known && !save.ready && (
          <Setup save={save} nft={yeti} onChange={(x) => { if (x.fish || x.img) { if (save.nft) wear({ off: true }); update({ ...save, ...x, nft: null }); } else update({ ...save, ...x }); }} onName={rename}
            onDone={() => {
              update({ ...save, ready: true });
              // They finished a course before signing up, so that's where they carry on.
              const c = COURSES.find((x) => finished(save, x) && !save.certificates[x.id]);
              if (c) setView({ at: "done", course: c });
            }}
          />
        )}
        {view.at === "map" && known && save.ready && (
          <Home
            tab={tab}
            onTab={(t) => {
              setTab(t);
              scrollTo(0, 0);
            }}
            save={save}
            brokenLink={brokenLink}
            onCourse={(course) => setView({ at: "course", course })}
            onGo={go}
            onCommit={(course) => setView({ at: "commit", course })}
            onWallet={() => setView({ at: "wallet", back: { at: "map" } })}
            onMatch={() => setView({ at: "finding", foe: computerPlayer() })}
            onEvent={(key) => setView({ at: "event", key })}
            onHost={() => setView({ at: "host" })}
            onContests={() => setView({ at: "contests" })}
            contests={contests}
            onBattle={() => begin({ cards: dealMixed(save.know) })}
            onPlayer={() => setView({ at: "player" })}
            onMemory={() => setView({ at: "memory", back: { at: "map" } })}
            onSound={() => update({ ...save, sound: !save.sound })}
          />
        )}
        {view.at === "course" && (
          <CoursePage
            course={view.course}
            save={save}
            outline={{
              progress: progressIn(view.course),
              onLesson: (stage, l) => paid(stage, () => learn(stage, l), l),
              onBattle: (stage) => paid(stage, () => dive(stage)),
              onCall: (stage, l) => paid(stage, () => learn(stage, l, true), l),
              onTask: (task) => paid(task.stage, () => setView({ at: "task", task })),
              did: save.did,
            }}
            onBack={() => setView({ at: "map" })}
            onCommit={() => setView({ at: "commit", course: view.course })}
            onTry={() => go(view.course, save.mode === "call")}
            onGo={() => go(view.course, save.mode === "call")}
            onClaim={(to) => claim(view.course, to)}
          />
        )}
        {view.at === "task" && (
          <Doing task={view.task} proof={save.did[view.task.id]} onBack={backTo(view.task.stage)} onDone={(proof) => { update(didTask(last.current!, view.task.id, proof)); play(523, 659, 784, 1047); }} />
        )}
        {view.at === "commit" && (
          <Commit
            course={view.course}
            save={save}
            onBack={() => setView({ at: "course", course: view.course })}
            onAdd={() => setView({ at: "wallet", back: view })}
            onPay={() => {
              update(commit(save, view.course));
              play(440, 660, 880);
              goHome();
            }}
            onAsk={() => askDeposit(view.course.id)}
            onHeld={(now) => {
              update({ ...last.current!, course: view.course.id, held: { ...last.current!.held, [view.course.id]: { id: now.id, ...(now.state === "back" && { back: now.tx ?? "yes" }) } } });
              play(440, 660, 880);
              goHome();
            }}
          />
        )}
        {view.at === "memory" && user && <Memory player={user.id} locked={save.memory} onLocked={(memory) => update({ ...last.current!, memory })} onBack={() => setView(view.back)} />}
        {view.at === "wallet" && <Wallet save={save} nft={yeti} held={atStake(save)} onAdd={() => update(move(save, "Added test dollars", 50))} onBack={() => setView(view.back)} />}
        {view.at === "finding" && (
          <Finding save={save} foe={view.foe} onBack={() => setView({ at: "map" })} onStart={() => begin({ cards: dealMixed(save.know), foe: view.foe })} />
        )}
        {view.at === "contests" && <AllContests contests={contests} onOpen={(key) => setView({ at: "event", key })} onHost={() => setView({ at: "host" })} onBack={toContests} />}
        {view.at === "host" && (
          <HostForm
            save={save}
            onBack={toContests}
            onDone={(c, pot) => {
              play(440, 554, 659);
              if (pot) update(move(last.current!, `Prize for ${c.title}`, -pot));
              setView({ at: "event", key: c.code });
            }}
          />
        )}
        {view.at === "event" && (
          <ContestPage
            key={view.key}
            at={view.key}
            save={save}
            guest={!!user && isGuest(user)}
            onClaim={claimWin}
            onPlay={(contest) => {
              play(330, 440);
              setView({ at: "contest", contest });
            }}
            onCancelled={(c) => {
              const pot = c.prizes.reduce((a, b) => a + b, 0);
              if (pot) update(move(last.current!, `${c.title} was cancelled`, pot));
              toContests();
            }}
            onBack={toContests}
          />
        )}
        {view.at === "contest" && (
          <ContestRun
            key={view.contest.id}
            id={view.contest.id}
            size={view.contest.size}
            secs={view.contest.secs}
            player={save}
            playerName={name}
            level={save.level}
            play={play}
            onDone={async (points) => {
              play(523, 659, 784, 1047);
              update({ ...playedToday(last.current!), xp: last.current!.xp + xpFor(points) });
              setView({ at: "event", key: view.contest.id });
            }}
            onLeave={() => setView({ at: "event", key: view.contest.id })}
          />
        )}
        {view.at === "lesson" && view.call && (
          <LiveClass save={save} onMiss={(q) => update(miss(last.current!, { l: view.lesson.id, q }))} onFixed={(q) => update(fixed(last.current!, { l: view.lesson.id, q }))} onAsked={(qs) => update(seen(last.current!, view.lesson.id, qs))} key={view.lesson.id} lesson={view.lesson} know={save.know} level={save.level} voice={save.voice} onVoice={(voice) => update({ ...save, voice })} play={play} onLeave={backTo(view.stage)} onDone={(perfect) => learned(view.stage, view.lesson, perfect, true)} />
        )}
        {view.at === "lesson" && !view.call && (
          <LessonView save={save} before={save.missed.filter((m) => m.l === view.lesson.id).map((m) => m.q)} onMiss={(q) => update(miss(last.current!, { l: view.lesson.id, q }))} onFixed={(q) => update(fixed(last.current!, { l: view.lesson.id, q }))} onAsked={(qs) => update(seen(last.current!, view.lesson.id, qs))} key={view.lesson.id} lesson={view.lesson} know={save.know} level={save.level} play={play} onLeave={backTo(view.stage)} onDone={(perfect) => learned(view.stage, view.lesson, perfect)} />
        )}
        {view.at === "done" && <Finish course={view.course} save={save} line={view.line} guest={guest} onClaim={(to) => claim(view.course, to)} onJoin={() => setView({ at: "map" })} onHome={goHome} />}
        {view.at === "judge" && user !== undefined && (
          <Judge
            taken={!!user}
            onBattle={() => {
              const s = save.tour ? save : tourFrom(save);
              if (s !== save) update(s);
              dive(TOUR_COURSE.stages.at(-1)!);
            }}
            onLesson={() => tryLesson(true)}
            onHome={goHome}
          />
        )}
        {view.at === "learned" && (
          <section className="mid res">
            <div className="card">
              <div className="rfish"><Teacher mood="smug" /></div>
              <h1>{view.perfect ? "Perfect lesson" : "Lesson complete"}</h1>
              <p className="verdict">{view.verdict}{view.rankUp ? ` You're now a ${view.rankUp}!` : ""}</p>
              <div className="tot two">
                <div><b>+{view.xp}</b>XP</div>
                <div><b>{lessonsAt(view.stage, save.know).filter((l) => save.lessons.includes(l.id)).length}/{lessonsAt(view.stage, save.know).length}</b>lessons in {STAGES[view.stage].name}</div>
              </div>
              {!!still && <p className="mute small">You got {still === 1 ? "one question" : `${still} questions`} wrong. He&apos;ll bring {still === 1 ? "it" : "them"} up again.</p>}
              {guest ? (
                <>
                  <button className="btn" onClick={() => setView({ at: "map" })}>Save my progress</button>
                  <button className="btn alt" onClick={() => begin({ cards: dealMixed(save.know) })}>Battle a friend</button>
                  <p className="mute small">It&apos;s free. Lofi has eight more lessons in this course, and he&apos;ll remember what you got wrong.</p>
                </>
              ) : (
              <>
              <button className="btn" onClick={() => goOn(view.stage, view.call)}>{dealFor(save, courseOf(view.stage)) === "none" ? "Unlock the course" : nextIn(view.stage) ? `Next${view.call ? " class" : ""}: ${nextIn(view.stage)!.title}` : `Battle: ${STAGES[view.stage].name}`}</button>
              <button className="btn alt" onClick={backTo(view.stage)}>Back to the course</button>
              <button className="btn plain" onClick={goHome}><Icon name="home" />Back home</button>
              </>
              )}
              <PostOnX text={`Lofi the Yeti just marked my Sui lesson, “${view.lesson.title}”: “${view.verdict}” Think you'd do better?`} />
            </div>
          </section>
        )}
        {view.at === "player" && (
          <Editor onBack={() => setView({ at: "map" })} title="Your player" about="This is you in every battle." player={save} onChange={setPlayer} know={save.know} onKnow={(know) => update({ ...save, know })} mode={save.mode} onMode={(mode) => update({ ...save, mode })} level={save.level} onLevel={(level) => update({ ...save, level })} nft={yeti} done="Done" onDone={async (name) => { const no = await rename(name); if (!no) setView({ at: "map" }); return no; }}>
            {user && isGuest(user) && <Keep title="Keep this player" about="You're a guest, so this player is only on this device. Create an account to keep it and claim any prizes." />}
            {user && <div className="acct"><span className="mute">Logged in as {user.wallet ? `${user.wallet.slice(0, 6)}…${user.wallet.slice(-4)}` : isGuest(user) ? "a guest. Logging out loses this player" : user.email}</span><button className="chip" onClick={leave}>Log out</button>{problem && <p className="err" role="alert">{problem}</p>}</div>}
          </Editor>
        )}
        {view.at === "invite" && (
          <Editor
            onBack={goHome}
            title={`${view.rival.name} scored ${view.rival.points}. Beat it.`}
            about="Same questions about Sui, ten seconds each. No sign-up."
            player={save}
            onChange={setPlayer}
            level={save.level}
            onLevel={(level) => update({ ...save, level })}
            done="Start the battle"
            onDone={() => begin({ cards: toCards(view.rival.questions), rival: view.rival })}
          />
        )}
        {view.at === "battle" && (
          <Battle
            key={view.run.id}
            cards={view.run.cards}
            seconds={view.run.stage === undefined ? 10 : STAGES[view.run.stage].seconds}
            player={save}
            playerName={name}
            hearts={view.run.stage !== undefined}
            underName={view.run.foe ? "Quick match" : view.run.rival ? `${view.run.rival.points} to beat` : "Set the score"}
            hello={view.run.stage === BOSS ? "So you made it. Seven seconds. No mercy." : oneOf(["Go on, then. Impress me.", "This should be short."])}
            level={save.level}
            play={play}
            onDone={(answers) => finish(view.run, answers)}
            onLeave={view.run.stage === undefined ? goHome : backTo(view.run.stage)}
          />
        )}
        {view.at === "result" && (
          <Result view={view} save={save} onMap={view.run.stage === undefined ? () => setView({ at: "map" }) : backTo(view.run.stage)} onDive={dive} onNext={goOn} guest={guest} onDuel={() => begin({ cards: dealMixed(save.know) })} onHome={goHome} onRematch={() => setView({ at: "finding", foe: computerPlayer() })} />
        )}
      </main>
    </div>
  );
}

type ResultProps = {
  view: Extract<View, { at: "result" }>;
  save: Save;
  onMap: () => void;
  onDive: (stage: number) => void;
  onNext: (stage: number) => void;
  onDuel: () => void;
  onHome: () => void;
  /** Another go against a stranger. */
  onRematch: () => void;
  guest: boolean;
};

function Result({ view, save, onMap, onDive, onNext, onDuel, onHome, onRematch, guest }: ResultProps) {
  const { run, answers, rankUp, line } = view;
  const s = score(answers);
  const promoted = rankUp ? ` You're now a ${rankUp}!` : "";

  if (run.stage !== undefined) {
    const stage = run.stage;
    const stars = starsFor(s);
    const course = courseOf(stage);
    const ends = stage === course.stages[course.stages.length - 1];
    const all = finished(save, course);
    return (
      <section className="mid res">
        <div className="card">
          <Stars n={stars} />
          <h1>{!stars ? "Lofi wins" : stage === BOSS ? "You beat Lofi!" : all ? "Course finished" : "Level cleared"}</h1>
          <div className="rfish"><Teacher mood={stars ? "flat" : "smug"} /></div>
          <p>{line}{promoted}</p>
          {all && ["on", "back"].includes(dealFor(save, course)) && <p className="earned">{stakeIn(save, course)} is {dealFor(save, course) === "back" ? "back in your wallet" : "on its way back to you"}</p>}
          <div className="tot">
            <div><b>{s.right}/{run.cards.length}</b>right</div>
            <div><b>x{s.best}</b>best combo</div>
            <div><b>+{xpFor(s.points)}</b>XP</div>
          </div>
          {all && !!stars && !save.certificates[course.id] && <button className="btn" onClick={onMap}>Get your certificate</button>}
          <button className={all && !!stars && !save.certificates[course.id] ? "btn alt" : "btn"} onClick={() => (!stars ? onDive(stage) : ends ? onDuel() : onNext(stage + 1))}>
            {!stars ? "Try again" : ends ? "Battle a friend" : "Next level"}
          </button>
          <button className="btn alt" onClick={onMap}>{guest ? "Back" : "Back to the course"}</button>
          {!guest && <button className="btn plain" onClick={onHome}><Icon name="home" />Back home</button>}
        </div>
      </section>
    );
  }

  const { rival, foe } = run;
  if (foe) {
    const win = s.points > foe.points;
    const draw = s.points === foe.points;
    return (
      <section className="mid res">
        <div className="card">
          <h1>{draw ? "A draw. How boring." : win ? "You won" : `${foe.name} wins`}</h1>
          <div className="duo">
            <div className={win ? "win" : ""}><Avatar player={save} />{save.name.trim() || "You"}<b>{s.points}</b>{s.right} of {run.cards.length} right</div>
            <div className={!win && !draw ? "win" : ""}><Avatar player={{ name: "", img: "", fish: foe.fish }} />{foe.name}<b>{foe.points}</b>{foe.right} of {run.cards.length} right</div>
          </div>
          <p>{line}{promoted}</p>
          <button className="btn" onClick={onRematch}>Play again</button>
          <button className="btn alt" onClick={onHome}><Icon name="home" />Back home</button>
        </div>
      </section>
    );
  }
  const won = rival && s.points > rival.points;
  return (
    <section className="mid res">
      <div className="card">
        <h1>{!rival ? `You scored ${s.points}` : s.points === rival.points ? "A draw. How boring." : won ? `You beat ${rival.name}` : `${rival.name} wins`}</h1>
        {rival ? (
          <div className="duo">
            <div className={s.points > rival.points ? "win" : ""}>
              <Avatar player={save} />{save.name.trim() || "You"}<b>{s.points}</b>{s.right} of {run.cards.length} right
            </div>
            <div className={rival.points > s.points ? "win" : ""}>
              <Avatar player={{ name: rival.name, img: rival.img ?? "", fish: rival.fish }} />{rival.name}<b>{rival.points}</b>{rival.right} of {rival.questions.length} right
            </div>
          </div>
        ) : (
          <div className="rfish"><Teacher mood="smug" /></div>
        )}
        <p>{line}{promoted}</p>
        <Share run={run} answers={answers} save={save} points={s.points} rival={rival} />
        <button className="btn alt" onClick={onHome}><Icon name="home" />{rival && !save.ready ? "Learn Sui with Lofi" : "Back home"}</button>
      </div>
    </section>
  );
}

/** Asks the server for a signed battle link, then offers ways to send it. */
function Share({ run, answers, save, points, rival }: { run: Run; answers: Answer[]; save: Save; points: number; rival?: Challenge }) {
  const [link, setLink] = useState("");
  const [state, setState] = useState<"making" | "ready" | "copied" | "failed">("making");
  const [attempt, setAttempt] = useState(0);
  const { name, fish } = save;

  useEffect(() => {
    let live = true;
    setState("making");
    // Logged in, their NFT goes in the link too.
    pass().then((headers) => fetch("/api/challenge", {
      method: "POST",
      headers,
      body: JSON.stringify({ questions: run.cards.map((c) => c.q), answers, name, fish }),
    }))
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { path: string }) => {
        if (!live) return;
        setLink(location.origin + d.path);
        setState("ready");
      })
      .catch(() => live && setState("failed"));
    return () => {
      live = false;
    };
  }, [run, answers, name, fish, attempt]);

  if (state === "failed")
    return (
      <div className="stack">
        <p className="err">We couldn&apos;t make your battle link.</p>
        <button className="btn" onClick={() => setAttempt(attempt + 1)}>Try again</button>
      </div>
    );
  if (state === "making") return <p className="mute">Making your battle link…</p>;

  const text = rival
    ? points > rival.points
      ? `I just beat ${rival.name} on Kivora with ${points} points, and Lofi still insulted me. Your turn.`
      : `${rival.name} beat me on Kivora and a yeti laughed about it. Somebody avenge me.`
    : `I scored ${points} on Kivora while a grumpy yeti insulted me. Same questions about Sui. Beat me.`;
  return (
    <div className="stack">
      <a className="btn" target="_blank" rel="noreferrer" href={`https://x.com/intent/post?${new URLSearchParams({ text, url: link })}`}>Challenge friends on X</a>
      <button
        className="btn alt"
        onClick={() => copyText(link).then((ok) => setState(ok ? "copied" : "ready"))}
      >
        {state === "copied" ? "Link copied" : "Copy battle link"}
      </button>
    </div>
  );
}
