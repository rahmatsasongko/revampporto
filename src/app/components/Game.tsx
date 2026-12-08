import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import confetti from "canvas-confetti";
import { Toaster, toast } from "sonner";
import {
  Bug as BugIcon,
  Download,
  Gamepad2,
  Map as MapIcon,
  Play,
  RotateCcw,
  Timer,
  Trophy,
  X,
} from "lucide-react";
import bug1 from "@/imports/qa-mascot/bug-1.webp";
import bug2 from "@/imports/qa-mascot/bug-2.webp";
import bug3 from "@/imports/qa-mascot/bug-3.webp";
import bug4 from "@/imports/qa-mascot/bug-4.webp";
import bug5 from "@/imports/qa-mascot/bug-5.webp";
import bug6 from "@/imports/qa-mascot/bug-6.webp";
import bugDead from "@/imports/qa-mascot/bug-dead.webp";
import fly1 from "@/imports/qa-mascot/fly-1.webp";
import fly2 from "@/imports/qa-mascot/fly-2.webp";
import fly3 from "@/imports/qa-mascot/fly-3.webp";
import fly4 from "@/imports/qa-mascot/fly-4.webp";
import fly5 from "@/imports/qa-mascot/fly-5.webp";
import fly6 from "@/imports/qa-mascot/fly-6.webp";
import flyDead from "@/imports/qa-mascot/fly-dead.webp";
import panicPose from "@/imports/qa-mascot/panic.webp";
import bugsGonePose from "@/imports/qa-mascot/bugs-gone.webp";

// ── Config ───────────────────────────────────────────────────────────────────
/** Zones are section ids; scrolling one into view the first time earns XP. */
const ZONES: Record<string, string> = {
  hero: "Spawn Point",
  about: "Character Bio",
  skills: "Loadout",
  work: "Missions",
  experience: "Quest Log",
  articles: "Library",
  contact: "Boss Room",
};

/** Where bugs hide, absolutely positioned inside each zone's <section>. */
const BUG_SPOTS: Record<string, string[]> = {
  hero: ["left-[10%] top-[58%]", "right-[12%] top-[16%]"],
  about: ["left-[1%] top-[6%]", "right-[3%] bottom-[8%]"],
  skills: ["left-[46%] top-[4%]", "right-[2%] bottom-[4%]"],
  work: ["left-[2%] top-[28%]", "right-[28%] bottom-[3%]"],
  experience: ["right-[5%] top-[10%]", "left-[8%] bottom-[6%]"],
  articles: ["left-[42%] bottom-[4%]"],
  contact: ["right-[10%] top-[18%]"],
};

/** One flying ladybug per zone, roaming wider than the crawlers. */
const FLY_SPOTS: Record<string, string> = {
  hero: "left-[40%] top-[12%]",
  about: "left-[48%] bottom-[20%]",
  skills: "left-[12%] top-[40%]",
  work: "right-[6%] top-[8%]",
  experience: "left-[45%] top-[45%]",
  articles: "right-[8%] top-[14%]",
  contact: "left-[12%] top-[30%]",
};

const BUG_SPRITES = [bug1, bug2, bug3, bug4, bug5, bug6];
const FLY_SPRITES = [fly1, fly2, fly3, fly4, fly5, fly6];
const TOTAL_BUGS =
  Object.values(BUG_SPOTS).flat().length + Object.keys(FLY_SPOTS).length;
const TOTAL_ZONES = Object.keys(ZONES).length;
const XP_PER_LEVEL = 100;
const COLORS = ["#e5484d", "#f5c542", "#3fbf6a", "#2f6fd6", "#12306e"];
const MODE_KEY = "qa-quest-mode";

type Mode = "title" | "play" | "browse";

type Game = {
  mode: Mode;
  xp: number;
  level: number;
  squashed: string[];
  zones: number;
  startedAt: number;
  wonAt: number | null;
  round: number;
  start: () => void;
  browse: () => void;
  award: (xp: number, msg: string) => void;
  squash: (id: string, x: number, y: number) => void;
};

const GameCtx = createContext<Game | null>(null);
export const useGame = () => useContext(GameCtx)!;

