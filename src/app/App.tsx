import { useState, useEffect, useRef } from "react";
import { Menu, X, ArrowRight, ExternalLink, Download, ChevronRight, Volume2, VolumeX } from "lucide-react";
import { ImageWithFallback } from "@/app/components/figma/ImageWithFallback";
import heroVideo from "@/imports/gemini_generated_video_56f174c4.mp4";
import profilePhoto from "@/imports/00001.png";

// ── Assets ───────────────────────────────────────────────────────────────────
const PROFILE_PHOTO = profilePhoto;

const SKILL_ICONS: Record<string, string> = {
  "Katalon Studio":   "https://cdn.simpleicons.org/katalon/ffffff",
  "TestRail":         "https://cdn.simpleicons.org/testrail/ffffff",
  "Postman":          "https://cdn.simpleicons.org/postman/ffffff",
  "Jira":             "https://cdn.simpleicons.org/jira/ffffff",
  "Figma":            "https://cdn.simpleicons.org/figma/ffffff",
  "Cypress":          "https://cdn.simpleicons.org/cypress/ffffff",
  "WebdriverIO":      "https://cdn.simpleicons.org/webdriverio/ffffff",
  "Appium":           "https://cdn.simpleicons.org/appium/ffffff",
  "JMeter":           "https://cdn.simpleicons.org/apachejmeter/ffffff",
  "LambdaTest":       "https://cdn.simpleicons.org/lambdatest/ffffff",
  "BrowserStack":     "https://cdn.simpleicons.org/browserstack/ffffff",
  "ClickUp":          "https://cdn.simpleicons.org/clickup/ffffff",
  "Microsoft Office": "https://cdn.simpleicons.org/microsoftoffice/ffffff",
  "Adobe Photoshop":  "https://cdn.simpleicons.org/adobephotoshop/ffffff",
};

const COMPANY_LOGOS: Record<string, string> = {
  "PT Transportasi Jakarta":   "https://logo.clearbit.com/transjakarta.co.id",
  "PT Metranet":               "https://logo.clearbit.com/metranet.co.id",
  "Rumah Siap Kerja":          "https://logo.clearbit.com/rumahsiapkerja.com",
  "PT Bank Mandiri":           "https://logo.clearbit.com/bankmandiri.co.id",
  "PT Pertamina (Persero)":    "https://logo.clearbit.com/pertamina.com",
  "Wahana":                    "https://logo.clearbit.com/wahana.com",
};

// ── Data ─────────────────────────────────────────────────────────────────────
const CATEGORIES = ["All", "Web Platform", "Mobile App", "Enterprise", "Government"] as const;
type Category = (typeof CATEGORIES)[number];

const CARD_GRADIENTS = [
  "linear-gradient(135deg, #7c3aed 0%, #4338ca 100%)",
  "linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)",
  "linear-gradient(135deg, #0f766e 0%, #4338ca 100%)",
  "linear-gradient(135deg, #be185d 0%, #7c3aed 100%)",
  "linear-gradient(135deg, #1e40af 0%, #0f766e 100%)",
  "linear-gradient(135deg, #6d28d9 0%, #9333ea 100%)",
  "linear-gradient(135deg, #0369a1 0%, #4338ca 100%)",
  "linear-gradient(135deg, #7c3aed 0%, #be185d 100%)",
  "linear-gradient(135deg, #064e3b 0%, #1d4ed8 100%)",
];

