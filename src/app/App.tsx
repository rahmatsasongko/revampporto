import { useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  Menu,
  X,
  ArrowRight,
  ExternalLink,
  Download,
  ChevronRight,
} from "lucide-react";
import { ImageWithFallback } from "@/app/components/figma/ImageWithFallback";
import { Mascot } from "@/app/components/Mascot";
import { Bugs, GameProvider, useGame } from "@/app/components/Game";
import { HammerCursor } from "@/app/components/HammerCursor";
import holdBugPose from "@/imports/qa-mascot/hold-bug.webp";
import bugSignPose from "@/imports/qa-mascot/bug-sign.webp";
import ideaPose from "@/imports/qa-mascot/idea.webp";
import shieldPose from "@/imports/qa-mascot/shield.webp";
import bugFoundPose from "@/imports/qa-mascot/bug-found.webp";
import bugFixedPose from "@/imports/qa-mascot/bug-fixed.webp";
import inspectPose from "@/imports/qa-mascot/inspect.webp";
import chasePose from "@/imports/qa-mascot/chase.webp";
import confusedPose from "@/imports/qa-mascot/confused.webp";
import magnifyPose from "@/imports/qa-mascot/magnify.webp";
import relaxPose from "@/imports/qa-mascot/relax.webp";
import hugBugPose from "@/imports/qa-mascot/hug-bug.webp";
import profilePhoto from "@/imports/00001.png";
import katalonIcon from "@/imports/skill-icons/katalon.svg";
import adobePhotoshopIcon from "@/imports/skill-icons/adobe-photoshop.svg";
import browserStackIcon from "@/imports/skill-icons/browserstack.svg";
import microsoftOfficeIcon from "@/imports/skill-icons/microsoft-office.svg";
import lambdaTestIcon from "@/imports/skill-icons/lambdatest.png";
import linkedinIcon from "@/imports/social-icons/linkedin.svg";
import transjakartaLogo from "@/imports/company-logos/transjakarta.webp";
import metranetLogo from "@/imports/company-logos/metranet.png";
import rskLogo from "@/imports/company-logos/rumah-siap-kerja.svg";
import bankMandiriLogo from "@/imports/company-logos/bank-mandiri.svg";
import pertaminaLogo from "@/imports/company-logos/pertamina.svg";
import wahanaLogo from "@/imports/company-logos/wahana.png";

// ── Assets ───────────────────────────────────────────────────────────────────
const PROFILE_PHOTO = profilePhoto;
const CV_URL =
  "https://drive.google.com/file/d/1tnoMzaVEXpxU4r04CGFFPBKOTdzLscPi/view?usp=sharing";
const EMAIL = "rahmat.sasongko24@gmail.com";

const SKILL_ICONS: Record<string, string> = {
  "Katalon Studio": katalonIcon,
  TestRail: "https://cdn.simpleicons.org/testrail/ffffff",
  Postman: "https://cdn.simpleicons.org/postman/ffffff",
  Jira: "https://cdn.simpleicons.org/jira/ffffff",
  Figma: "https://cdn.simpleicons.org/figma/ffffff",
  Cypress: "https://cdn.simpleicons.org/cypress/ffffff",
  WebdriverIO: "https://cdn.simpleicons.org/webdriverio/ffffff",
  Appium: "https://cdn.simpleicons.org/appium/ffffff",
  JMeter: "https://cdn.simpleicons.org/apachejmeter/ffffff",
  BrowserStack: browserStackIcon,
  ClickUp: "https://cdn.simpleicons.org/clickup/ffffff",
  "Microsoft Office": microsoftOfficeIcon,
  "Adobe Photoshop": adobePhotoshopIcon,
  LambdaTest: lambdaTestIcon,
};

// These five ship real brand colors with overlapping same-alpha layers
// (e.g. text drawn over a solid badge), so brightness(0) — which flattens
// every opaque pixel to black — would erase their detail. Grayscale keeps
// relative luminance, so the shapes stay legible while still reading as
// monochrome.
const FULL_COLOR_SKILL_ICONS = new Set([
  "Katalon Studio",
  "BrowserStack",
  "Microsoft Office",
  "Adobe Photoshop",
  "LambdaTest",
]);