const fmtTime = (secs: number) =>
  `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;

// ── Provider ─────────────────────────────────────────────────────────────────
export function GameProvider({
  cvUrl,
  children,
}: {
  cvUrl: string;
  children: React.ReactNode;
}) {
  const [mode, setMode] = useState<Mode>(
    () => (sessionStorage.getItem(MODE_KEY) as Mode | null) ?? "play",
  );
  const [xp, setXp] = useState(0);
  const [squashed, setSquashed] = useState<string[]>([]);
  const [zones, setZones] = useState(0);
  const [startedAt, setStartedAt] = useState(Date.now);
  const [wonAt, setWonAt] = useState<number | null>(null);
  const [showWin, setShowWin] = useState(false);
  const [round, setRound] = useState(0);
  const seen = useRef(new Set<string>()); // sync dedupe: observer can fire twice before a re-render
  const playing = mode === "play";
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;

  const saveMode = (m: Mode) => {
    setMode(m);
    sessionStorage.setItem(MODE_KEY, m);
  };

  const start = () => {
    setXp(0);
    setSquashed([]);
    setZones(0);
    seen.current.clear();
    setStartedAt(Date.now());
    setWonAt(null);
    setShowWin(false);
    setRound((r) => r + 1);
    saveMode("play");
    // Instant: a smooth scroll would sweep past every zone and "discover" them all.
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const award = useCallback(
    (amount: number, msg: string) => {
      if (!playing) return;
      setXp((x) => x + amount);
      toast(`+${amount} XP · ${msg}`);
    },
    [playing],
  );

  const squash = (id: string, x: number, y: number) => {
    if (!playing || squashed.includes(id)) return;
    const count = squashed.length + 1;
    setSquashed((s) => [...s, id]);
    award(
      25,
      count === 1 ? "First bug squashed!" : `Bug squashed (${count}/${TOTAL_BUGS})`,
    );
    confetti({
      particleCount: 30,
      spread: 60,
      startVelocity: 22,
      scalar: 0.8,
      origin: { x: x / window.innerWidth, y: y / window.innerHeight },
      colors: COLORS,
      disableForReducedMotion: true,
    });
    if (count === TOTAL_BUGS) {
      setWonAt(Date.now());
      setShowWin(true);
      confetti({
        particleCount: 180,
        spread: 120,
        origin: { y: 0.6 },
        colors: COLORS,
        disableForReducedMotion: true,
      });
    }
  };

  // Level-up announcement.
  const lastLevel = useRef(level);
  useEffect(() => {
    if (level > lastLevel.current)
      toast(`LEVEL UP! You're now LV ${level}`, { icon: <Trophy size={16} /> });
    lastLevel.current = level;
  }, [level]);

  // Zone discovery: a section counts once it crosses the middle of the viewport.
  useEffect(() => {
    if (!playing) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const id = e.target.id;
          if (!e.isIntersecting || seen.current.has(id)) continue;
          seen.current.add(id);
          setZones(seen.current.size);
          award(10, `Zone discovered: ${ZONES[id]}`);
          if (seen.current.size === TOTAL_ZONES)
            award(50, "Achievement: Explorer, every zone visited");
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const id of Object.keys(ZONES)) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [playing, round, award]);

  const game: Game = {
    mode,
    xp,
    level,
    squashed,
    zones,
    startedAt,
    wonAt,
    round,
    start,
    browse: () => saveMode("browse"),
    award,
    squash,
  };

  return (
    <GameCtx.Provider value={game}>
      {children}

      <AnimatePresence>{playing && <Hud key="hud" />}</AnimatePresence>

      {mode === "browse" && (
        <button
          onClick={start}
          className="os-key os-key-primary fixed bottom-3 left-3 z-40 px-4 py-2 text-sm font-semibold sm:bottom-5 sm:left-5"
        >
          <Gamepad2 size={16} /> Play QA Quest
        </button>
      )}

      <AnimatePresence>
        {mode === "title" && <TitleScreen key="title" />}
      </AnimatePresence>
      <AnimatePresence>
        {showWin && (
          <WinScreen key="win" cvUrl={cvUrl} onClose={() => setShowWin(false)} />
        )}
      </AnimatePresence>

      <Toaster
        position="top-center"
        offset={{ top: 88 }}
        mobileOffset={{ top: 88 }}
        visibleToasts={3}
        duration={2600}
        toastOptions={{
          unstyled: true,
          classNames: {
            toast:
              "os-win flex w-full items-center gap-2 !bg-white px-4 py-3 font-mono text-xs font-medium text-ink",
          },
        }}
      />
    </GameCtx.Provider>
  );
}