const projects: { company: string; category: Exclude<Category, "All">; title: string; desc: string; index: number }[] = [
  { company: "Rumah Siap Kerja",            category: "Web Platform", title: "rumahsiapkerja.com",     desc: "Career info & education platform for Indonesian youth",               index: 0 },
  { company: "Rumah Siap Kerja",            category: "Mobile App",   title: "RSK Apps",               desc: "Mobile version with online training and push notifications",           index: 1 },
  { company: "PT Pertamina (Persero)",      category: "Enterprise",   title: "Shared Service Center",  desc: "Internal portal for HR, Finance & IT service management",             index: 2 },
  { company: "PT Wahana Prestasi Logistik", category: "Web Platform", title: "wahana.com",             desc: "E-commerce & shipment tracking with tariff and order management",     index: 3 },
  { company: "PT Bank Mandiri",             category: "Enterprise",   title: "Wealth Management Core", desc: "Priority banking, portfolio analytics & investment monitoring",        index: 4 },
  { company: "PT Metranet / BPJPH",         category: "Government",   title: "Sihalal",                desc: "National halal certification system for businesses and auditors",     index: 5 },
  { company: "PT Transportasi Jakarta",     category: "Mobile App",   title: "Transjakarta Apps",      desc: "Real-time bus tracking, route search & digital payment",              index: 6 },
  { company: "PT Transportasi Jakarta",     category: "Mobile App",   title: "Tindak Apps",            desc: "Field officer reporting with task assignment and status tracking",    index: 7 },
  { company: "PT Transportasi Jakarta",     category: "Enterprise",   title: "Dashboard Report",       desc: "Real-time operational and business statistics dashboard",             index: 8 },
];

const experiences = [
  { period: "Apr 2025 – Present",  role: "Senior Quality Assurance",        company: "PT Transportasi Jakarta",  url: "transjakarta.co.id", current: true  },
  { period: "Sep 2024 – Apr 2025", role: "Product Manager & QA Lead",       company: "PT Metranet",              url: "metranet.co.id",     current: false },
  { period: "Jun 2021 – Sep 2024", role: "IT Quality Assurance Lead",        company: "Rumah Siap Kerja",         url: "rumahsiapkerja.com", current: false },
  { period: "Nov 2019 – Jun 2021", role: "IT Quality Assurance",             company: "PT Bank Mandiri",          url: "bankmandiri.co.id",  current: false },
  { period: "Aug 2018 – Nov 2019", role: "Jr. Business Process & Design IT", company: "PT Pertamina (Persero)",  url: "pertamina.com",      current: false },
  { period: "Feb 2018 – Aug 2018", role: "Full Stack Developer",             company: "Wahana",                   url: "wahana.com",         current: false },
];

const skills = [
  "Katalon Studio","TestRail","Postman","Jira","Figma",
  "Cypress","WebdriverIO","Appium","JMeter","LambdaTest",
  "BrowserStack","ClickUp","Microsoft Office","Adobe Photoshop",
];

const articles = [
  { title: "Apa itu Quality Assurance?",          platform: "Medium",   href: "https://medium.com/@rahmat.sasongko24" },
  { title: "Sanity, Smoke, Regression Testing",   platform: "Medium",   href: "https://medium.com/@rahmat.sasongko24" },
  { title: "Tips Menjadi Quality Assurance",      platform: "Medium",   href: "https://medium.com/@rahmat.sasongko24" },
  { title: "Mengapa Perlu Quality Assurance?",    platform: "Medium",   href: "https://medium.com/@rahmat.sasongko24" },
  { title: "Quality Assurance & Quality Control", platform: "Medium",   href: "https://medium.com/@rahmat.sasongko24" },
  { title: "Role and Responsibilities QA Analyst",platform: "LinkedIn", href: "https://linkedin.com/in/rahmat-sasongko/" },
  { title: "Kenalan Automation Testing Yuk!!!",   platform: "LinkedIn", href: "https://linkedin.com/in/rahmat-sasongko/" },
  { title: "Developer Vs Quality Assurance",      platform: "LinkedIn", href: "https://linkedin.com/in/rahmat-sasongko/" },
  { title: "6 Tips Produktif Untuk Anak IT",      platform: "LinkedIn", href: "https://linkedin.com/in/rahmat-sasongko/" },
];

const socials = [
  { label: "GitHub",    href: "https://github.com/rahmatsasongko",       icon: "https://cdn.simpleicons.org/github/ffffff"    },
  { label: "LinkedIn",  href: "https://linkedin.com/in/rahmat-sasongko/", icon: "https://cdn.simpleicons.org/linkedin/ffffff"  },
  { label: "Instagram", href: "https://instagram.com/khokorahko/",        icon: "https://cdn.simpleicons.org/instagram/ffffff" },
  { label: "YouTube",   href: "https://youtube.com/@SharingYukOfficial",  icon: "https://cdn.simpleicons.org/youtube/ffffff"   },
];