// Bundled locally: the old logo.clearbit.com service no longer resolves.
const COMPANY_LOGOS: Record<string, string> = {
  "PT Transportasi Jakarta": transjakartaLogo,
  "PT Metranet": metranetLogo,
  "PT Metranet / BPJPH": metranetLogo,
  "Rumah Siap Kerja": rskLogo,
  "PT Bank Mandiri": bankMandiriLogo,
  "PT Pertamina (Persero)": pertaminaLogo,
  Wahana: wahanaLogo,
  "PT Wahana Prestasi Logistik": wahanaLogo,
};

// ── Data ─────────────────────────────────────────────────────────────────────
const CATEGORIES = [
  "All",
  "Web Platform",
  "Mobile App",
  "Enterprise",
  "Government",
] as const;
type Category = (typeof CATEGORIES)[number];

const projects: {
  company: string;
  category: Exclude<Category, "All">;
  title: string;
  desc: string;
}[] = [
  {
    company: "Rumah Siap Kerja",
    category: "Web Platform",
    title: "rumahsiapkerja.com",
    desc: "Career info & education platform for Indonesian youth",
  },
  {
    company: "Rumah Siap Kerja",
    category: "Mobile App",
    title: "RSK Apps",
    desc: "Mobile version with online training and push notifications",
  },
  {
    company: "PT Pertamina (Persero)",
    category: "Enterprise",
    title: "Shared Service Center",
    desc: "Internal portal for HR, Finance & IT service management",
  },
  {
    company: "PT Wahana Prestasi Logistik",
    category: "Web Platform",
    title: "wahana.com",
    desc: "E-commerce & shipment tracking with tariff and order management",
  },
  {
    company: "PT Bank Mandiri",
    category: "Enterprise",
    title: "Wealth Management Core",
    desc: "Priority banking, portfolio analytics & investment monitoring",
  },
  {
    company: "PT Metranet / BPJPH",
    category: "Government",
    title: "Sihalal",
    desc: "National halal certification system for businesses and auditors",
  },
  {
    company: "PT Transportasi Jakarta",
    category: "Mobile App",
    title: "Transjakarta Apps",
    desc: "Real-time bus tracking, route search & digital payment",
  },
  {
    company: "PT Transportasi Jakarta",
    category: "Mobile App",
    title: "Tindak Apps",
    desc: "Field officer reporting with task assignment and status tracking",
  },
  {
    company: "PT Transportasi Jakarta",
    category: "Enterprise",
    title: "Dashboard Report",
    desc: "Real-time operational and business statistics dashboard",
  },
];

const experiences = [
  {
    period: "Apr 2025 – Present",
    role: "Senior Quality Assurance",
    company: "PT Transportasi Jakarta",
    url: "transjakarta.co.id",
    current: true,
  },
  {
    period: "Sep 2024 – Apr 2025",
    role: "Product Manager & QA Lead",
    company: "PT Metranet",
    url: "metranet.co.id",
    current: false,
  },
  {
    period: "Jun 2021 – Sep 2024",
    role: "IT Quality Assurance Lead",
    company: "Rumah Siap Kerja",
    url: "rumahsiapkerja.com",
    current: false,
  },
  {
    period: "Nov 2019 – Jun 2021",
    role: "IT Quality Assurance",
    company: "PT Bank Mandiri",
    url: "bankmandiri.co.id",
    current: false,
  },
  {
    period: "Aug 2018 – Nov 2019",
    role: "Jr. Business Process & Design IT",
    company: "PT Pertamina (Persero)",
    url: "pertamina.com",
    current: false,
  },
  {
    period: "Feb 2018 – Aug 2018",
    role: "Full Stack Developer",
    company: "Wahana",
    url: "wahana.com",
    current: false,
  },
];

const skills = [
  "Katalon Studio",
  "TestRail",
  "Postman",
  "Jira",
  "Figma",
  "Cypress",
  "WebdriverIO",
  "Appium",
  "JMeter",
  "LambdaTest",
  "BrowserStack",
  "ClickUp",
  "Microsoft Office",
  "Adobe Photoshop",
];