// ── Bugs ─────────────────────────────────────────────────────────────────────
function Bug({
  id,
  pos,
  sprite,
  fly = false,
  flip = false,
}: {
  id: string;
  pos: string;
  sprite: string;
  fly?: boolean;
  flip?: boolean; // sprites face right; mirror to face left
}) {
  const { squash } = useGame();
  const [dead, setDead] = useState(false);
  // Random crawl loop per bug so they don't move in lockstep.
  const [path] = useState(() => {
    const r = (span: number) => Math.round((Math.random() - 0.5) * span);
    // each flyer gets its own range: some hover close, some cross far
    const reach = 0.4 + Math.random() * 1.6;
    const sx = fly ? Math.round(800 * reach) : 120;
    const sy = fly ? Math.round(420 * reach) : 120;
    // flyers get 4-7 waypoints so each route has its own shape
    const n = fly ? 4 + Math.floor(Math.random() * 4) : 3;
    const pts = (span: number) => [0, ...Array.from({ length: n }, () => r(span)), 0];
    return {
      x: pts(sx),
      y: pts(sy),
      rotate: [-8, 8, -5, 10, -8], // side-view sprites: only a slight tilt
      // flyers drift slowly enough to stay hittable
      // scaled by reach and waypoints so far flyers aren't faster
      duration: fly ? (6 + Math.random() * 6) * reach * (n / 3) : 6 + Math.random() * 5,
    };
  });

  return (
    <motion.button
      type="button"
      aria-label="Squash this bug"
      title="Squash me!"
      onClick={(e) => {
        if (dead) return;
        setDead(true); // stays mounted during the exit, so the x-eyes frame shows
        const r = e.currentTarget.getBoundingClientRect();
        squash(id, r.left + r.width / 2, r.top + r.height / 2);
      }}
      className={`absolute z-30 grid ${fly ? "h-24 w-24" : "h-20 w-20"} cursor-crosshair place-items-center rounded-full focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-os-blue ${pos}`}
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1, x: path.x, y: path.y, rotate: path.rotate }}
      whileHover={{ scale: 1.2 }}
      exit={{
        opacity: 0,
        scaleX: 1.4,
        scaleY: 0.3,
        transition: { duration: 0.3, delay: 1.7 }, // dead sprite lingers ~2s
      }}
      transition={{
        default: {
          duration: path.duration,
          repeat: Infinity,
          repeatType: "mirror",
          ease: "easeInOut",
        },
        // y on a different period than x: the flight curve keeps changing, like a real insect
        ...(fly && {
          y: {
            duration: path.duration * 0.62,
            repeat: Infinity,
            repeatType: "mirror",
            ease: "easeInOut",
          },
        }),
        opacity: { duration: 0.3 },
        scale: { type: "spring", stiffness: 400, damping: 15 },
      }}
    >
      <motion.img
        src={dead ? (fly ? flyDead : bugDead) : sprite}
        alt=""
        draggable={false}
        className="h-full w-full object-contain"
        style={{ scaleX: flip ? -1 : 1 }}
        // wing-beat bob for flyers
        animate={fly && !dead ? { y: [0, -5, 0] } : { y: 0 }}
        transition={{ duration: 0.35, repeat: fly && !dead ? Infinity : 0 }}
      />
    </motion.button>
  );
}