// ── Small components ─────────────────────────────────────────────────────────

function GradientPill({ children, small = false }: { children: React.ReactNode; small?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-mono font-medium ${small ? "text-[10px] px-2.5 py-0.5" : "text-xs px-3.5 py-1.5"}`}
      style={{
        background: "linear-gradient(135deg, rgba(124,58,237,0.18), rgba(217,70,239,0.12))",
        borderColor: "rgba(124,58,237,0.35)",
        color: "#c4b5fd",
      }}
    >
      {children}
    </span>
  );
}

function PrimaryBtn({ href, children, onClick }: { href?: string; children: React.ReactNode; onClick?: () => void }) {
  const cls = "inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-85 select-none";
  const style = { background: "linear-gradient(135deg, #7c3aed 0%, #d946ef 100%)", boxShadow: "0 0 24px rgba(124,58,237,0.4)" };
  if (href) return <a href={href} target="_blank" rel="noreferrer" className={cls} style={style}>{children}</a>;
  return <button onClick={onClick} className={cls} style={style}>{children}</button>;
}

function GhostBtn({ href, children, onClick }: { href?: string; children: React.ReactNode; onClick?: () => void }) {
  const cls = "inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white/70 border border-white/10 hover:border-white/25 hover:text-white transition-all select-none";
  if (href) return <a href={href} target="_blank" rel="noreferrer" className={cls}>{children}</a>;
  return <button onClick={onClick} className={cls}>{children}</button>;
}

// ── Main ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [menuOpen,       setMenuOpen]       = useState(false);
  const [scrolled,       setScrolled]       = useState(false);
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const [muted,          setMuted]          = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (href: string) => {
    setMenuOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };

  const filtered = activeCategory === "All"
    ? projects
    : projects.filter((p) => p.category === activeCategory);

  return (
    <div className="bg-background text-foreground min-h-screen overflow-x-hidden font-sans antialiased">

      {/* ── NAV ─────────────────────────────────────────────────────────── */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled ? "border-b border-border" : ""
        }`}
        style={{ background: scrolled ? "rgba(9,9,15,0.85)" : "transparent", backdropFilter: scrolled ? "blur(16px)" : "none" }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          {/* Logo */}
          <button
            onClick={() => scrollTo("#hero")}
            className="font-display text-lg font-bold tracking-tight"
            style={{ background: "linear-gradient(90deg,#c4b5fd,#e879f9)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
          >
            Rahmat
          </button>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-6 md:flex">
            {(["About", "Work", "Experience", "Articles"] as const).map((label) => (
              <button
                key={label}
                onClick={() => scrollTo(`#${label.toLowerCase()}`)}
                className="text-sm text-white/50 hover:text-white transition-colors"
              >
                {label}
              </button>
            ))}
          </nav>

          {/* CTA row */}
          <div className="hidden items-center gap-3 md:flex">
            <GhostBtn href="mailto:rahmat.sasongko24@gmail.com">Contact</GhostBtn>
            <PrimaryBtn href="https://drive.google.com">
              <Download size={14} /> Download CV
            </PrimaryBtn>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="text-white/60 hover:text-white md:hidden transition-colors"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div
            className="border-t border-border px-5 py-6 md:hidden"
            style={{ background: "rgba(9,9,15,0.97)", backdropFilter: "blur(20px)" }}
          >
            <div className="flex flex-col gap-5 mb-6">
              {(["about","work","experience","articles","contact"] as const).map((href) => (
                <button
                  key={href}
                  onClick={() => scrollTo(`#${href}`)}
                  className="text-left text-base font-medium capitalize text-white/60 hover:text-white transition-colors"
                >
                  {href.charAt(0).toUpperCase() + href.slice(1)}
                </button>
              ))}
            </div>
            <PrimaryBtn href="https://drive.google.com">
              <Download size={14} /> Download CV
            </PrimaryBtn>
          </div>
        )}
      </header>

      {/* ── HERO ────────────────────────────────────────────────────────── */}
      <section
        id="hero"
        className="relative flex min-h-screen flex-col items-center justify-center px-5 pt-24 pb-20 text-center overflow-hidden"
      >
        {/* ── Video background ── */}
        <video
          ref={videoRef}
          src={heroVideo}
          autoPlay
          muted={muted}
          loop
          playsInline
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: "center top" }}
        />

        {/* Dark base overlay — darkens the gray studio background */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: "rgba(9,9,15,0.72)" }}
        />

        {/* Violet bloom — keeps the SceneAI aesthetic on top of the video */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: [
              "radial-gradient(ellipse 90% 55% at 50% -5%, rgba(124,58,237,0.45) 0%, transparent 65%)",
              "radial-gradient(ellipse 50% 30% at 15% 90%, rgba(217,70,239,0.18) 0%, transparent 55%)",
              "radial-gradient(ellipse 50% 30% at 85% 90%, rgba(99,102,241,0.14) 0%, transparent 55%)",
            ].join(","),
          }}
        />

        {/* Grid lines overlay */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "80px 80px",
          }}
        />

        {/* Mute toggle — bottom-right corner */}
        <button
          onClick={() => {
            setMuted((m) => !m);
            if (videoRef.current) videoRef.current.muted = !muted;
          }}
          className="absolute bottom-8 right-6 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/40 backdrop-blur-sm hover:border-white/25 hover:text-white/80 transition-all"
          style={{ background: "rgba(255,255,255,0.06)" }}
          aria-label={muted ? "Unmute video" : "Mute video"}
        >
          {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
        </button>

        <div className="relative z-10 flex flex-col items-center gap-6 max-w-4xl">
          {/* Badge */}
          <GradientPill>
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
            Available · Quality Assurance Lead · Indonesia
          </GradientPill>

          {/* Headline */}
          <h1
            className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-7xl"
            style={{
              background: "linear-gradient(160deg, #ffffff 40%, #c4b5fd 70%, #e879f9 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Shipping Quality Into Every Digital Experience
          </h1>

          {/* Subtext */}
          <p className="max-w-xl text-base text-white/50 leading-relaxed">
            QA Lead with 7+ years across banking, government, logistics, and
            public transport. Turning bugs into lessons and standards into
            culture.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <PrimaryBtn href="https://drive.google.com">
              <Download size={14} /> Download CV
            </PrimaryBtn>
            <GhostBtn onClick={() => scrollTo("#work")}>
              View Work <ArrowRight size={14} />
            </GhostBtn>
          </div>

          {/* Stats row */}
          <div className="mt-6 flex flex-wrap justify-center gap-px overflow-hidden rounded-2xl border border-border">
            {[
              { value: "7+",  label: "Years of Experience" },
              { value: "9",   label: "Projects Shipped"    },
              { value: "5",   label: "Companies"           },
              { value: "15+", label: "Tools Mastered"      },
            ].map((s, i) => (
              <div
                key={i}
                className="flex flex-col items-center px-8 py-5"
                style={{ background: "rgba(255,255,255,0.03)" }}
              >
                <span
                  className="font-display text-2xl font-bold"
                  style={{ background: "linear-gradient(135deg,#c4b5fd,#e879f9)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
                >
                  {s.value}
                </span>
                <span className="mt-0.5 text-xs text-white/40 whitespace-nowrap">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ABOUT ───────────────────────────────────────────────────────── */}
      <section id="about" className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          {/* Profile card */}
          <div className="relative mx-auto w-full max-w-sm lg:max-w-none">
            <div
              className="overflow-hidden rounded-2xl border border-border"
              style={{ background: "rgba(255,255,255,0.03)" }}
            >
              <ImageWithFallback
                src={PROFILE_PHOTO}
                alt="Rahmat Sasongko — QA Lead"
                className="w-full object-cover object-top"
                style={{ aspectRatio: "4/5" }}
              />
              {/* Gradient overlay */}
              <div
                className="pointer-events-none absolute inset-0 rounded-2xl"
                style={{ background: "linear-gradient(to top, rgba(9,9,15,0.8) 0%, transparent 50%)" }}
              />
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <p className="font-display text-xl font-bold">Rahmat Sasongko</p>
                <p className="text-sm text-white/50 mt-0.5">Quality Assurance Lead · Indonesia</p>
                {/* Social row */}
                <div className="flex gap-2 mt-3">
                  {socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      title={s.label}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-border hover:border-white/20 transition-colors"
                      style={{ background: "rgba(255,255,255,0.05)" }}
                    >
                      <img src={s.icon} alt={s.label} className="h-3.5 w-3.5 opacity-60" style={{ filter: "brightness(0) invert(1)" }} />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Glow under card */}
            <div
              className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 h-24 w-3/4 rounded-full blur-2xl"
              style={{ background: "rgba(124,58,237,0.25)" }}
            />
          </div>

          {/* Bio text */}
          <div className="flex flex-col gap-6">
            <div>
              <GradientPill small>About Me</GradientPill>
              <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight lg:text-4xl">
                Precision. Not just compliance.
              </h2>
            </div>

            <p className="text-white/55 leading-relaxed">
              I&apos;m a Quality Assurance Lead from Indonesia with extensive
              experience across banking, government, logistics, and public
              transport sectors. I find joy in upholding high standards with
              obsessive attention to detail — because quality is not a
              checklist, it is a culture.
            </p>
            <p className="text-white/55 leading-relaxed">
              Highly motivated toward continuous self-development, with strong
              interpersonal skills and leadership ability honed across 7+ years
              of hands-on IT work.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <PrimaryBtn href="https://drive.google.com">
                <Download size={14} /> Download CV
              </PrimaryBtn>
              <GhostBtn href="https://linkedin.com/in/rahmat-sasongko/">
                <img src="https://cdn.simpleicons.org/linkedin/ffffff" alt="LinkedIn" className="h-3.5 w-3.5" style={{ filter: "brightness(0) invert(1)" }} />
                LinkedIn
              </GhostBtn>
            </div>
          </div>
        </div>
      </section>

      {/* ── PROJECTS ────────────────────────────────────────────────────── */}
      <section id="work" className="px-5 py-24 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="mb-10 flex flex-col items-center gap-3 text-center">
            <GradientPill small>Selected Work</GradientPill>
            <h2 className="font-display text-3xl font-extrabold lg:text-4xl">
              9 Projects. Zero compromises.
            </h2>
            <p className="max-w-md text-sm text-white/45">
              QA-verified across web platforms, mobile apps, enterprise systems, and government portals.
            </p>
          </div>

          {/* Filter tabs */}
          <div className="mb-8 flex flex-wrap justify-center gap-2">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className="rounded-full px-4 py-1.5 text-sm font-medium transition-all"
                  style={
                    active
                      ? {
                          background: "linear-gradient(135deg, #7c3aed, #d946ef)",
                          color: "#fff",
                          boxShadow: "0 0 16px rgba(124,58,237,0.45)",
                        }
                      : {
                          background: "rgba(255,255,255,0.04)",
                          border: "1px solid rgba(255,255,255,0.08)",
                          color: "rgba(255,255,255,0.5)",
                        }
                  }
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project) => (
              <div
                key={project.title}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border transition-all duration-300 hover:border-violet-500/30 hover:-translate-y-1"
                style={{ background: "rgba(255,255,255,0.025)" }}
              >
                {/* Gradient preview */}
                <div
                  className="relative h-40 w-full flex items-center justify-center overflow-hidden"
                  style={{ background: CARD_GRADIENTS[project.index] }}
                >
                  {/* Abstract grid pattern */}
                  <div
                    className="absolute inset-0 opacity-20"
                    style={{
                      backgroundImage: "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)",
                      backgroundSize: "24px 24px",
                    }}
                  />
                  {/* Company logo */}
                  <div
                    className="relative z-10 flex h-14 w-14 items-center justify-center rounded-xl border border-white/20"
                    style={{ background: "rgba(255,255,255,0.12)", backdropFilter: "blur(8px)" }}
                  >
                    <img
                      src={COMPANY_LOGOS[project.company] ?? ""}
                      alt={project.company}
                      className="h-8 w-8 object-contain"
                      style={{ filter: "brightness(0) invert(1)" }}
                      onError={(e) => {
                        const el = e.target as HTMLImageElement;
                        el.style.display = "none";
                        const span = document.createElement("span");
                        span.className = "text-2xl font-bold text-white/70 font-display";
                        span.textContent = project.company.charAt(0);
                        el.parentElement?.appendChild(span);
                      }}
                    />
                  </div>
                </div>

                {/* Card body */}
                <div className="flex flex-1 flex-col gap-2 p-5">
                  <div className="flex items-center justify-between">
                    <GradientPill small>{project.category}</GradientPill>
                  </div>
                  <h3 className="font-display text-base font-bold leading-snug text-white group-hover:text-violet-200 transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-xs text-white/40 font-mono">{project.company}</p>
                  <p className="text-sm text-white/50 leading-relaxed mt-1">{project.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── EXPERIENCE ──────────────────────────────────────────────────── */}
      <section id="experience" className="px-5 py-24 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col items-center gap-3 text-center">
            <GradientPill small>Work History</GradientPill>
            <h2 className="font-display text-3xl font-extrabold lg:text-4xl">Built from the ground up.</h2>
          </div>

          <div
            className="overflow-hidden rounded-2xl border border-border divide-y divide-border"
            style={{ background: "rgba(255,255,255,0.02)" }}
          >
            {experiences.map((exp, i) => (
              <div
                key={i}
                className="group flex flex-col gap-3 p-5 transition-colors hover:bg-white/[0.025] sm:flex-row sm:items-center sm:gap-6"
              >
                {/* Company logo */}
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border"
                  style={{ background: "rgba(255,255,255,0.05)" }}
                >
                  <img
                    src={COMPANY_LOGOS[exp.company] ?? ""}
                    alt={exp.company}
                    className="h-7 w-7 object-contain opacity-70"
                    style={{ filter: "brightness(0) invert(1)" }}
                    onError={(e) => {
                      const el = e.target as HTMLImageElement;
                      el.style.display = "none";
                      const s = document.createElement("span");
                      s.className = "font-display font-bold text-sm text-white/50";
                      s.textContent = exp.company.charAt(0);
                      el.parentElement?.appendChild(s);
                    }}
                  />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-sm font-semibold text-white">{exp.role}</span>
                    {exp.current && (
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                        style={{ background: "rgba(124,58,237,0.2)", color: "#c4b5fd", border: "1px solid rgba(124,58,237,0.3)" }}
                      >
                        Current
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-white/40 mt-0.5">{exp.company}</p>
                </div>

                {/* Period + link */}
                <div className="flex flex-col items-start gap-1 sm:items-end shrink-0">
                  <span className="font-mono text-xs text-white/35">{exp.period}</span>
                  <a
                    href={`https://${exp.url}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-xs text-white/25 hover:text-violet-400 transition-colors"
                  >
                    {exp.url} <ExternalLink size={10} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SKILLS ──────────────────────────────────────────────────────── */}
      <section className="px-5 py-24 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col items-center gap-3 text-center">
            <GradientPill small>Tools &amp; Technologies</GradientPill>
            <h2 className="font-display text-3xl font-extrabold lg:text-4xl">Loadout.</h2>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
            {skills.map((skill, i) => (
              <div
                key={i}
                className="group flex flex-col items-center gap-3 rounded-xl border border-border p-4 text-center transition-all hover:border-violet-500/30 hover:bg-violet-500/5"
                style={{ background: "rgba(255,255,255,0.025)" }}
              >
                <div className="flex h-9 w-9 items-center justify-center">
                  <img
                    src={SKILL_ICONS[skill]}
                    alt={skill}
                    className="h-7 w-7 object-contain opacity-50 group-hover:opacity-90 transition-opacity"
                    style={{ filter: "brightness(0) invert(1)" }}
                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                  />
                </div>
                <span className="font-mono text-[10px] text-white/40 group-hover:text-white/70 transition-colors leading-tight">
                  {skill}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ARTICLES ────────────────────────────────────────────────────── */}
      <section id="articles" className="px-5 py-24 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col items-center gap-3 text-center">
            <GradientPill small>Writing</GradientPill>
            <h2 className="font-display text-3xl font-extrabold lg:text-4xl">Sharing what I know.</h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article, i) => (
              <a
                key={i}
                href={article.href}
                target="_blank"
                rel="noreferrer"
                className="group flex items-start justify-between gap-4 rounded-xl border border-border p-5 transition-all hover:border-violet-500/30 hover:bg-white/[0.03]"
                style={{ background: "rgba(255,255,255,0.025)" }}
              >
                <div className="flex items-start gap-3">
                  <img
                    src={article.platform === "Medium"
                      ? "https://cdn.simpleicons.org/medium/ffffff"
                      : "https://cdn.simpleicons.org/linkedin/ffffff"}
                    alt={article.platform}
                    className="mt-0.5 h-4 w-4 shrink-0 opacity-40"
                    style={{ filter: "brightness(0) invert(1)" }}
                  />
                  <div>
                    <p className="text-sm font-medium text-white/75 group-hover:text-white transition-colors leading-snug">
                      {article.title}
                    </p>
                    <p
                      className="mt-1.5 font-mono text-[10px]"
                      style={{ color: article.platform === "Medium" ? "rgba(196,181,253,0.6)" : "rgba(232,121,249,0.6)" }}
                    >
                      {article.platform.toUpperCase()}
                    </p>
                  </div>
                </div>
                <ChevronRight size={14} className="shrink-0 text-white/15 group-hover:text-violet-400 group-hover:translate-x-0.5 transition-all mt-0.5" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ── CONTACT CTA ─────────────────────────────────────────────────── */}
      <section id="contact" className="px-5 py-24 lg:px-8">
        <div className="mx-auto max-w-2xl">
          <div
            className="relative overflow-hidden rounded-3xl border border-border p-10 text-center"
            style={{ background: "rgba(255,255,255,0.025)" }}
          >
            {/* Bloom */}
            <div
              className="pointer-events-none absolute inset-0 rounded-3xl"
              style={{ background: "radial-gradient(ellipse 70% 60% at 50% 100%, rgba(124,58,237,0.25) 0%, transparent 70%)" }}
            />

            <div className="relative z-10 flex flex-col items-center gap-5">
              <GradientPill small>Let&apos;s Talk</GradientPill>
              <h2 className="font-display text-3xl font-extrabold leading-tight lg:text-4xl">
                Let&apos;s build something bulletproof.
              </h2>
              <p className="max-w-sm text-sm text-white/45 leading-relaxed">
                Looking for a QA Lead who treats quality as culture, not compliance? Let&apos;s connect.
              </p>

              {/* Email chip */}
              <div
                className="flex items-center gap-3 rounded-full border border-border px-4 py-2"
                style={{ background: "rgba(255,255,255,0.04)" }}
              >
                <span className="font-mono text-xs text-white/50">rahmat.sasongko24@gmail.com</span>
                <a
                  href="mailto:rahmat.sasongko24@gmail.com"
                  className="rounded-full px-3 py-1 text-xs font-semibold text-white transition-opacity hover:opacity-80"
                  style={{ background: "linear-gradient(135deg,#7c3aed,#d946ef)" }}
                >
                  Email me
                </a>
              </div>

              <div className="flex flex-wrap justify-center gap-3 pt-2">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs text-white/50 hover:border-violet-500/30 hover:text-white transition-all"
                    style={{ background: "rgba(255,255,255,0.04)" }}
                  >
                    <img src={s.icon} alt={s.label} className="h-3.5 w-3.5 opacity-60" style={{ filter: "brightness(0) invert(1)" }} />
                    {s.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ──────────────────────────────────────────────────────── */}
      <footer className="border-t border-border px-5 py-8 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <span
              className="font-display text-sm font-bold"
              style={{ background: "linear-gradient(90deg,#c4b5fd,#e879f9)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
            >
              Rahmat Sasongko
            </span>
            <span className="text-xs text-white/25">· Quality Assurance Lead</span>
          </div>

          <p className="font-mono text-xs text-white/20">© 2024 · Indonesia</p>

          <div className="flex gap-3">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                title={s.label}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-border hover:border-violet-500/30 transition-colors"
                style={{ background: "rgba(255,255,255,0.03)" }}
              >
                <img src={s.icon} alt={s.label} className="h-3.5 w-3.5 opacity-40 hover:opacity-70 transition-opacity" style={{ filter: "brightness(0) invert(1)" }} />
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