const articles = [
  {
    title: "Apa itu Quality Assurance?",
    platform: "Medium",
    href: "https://medium.com/@rahmat.sasongko24",
  },
  {
    title: "Sanity, Smoke, Regression Testing",
    platform: "Medium",
    href: "https://medium.com/@rahmat.sasongko24",
  },
  {
    title: "Tips Menjadi Quality Assurance",
    platform: "Medium",
    href: "https://medium.com/@rahmat.sasongko24",
  },
  {
    title: "Mengapa Perlu Quality Assurance?",
    platform: "Medium",
    href: "https://medium.com/@rahmat.sasongko24",
  },
  {
    title: "Quality Assurance & Quality Control",
    platform: "Medium",
    href: "https://medium.com/@rahmat.sasongko24",
  },
  {
    title: "Role and Responsibilities QA Analyst",
    platform: "LinkedIn",
    href: "https://linkedin.com/in/rahmat-sasongko/",
  },
  {
    title: "Kenalan Automation Testing Yuk!!!",
    platform: "LinkedIn",
    href: "https://linkedin.com/in/rahmat-sasongko/",
  },
  {
    title: "Developer Vs Quality Assurance",
    platform: "LinkedIn",
    href: "https://linkedin.com/in/rahmat-sasongko/",
  },
  {
    title: "6 Tips Produktif Untuk Anak IT",
    platform: "LinkedIn",
    href: "https://linkedin.com/in/rahmat-sasongko/",
  },
];

const socials = [
  {
    label: "GitHub",
    href: "https://github.com/rahmatsasongko",
    icon: "https://cdn.simpleicons.org/github/ffffff",
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com/in/rahmat-sasongko/",
    icon: linkedinIcon,
  },
  {
    label: "Instagram",
    href: "https://instagram.com/khokorahko/",
    icon: "https://cdn.simpleicons.org/instagram/ffffff",
  },
  {
    label: "YouTube",
    href: "https://youtube.com/@SharingYukOfficial",
    icon: "https://cdn.simpleicons.org/youtube/ffffff",
  },
];

// Decorative "bug" popups on the hero desktop; click the red dot to force-quit.
const ERROR_POPUPS = [
  { app: "bug.app", pos: "left-[3%] top-[22%]", rotate: -4 },
  { app: "flaky_test.app", pos: "right-[3%] top-[28%]", rotate: 3 },
  { app: "regression.app", pos: "left-[6%] bottom-[16%]", rotate: 3 },
];

const STARS = [
  { pos: "left-[24%] top-[15%]", color: "#7c5cd6", size: 22 },
  { pos: "right-[22%] top-[12%]", color: "#3fbf6a", size: 18 },
  { pos: "right-[27%] bottom-[9%]", color: "#2f6fd6", size: 20 },
  { pos: "left-[20%] bottom-[8%]", color: "#e5484d", size: 16 },
];

// ── Small components ─────────────────────────────────────────────────────────

function Lights() {
  return (
    <span aria-hidden className="flex shrink-0 gap-1.5">
      {["var(--os-red)", "var(--os-yellow)", "var(--os-green)"].map((c) => (
        <span
          key={c}
          className="h-3 w-3 rounded-full border-2 border-ink"
          style={{ background: c }}
        />
      ))}
    </span>
  );
}

/** Outlined desktop window that pops open when scrolled into view. */
function Window({
  title,
  children,
  className = "",
  bodyClassName = "p-6",
  delay = 0,
  lift = false,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  delay?: number;
  lift?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 24 }}
      whileInView={{
        opacity: 1,
        scale: 1,
        y: 0,
        transition: { type: "spring", stiffness: 260, damping: 22, delay },
      }}
      whileHover={lift ? { y: -4 } : undefined}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      viewport={{ once: true, margin: "-40px" }}
      className={`os-win ${className}`}
    >
      <div className="os-bar">
        <Lights />
        <span className="flex-1 truncate pr-12 text-center font-mono text-xs font-medium uppercase tracking-wider text-ink/80">
          {title}
        </span>
      </div>
      <div className={bodyClassName}>{children}</div>
    </motion.div>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-md border-2 border-ink bg-bar px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wider">
      {children}
    </span>
  );
}