/** Renders the bugs hiding in one zone. The parent <section> must be `relative`. */
export function Bugs({ zone }: { zone: string }) {
  const { mode, squashed, round } = useGame();
  return (
    <AnimatePresence>
      {mode === "play" &&
        BUG_SPOTS[zone].map((pos, i) => {
          const id = `${zone}-${i}`;
          return squashed.includes(id) ? null : (
            <Bug
              key={`${round}-${id}`}
              id={id}
              pos={pos}
              // odd slots face left: 5 of 12 crawlers (+4 of 7 flyers below) = 9 left, 10 right
              flip={(Object.keys(BUG_SPOTS).indexOf(zone) * 2 + i) % 2 === 1}
              // zones hold at most 2 bugs, so zoneIndex*2+i walks the sprites in order
              sprite={
                BUG_SPRITES[
                  (Object.keys(BUG_SPOTS).indexOf(zone) * 2 + i) %
                    BUG_SPRITES.length
                ]
              }
            />
          );
        })}
      {mode === "play" &&
        !squashed.includes(`${zone}-fly`) && (
          <Bug
            key={`${round}-${zone}-fly`}
            id={`${zone}-fly`}
            pos={FLY_SPOTS[zone]}
            sprite={
              FLY_SPRITES[Object.keys(FLY_SPOTS).indexOf(zone) % FLY_SPRITES.length]
            }
            fly
            flip={Object.keys(FLY_SPOTS).indexOf(zone) % 2 === 0}
          />
        )}
    </AnimatePresence>
  );
}

// ── HUD & screens ────────────────────────────────────────────────────────────
function Stat({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <div
      title={label}
      className="flex flex-col items-center gap-0.5 rounded-md border-2 border-ink bg-bar px-1 py-1.5"
    >
      {icon}
      <span className="font-bold">{value}</span>
    </div>
  );
}

function Hud() {
  const g = useGame();
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (g.wonAt) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [g.wonAt]);
  const secs = Math.max(0, Math.floor(((g.wonAt ?? now) - g.startedAt) / 1000));

  return (
    <motion.aside
      aria-label="QA Quest progress"
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 80, opacity: 0 }}
      className="os-win fixed bottom-3 left-3 z-40 w-52 sm:bottom-5 sm:left-5 sm:w-56"
    >
      <div className="os-bar !h-8 justify-between">
        <span className="font-mono text-[11px] font-bold uppercase tracking-wider">
          {g.wonAt ? "Released ✓" : "QA Quest"} · LV {g.level}
        </span>
        <button
          onClick={g.browse}
          aria-label="Quit game"
          title="Quit game"
          className="rounded p-0.5 hover:bg-ink/10"
        >
          <X size={14} />
        </button>
      </div>
      <div className="flex flex-col gap-2 p-3 font-mono text-[11px]">
        <div className="flex justify-between">
          <span>XP</span>
          <span>
            {g.xp % XP_PER_LEVEL}/{XP_PER_LEVEL}
          </span>
        </div>
        <div className="h-3 overflow-hidden rounded border-2 border-ink bg-white">
          <motion.div
            className="h-full bg-os-green"
            animate={{ width: `${g.xp % XP_PER_LEVEL}%` }}
          />
        </div>
        <div className="grid grid-cols-3 gap-1.5 text-center">
          <Stat
            icon={<BugIcon size={13} />}
            value={`${g.squashed.length}/${TOTAL_BUGS}`}
            label="Bugs squashed"
          />
          <Stat
            icon={<MapIcon size={13} />}
            value={`${g.zones}/${TOTAL_ZONES}`}
            label="Zones discovered"
          />
          <Stat icon={<Timer size={13} />} value={fmtTime(secs)} label="Time" />
        </div>
      </div>
    </motion.aside>
  );
}

/** Closes a dialog on Escape. */
function useEscape(onEscape: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onEscape();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onEscape]);
}

const RULES = [
  { icon: <BugIcon size={14} />, text: "Click or tap a bug to squash it (+25 XP)" },
  { icon: <MapIcon size={14} />, text: "Scroll to discover every zone (+10 XP)" },
  { icon: <Trophy size={14} />, text: `Squash all ${TOTAL_BUGS} bugs to approve the release` },
];

function TitleScreen() {
  const { start, browse } = useGame();
  useEscape(browse);
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qa-quest-title"
      exit={{ opacity: 0, scale: 1.05, transition: { duration: 0.3 } }}
      className="os-desk fixed inset-0 z-[60] grid place-items-center overflow-y-auto p-5"
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="os-win w-full max-w-3xl"
      >
        <div className="os-bar">
          <span aria-hidden className="flex shrink-0 gap-1.5">
            {["var(--os-red)", "var(--os-yellow)", "var(--os-green)"].map((c) => (
              <span
                key={c}
                className="h-3 w-3 rounded-full border-2 border-ink"
                style={{ background: c }}
              />
            ))}
          </span>
          <span className="flex-1 truncate pr-12 text-center font-mono text-xs font-medium uppercase tracking-wider text-ink/80">
            qa_quest.exe
          </span>
        </div>
        <div className="p-6 sm:p-10">
          <div className="flex flex-col-reverse items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1
                id="qa-quest-title"
                className="font-display text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl"
              >
                QA{" "}
                <span className="inline-block rounded-md bg-navy px-2 text-white">
                  Quest
                </span>
              </h1>
              <div className="mt-6">
                <span className="inline-flex items-center gap-2 rounded-md border-2 border-ink bg-bar px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wider">
                  <span className="inline-block h-2 w-2 animate-pulse rounded-full border border-ink bg-os-red" />
                  Rahmat Sasongko presents · Bug hunt
                </span>
              </div>
            </div>
            <img
              src={panicPose}
              alt=""
              className="mascot-float h-28 w-auto shrink-0 self-center sm:h-36"
            />
          </div>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink/75">
            Production is crawling with bugs! {TOTAL_BUGS} of them are hiding
            across this portfolio. Explore every zone, squash them all, and
            approve the release.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              autoFocus
              onClick={start}
              className="os-key os-key-primary px-6 py-3 font-display text-base font-extrabold"
            >
              <Play size={16} fill="currentColor" /> Press Start
            </button>
            <button
              onClick={browse}
              className="os-key px-6 py-3 font-display text-base font-extrabold"
            >
              Just browse
            </button>
          </div>

          <ul className="mt-8 grid gap-3 sm:grid-cols-3">
            {RULES.map((r) => (
              <li
                key={r.text}
                className="flex flex-col items-center gap-1.5 rounded-lg border-2 border-ink bg-bar px-3 py-3 text-center text-xs text-ink/75"
              >
                {r.icon}
                {r.text}
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </motion.div>
  );
}

function WinScreen({ cvUrl, onClose }: { cvUrl: string; onClose: () => void }) {
  const g = useGame();
  useEscape(onClose);
  const secs = Math.floor(((g.wonAt ?? Date.now()) - g.startedAt) / 1000);
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qa-quest-win"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-ink/40 p-5"
    >
      <motion.div
        initial={{ scale: 0.6, rotate: -4 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
        className="os-win w-full max-w-md"
      >
        <div className="os-bar justify-between">
          <span className="font-mono text-xs font-medium uppercase tracking-wider text-ink/80">
            release_notes.txt
          </span>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded p-0.5 hover:bg-ink/10"
          >
            <X size={16} />
          </button>
        </div>
        <div className="flex flex-col items-center gap-4 p-7 text-center sm:p-9">
          <img src={bugsGonePose} alt="" className="mascot-float h-36 w-auto" />
          <h2
            id="qa-quest-win"
            className="font-display text-3xl font-extrabold tracking-tight"
          >
            Release approved!
          </h2>
          <p className="max-w-xs text-sm leading-relaxed text-ink/75">
            0 bugs in production. That&apos;s the kind of QA you want on your
            team.
          </p>
          <div className="grid w-full grid-cols-3 gap-2 font-mono text-xs">
            <Stat icon={<Timer size={14} />} value={fmtTime(secs)} label="Time" />
            <Stat icon={<Trophy size={14} />} value={`LV ${g.level}`} label="Level" />
            <Stat icon={<Gamepad2 size={14} />} value={`${g.xp} XP`} label="Total XP" />
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <a
              href={cvUrl}
              target="_blank"
              rel="noreferrer"
              className="os-key os-key-primary px-5 py-2 text-sm font-semibold"
            >
              <Download size={14} /> Download CV
            </a>
            <button
              onClick={() => {
                onClose();
                document
                  .querySelector("#contact")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="os-key px-5 py-2 text-sm font-semibold"
            >
              Hire me
            </button>
            <button
              onClick={g.start}
              className="os-key px-5 py-2 text-sm font-semibold"
            >
              <RotateCcw size={14} /> Play again
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