function KeyBtn({
  href,
  onClick,
  primary = false,
  className = "",
  children,
}: {
  href?: string;
  onClick?: () => void;
  primary?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const cls = `os-key ${primary ? "os-key-primary" : ""} px-5 py-2 text-sm font-semibold select-none ${className}`;
  if (href) {
    const external = href.startsWith("http");
    return (
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noreferrer" : undefined}
        className={cls}
      >
        {children}
      </a>
    );
  }
  return (
    <button onClick={onClick} className={cls}>
      {children}
    </button>
  );
}

/** Image that falls back to the name's initial when it fails to load. */
function Logo({
  src,
  name,
  className,
  fallbackClass,
}: {
  src?: string;
  name: string;
  className: string;
  fallbackClass: string;
}) {
  const [failed, setFailed] = useState(!src);
  return failed ? (
    <span className={fallbackClass}>{name.charAt(0)}</span>
  ) : (
    <img
      src={src}
      alt={name}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

function SocialKeys({ className = "" }: { className?: string }) {
  return (
    <div className={`flex gap-2.5 ${className}`}>
      {socials.map((s) => (
        <a
          key={s.label}
          href={s.href}
          target="_blank"
          rel="noreferrer"
          title={s.label}
          className="os-key h-9 w-9"
        >
          <img src={s.icon} alt={s.label} className="h-4 w-4 brightness-0" />
        </a>
      ))}
    </div>
  );
}

function SectionHead({
  tag,
  title,
  sub,
  mascot,
}: {
  tag: string;
  title: string;
  sub?: string;
  mascot?: { pose: string; hoverPose: string; side: "left" | "right" };
}) {
  return (
    <div className="relative mb-12 flex flex-col items-center gap-4 text-center">
      {/* Above the heading on small screens; beside it in the gutter on xl */}
      {mascot && (
        <Mascot
          pose={mascot.pose}
          hoverPose={mascot.hoverPose}
          from={mascot.side}
          className={`h-28 xl:absolute xl:top-1/2 xl:h-44 xl:-translate-y-1/2 ${
            mascot.side === "left" ? "xl:left-0" : "xl:right-0"
          }`}
        />
      )}
      <Tag>{tag}</Tag>
      <h2 className="font-display text-3xl font-extrabold tracking-tight lg:text-5xl">
        {title}
      </h2>
      {sub && <p className="max-w-md text-sm text-ink/75">{sub}</p>}
    </div>
  );
}

function ErrorIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-8 w-8 shrink-0">
      <path
        d="M7.9 2h8.2L22 7.9v8.2L16.1 22H7.9L2 16.1V7.9z"
        fill="var(--os-red)"
        stroke="var(--ink)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M12 7v6.5M12 17v.01"
        stroke="#fff"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Star({ color, size }: { color: string; size: number }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" width={size} height={size}>
      <path
        d="M12 2l2.9 6.9 7.1.6-5.4 4.7 1.7 7.3L12 17.8 5.7 21.5l1.7-7.3L2 9.5l7.1-.6z"
        fill={color}
        stroke="var(--ink)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ErrorPopups() {
  const [open, setOpen] = useState(ERROR_POPUPS.map((p) => p.app));
  const { award } = useGame();
  return (
    <AnimatePresence>
      {ERROR_POPUPS.filter((p) => open.includes(p.app)).map((p, i) => (
        <motion.div
          key={p.app}
          initial={{ opacity: 0, scale: 0.4, rotate: 0 }}
          animate={{
            opacity: 1,
            scale: 1,
            rotate: p.rotate,
            transition: {
              type: "spring",
              stiffness: 300,
              damping: 18,
              delay: 0.6 + i * 0.25,
            },
          }}
          exit={{ opacity: 0, scale: 0.4, transition: { duration: 0.18 } }}
          className={`os-win absolute z-20 hidden w-52 xl:block ${p.pos}`}
        >
          <div className="os-bar !h-7 !gap-1.5">
            <button
              onClick={() => {
                setOpen((o) => o.filter((a) => a !== p.app));
                award(15, `Force-quit ${p.app}`);
              }}
              aria-label={`Force quit ${p.app}`}
              title="Force Quit"
              className="h-3 w-3 rounded-full border-2 border-ink bg-os-red transition-transform hover:scale-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-os-blue"
            />
            <span
              aria-hidden
              className="h-3 w-3 rounded-full border-2 border-ink bg-os-yellow"
            />
            <span
              aria-hidden
              className="h-3 w-3 rounded-full border-2 border-ink bg-os-green"
            />
          </div>
          <div className="flex items-center gap-3 p-3">
            <ErrorIcon />
            <div className="leading-tight">
              <p className="font-display text-lg font-extrabold">ERROR!</p>
              <p className="font-mono text-[11px] text-ink/75">{p.app}</p>
            </div>
          </div>
        </motion.div>
      ))}
    </AnimatePresence>
  );
}

// ── Main ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<Category>("All");

  const scrollTo = (href: string) => {
    setMenuOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };

  const filtered =
    activeCategory === "All"
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  return (
    <MotionConfig reducedMotion="user">
      <GameProvider cvUrl={CV_URL}>
      <HammerCursor />
      <div className="os-desk min-h-screen overflow-x-clip font-sans text-ink antialiased">
        {/* ── NAV (menu bar) ─────────────────────────────────────────────── */}
        <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5">
          <div className="os-win mx-auto max-w-7xl">
            <div className="flex items-center justify-between gap-4 px-4 py-2.5">
              <button
                onClick={() => scrollTo("#hero")}
                className="flex items-center gap-3 font-display text-lg font-extrabold tracking-tight"
              >
                <Lights />
                Rahmat
              </button>

              {/* Desktop nav */}
              <nav className="hidden items-center gap-1 md:flex">
                {(["About", "Work", "Experience", "Articles"] as const).map(
                  (label) => (
                    <button
                      key={label}
                      onClick={() => scrollTo(`#${label.toLowerCase()}`)}
                      className="rounded-md px-3 py-1 font-mono text-sm text-ink/80 transition-colors hover:bg-navy hover:text-white"
                    >
                      {label}
                    </button>
                  ),
                )}
              </nav>

              {/* CTA row */}
              <div className="hidden items-center gap-3 md:flex">
                <KeyBtn onClick={() => scrollTo("#contact")}>Contact</KeyBtn>
                <KeyBtn primary href={CV_URL}>
                  <Download size={14} /> Download CV
                </KeyBtn>
              </div>

              {/* Mobile hamburger */}
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="os-key h-9 w-9 md:hidden"
                aria-label="Toggle menu"
                aria-expanded={menuOpen}
              >
                {menuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>

            {/* Mobile menu */}
            {menuOpen && (
              <div className="border-t-[3px] border-ink px-4 py-5 md:hidden">
                <div className="mb-5 flex flex-col gap-1">
                  {(
                    [
                      "about",
                      "work",
                      "experience",
                      "articles",
                      "contact",
                    ] as const
                  ).map((href) => (
                    <button
                      key={href}
                      onClick={() => scrollTo(`#${href}`)}
                      className="rounded-md px-3 py-2 text-left font-mono text-base text-ink/80 transition-colors hover:bg-navy hover:text-white"
                    >
                      {href.charAt(0).toUpperCase() + href.slice(1)}
                    </button>
                  ))}
                </div>
                <KeyBtn primary href={CV_URL}>
                  <Download size={14} /> Download CV
                </KeyBtn>
              </div>
            )}
          </div>
        </header>

        {/* ── HERO (desktop with popups) ─────────────────────────────────── */}
        <section
          id="hero"
          className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-5 pt-32 pb-24"
        >
          {/* Soft light burst behind the main window */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.6) 0%, transparent 45%)",
            }}
          />

          {STARS.map((s) => (
            <span
              key={s.pos}
              className={`pointer-events-none absolute hidden md:block motion-safe:animate-[spin_14s_linear_infinite] ${s.pos}`}
            >
              <Star color={s.color} size={s.size} />
            </span>
          ))}

          <ErrorPopups />
          <Bugs zone="hero" />

          {/* Mascot: above the window on small screens, centered in the right gutter on xl */}
          <Mascot
            pose={holdBugPose}
            hoverPose={bugSignPose}
            eager
            className="mb-3 h-40 sm:h-48 xl:absolute xl:right-[calc(25%-292px)] xl:bottom-[9%] xl:mb-0 xl:h-[260px]"
          />

          <div className="relative w-full max-w-3xl">
            {/* Keycaps floating over the window */}
            <div
              aria-hidden
              className="absolute -top-9 right-6 z-10 hidden gap-2 sm:flex"
            >
              {["⌥", "⌘", "ESC"].map((k, i) => (
                <motion.span
                  key={k}
                  initial={{ opacity: 0, y: -16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 16,
                    delay: 0.3 + i * 0.1,
                  }}
                  className="os-key h-11 min-w-11 px-2 font-mono text-sm font-bold"
                >
                  {k}
                </motion.span>
              ))}
            </div>

            <Window title="rahmat_sasongko.exe" bodyClassName="p-6 sm:p-10">
              <h1 className="font-display text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
                Rahmat{" "}
                <span className="inline-block rounded-md bg-navy px-2 text-white">
                  Sasongko
                </span>
              </h1>

              <div className="mt-6">
                <Tag>
                  <span className="inline-block h-2 w-2 animate-pulse rounded-full border border-ink bg-os-green" />
                  Available · Quality Assurance Lead · Indonesia
                </Tag>
              </div>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-ink/75">
                QA Lead with 7+ years across banking, government, logistics, and
                public transport. Turning bugs into lessons and standards into
                culture.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <KeyBtn primary href={CV_URL}>
                  <Download size={14} /> Download CV
                </KeyBtn>
                <KeyBtn onClick={() => scrollTo("#work")}>
                  View Work <ArrowRight size={14} />
                </KeyBtn>
              </div>

              {/* Stats row */}
              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { value: "7+", label: "Years of Experience" },
                  { value: "9", label: "Projects Shipped" },
                  { value: "5", label: "Companies" },
                  { value: "15+", label: "Tools Mastered" },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="flex flex-col items-center rounded-lg border-2 border-ink bg-bar px-3 py-3 text-center"
                  >
                    <span className="font-display text-2xl font-extrabold">
                      {s.value}
                    </span>
                    <span className="mt-0.5 text-xs text-ink/70">{s.label}</span>
                  </div>
                ))}
              </div>
            </Window>
          </div>

          <span className="absolute bottom-6 left-1/2 -translate-x-1/2 font-mono text-[10px] uppercase tracking-widest text-ink/60">
            Scroll ↓
          </span>
        </section>

        {/* ── ABOUT ──────────────────────────────────────────────────────── */}
        <section id="about" className="relative mx-auto max-w-6xl px-5 py-24 lg:px-8">
          <Bugs zone="about" />
          <div className="grid items-start gap-10 lg:grid-cols-[5fr_7fr] lg:gap-12">
            <Window
              title="profile.png"
              bodyClassName=""
              className="mx-auto w-full max-w-sm lg:max-w-none"
            >
              <ImageWithFallback
                src={PROFILE_PHOTO}
                alt="Rahmat Sasongko — QA Lead"
                className="w-full border-b-[3px] border-ink object-cover object-top"
                style={{ aspectRatio: "4/5" }}
              />
              <div className="p-5">
                <p className="font-display text-xl font-extrabold">
                  Rahmat Sasongko
                </p>
                <p className="mt-0.5 text-sm text-ink/70">
                  Quality Assurance Lead · Indonesia
                </p>
                <SocialKeys className="mt-4" />
              </div>
            </Window>

            <Window
              title="about_me.txt"
              bodyClassName="flex flex-col gap-6 p-6 lg:p-8"
              delay={0.1}
            >
              <div>
                <Tag>About Me</Tag>
              </div>

              <p className="leading-relaxed text-ink/85">
                I have developed a strong foundation in technology and quality
                assurance. Currently serving as Senior Quality Assurance at
                Transjakarta, I contribute to ensuring product excellence and
                adherence to organizational standards.
              </p>
              <p className="leading-relaxed text-ink/85">
                My career spans roles in quality assurance and product
                management, showcasing competencies in manajemen produk, team
                building, and agile project management. I aim to deliver
                innovative solutions by collaborating effectively with
                cross-functional teams and maintaining a high standard of
                operational efficiency.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <KeyBtn primary href={CV_URL}>
                  <Download size={14} /> Download CV
                </KeyBtn>
                <KeyBtn href="https://linkedin.com/in/rahmat-sasongko/">
                  <img src={linkedinIcon} alt="" className="h-3.5 w-3.5 brightness-0" />
                  LinkedIn
                </KeyBtn>
              </div>
            </Window>
          </div>
        </section>

        {/* ── SKILLS (keycaps) ───────────────────────────────────────────── */}
        <section id="skills" className="relative px-5 py-24 lg:px-8">
          <Bugs zone="skills" />
          <div className="mx-auto max-w-6xl">
            <SectionHead
              tag="Tools & Technologies"
              title="Loadout."
              mascot={{ pose: ideaPose, hoverPose: shieldPose, side: "left" }}
            />

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
              {skills.map((skill, i) => (
                <motion.div
                  key={skill}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.03 }}
                >
                  <div className="os-key h-full w-full flex-col gap-3 p-4 text-center">
                    <div className="flex h-9 w-9 items-center justify-center">
                      <Logo
                        src={SKILL_ICONS[skill]}
                        name={skill}
                        className={`h-7 w-7 object-contain ${
                          FULL_COLOR_SKILL_ICONS.has(skill)
                            ? "grayscale"
                            : "brightness-0"
                        }`}
                        fallbackClass="font-display text-sm font-bold"
                      />
                    </div>
                    <span className="font-mono text-[11px] leading-tight text-ink/80">
                      {skill}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── PROJECTS ───────────────────────────────────────────────────── */}
        <section id="work" className="relative px-5 py-24 lg:px-8">
          <Bugs zone="work" />
          <div className="mx-auto max-w-6xl">
            <SectionHead
              tag="Selected Work"
              title="9 Projects. Zero compromises."
              sub="QA-verified across web platforms, mobile apps, enterprise systems, and government portals."
              mascot={{ pose: bugFoundPose, hoverPose: bugFixedPose, side: "right" }}
            />

            {/* Filter tabs */}
            <div className="mb-10 flex flex-wrap justify-center gap-3">
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    aria-pressed={active}
                    className={`os-key px-4 py-1.5 text-sm font-semibold ${
                      active ? "bg-navy text-white" : ""
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((project, i) => (
                <Window
                  key={project.title}
                  title={project.category}
                  delay={i * 0.05}
                  lift
                  bodyClassName="flex flex-col gap-4 p-5"
                >
                  <div className="flex h-20 items-center justify-center rounded-lg border-2 border-ink bg-white px-6">
                    <Logo
                      src={COMPANY_LOGOS[project.company]}
                      name={project.company}
                      className="max-h-11 max-w-full object-contain"
                      fallbackClass="font-display text-2xl font-extrabold"
                    />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-extrabold leading-snug">
                      {project.title}
                    </h3>
                    <p className="font-mono text-xs text-ink/65">
                      {project.company}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-ink/80">
                      {project.desc}
                    </p>
                  </div>
                </Window>
              ))}
            </div>
          </div>
        </section>

        {/* ── EXPERIENCE (selectable list) ───────────────────────────────── */}
        <section id="experience" className="relative px-5 py-24 lg:px-8">
          <Bugs zone="experience" />
          <div className="mx-auto max-w-6xl">
            <SectionHead
              tag="Work History"
              title="Built from the ground up."
              mascot={{ pose: inspectPose, hoverPose: chasePose, side: "left" }}
            />

            <Window
              title="work_history.log"
              className="mx-auto max-w-4xl"
              bodyClassName="p-4 sm:p-6"
            >
              <ul className="overflow-hidden rounded-lg border-[3px] border-ink bg-white">
                {experiences.map((exp) => (
                  <li
                    key={exp.period}
                    className={`group flex flex-col gap-3 border-b-2 border-ink/15 px-4 py-4 transition-colors last:border-b-0 sm:flex-row sm:items-center sm:gap-5 ${
                      exp.current
                        ? "bg-navy text-white"
                        : "hover:bg-navy hover:text-white"
                    }`}
                  >
                    <div className="flex h-12 w-28 shrink-0 items-center justify-center rounded-lg border-2 border-ink bg-white px-2 text-ink">
                      <Logo
                        src={COMPANY_LOGOS[exp.company]}
                        name={exp.company}
                        className="max-h-8 max-w-full object-contain"
                        fallbackClass="font-display text-sm font-bold"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-bold">
                          {exp.role}
                        </span>
                        {exp.current && (
                          <span className="rounded border-2 border-white px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase">
                            Current
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-sm opacity-75">{exp.company}</p>
                    </div>

                    <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end">
                      <span className="font-mono text-xs opacity-75">
                        {exp.period}
                      </span>
                      <a
                        href={`https://${exp.url}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 text-xs underline-offset-2 opacity-75 hover:underline hover:opacity-100"
                      >
                        {exp.url} <ExternalLink size={10} />
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            </Window>
          </div>
        </section>

        {/* ── ARTICLES ───────────────────────────────────────────────────── */}
        <section id="articles" className="relative px-5 py-24 lg:px-8">
          <Bugs zone="articles" />
          <div className="mx-auto max-w-6xl">
            <SectionHead
              tag="Writing"
              title="Sharing what I know."
              mascot={{ pose: confusedPose, hoverPose: magnifyPose, side: "right" }}
            />

            <Window
              title="articles"
              bodyClassName="grid gap-3 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-3"
            >
              {articles.map((article) => (
                <a
                  key={article.title}
                  href={article.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-start justify-between gap-4 rounded-lg border-2 border-ink bg-bar p-4 transition-colors hover:bg-navy hover:text-white"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={
                        article.platform === "Medium"
                          ? "https://cdn.simpleicons.org/medium/ffffff"
                          : linkedinIcon
                      }
                      alt={article.platform}
                      className="mt-0.5 h-4 w-4 shrink-0 brightness-0 group-hover:invert"
                    />
                    <div>
                      <p className="text-sm font-semibold leading-snug">
                        {article.title}
                      </p>
                      <p className="mt-1.5 font-mono text-[10px] opacity-70">
                        {article.platform.toUpperCase()}
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    size={14}
                    className="mt-0.5 shrink-0 transition-transform group-hover:translate-x-0.5"
                  />
                </a>
              ))}
            </Window>
          </div>
        </section>

        {/* ── CONTACT (dialog) ───────────────────────────────────────────── */}
        <section id="contact" className="relative px-5 py-24 lg:px-8">
          <Bugs zone="contact" />
          <div className="relative mx-auto flex max-w-2xl flex-col items-center">
          {/* Waves toward the dialog: above it on small screens, left of it on xl */}
          <Mascot
            pose={relaxPose}
            hoverPose={hugBugPose}
            from="left"
            className="mb-4 h-32 xl:absolute xl:right-full xl:bottom-24 xl:mb-0 xl:mr-6 xl:h-56"
          />
          <Window
            title="new_message"
            className="w-full"
            bodyClassName="flex flex-col items-center gap-5 p-8 text-center sm:p-10"
          >
            <Tag>Let&apos;s Talk</Tag>
            <h2 className="font-display text-3xl font-extrabold leading-tight lg:text-4xl">
              Let&apos;s build something bulletproof.
            </h2>
            <p className="max-w-sm text-sm leading-relaxed text-ink/75">
              Looking for a QA Lead who treats quality as culture, not
              compliance? Let&apos;s connect.
            </p>

            {/* Email chip */}
            <div className="flex flex-wrap items-center justify-center gap-3 rounded-lg border-2 border-ink bg-white px-4 py-2">
              <span className="font-mono text-xs sm:text-sm">{EMAIL}</span>
              <KeyBtn primary href={`mailto:${EMAIL}`} className="!px-3 !py-1 !text-xs">
                Email me
              </KeyBtn>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {socials.map((s) => (
                <KeyBtn key={s.label} href={s.href} className="!px-4 !text-xs">
                  <img src={s.icon} alt={s.label} className="h-3.5 w-3.5 brightness-0" />
                  {s.label}
                </KeyBtn>
              ))}
            </div>
          </Window>
          </div>
        </section>

        {/* ── FOOTER (taskbar) ───────────────────────────────────────────── */}
        <footer className="border-t-[3px] border-ink bg-bar px-5 py-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-3">
              <Lights />
              <span className="font-display text-sm font-extrabold">
                Rahmat Sasongko
              </span>
              <span className="text-xs text-ink/65">· Quality Assurance Lead</span>
            </div>

            <p className="font-mono text-xs text-ink/65">© 2024 · Indonesia</p>

            <SocialKeys />
          </div>
        </footer>
      </div>
      </GameProvider>
    </MotionConfig>
  );
}
