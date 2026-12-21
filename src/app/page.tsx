"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Github,
  Linkedin,
  Mail,
  Minus,
  Plus,
  RotateCcw,
  RefreshCw,
  Send,
  X,
} from "lucide-react";
import {
  ACHIEVEMENTS,
  CAREER,
  DISTRICTS,
  PROFILE,
  PROJECTS,
  RESEARCH,
  SKILLS,
  type DistrictId,
} from "@/data/zeusWorld";

export default function ZeusWorldPage() {
  const [activeDistrict, setActiveDistrict] = useState<DistrictId | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState(PROJECTS[0].id);
  const [workshopTab, setWorkshopTab] = useState<"skills" | "career">("skills");
  const [zoom, setZoom] = useState(1);
  const [autoRotate, setAutoRotate] = useState(true);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedDoi, setCopiedDoi] = useState(false);
  const [showResume, setShowResume] = useState(false);
  const [showMobileLegend, setShowMobileLegend] = useState(false);

  const currentDistrict = DISTRICTS.find((d) => d.id === activeDistrict) ?? null;
  const activeProject =
    PROJECTS.find((p) => p.id === selectedProjectId) ?? PROJECTS[0];

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setShowResume(false);
        setActiveDistrict(null);
        setZoom(1);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function focusDistrict(id: DistrictId) {
    const d = DISTRICTS.find((item) => item.id === id);
    if (!d) return;
    setActiveDistrict(id);
    setZoom(d.zoom);
    setAutoRotate(false);
    setShowMobileLegend(false);
    if (id === "workshop") setWorkshopTab("skills");
    if (id === "career") setWorkshopTab("career");
  }

  function resetView() {
    setActiveDistrict(null);
    setZoom(1);
  }

  function copyText(value: string, setter: (v: boolean) => void) {
    navigator.clipboard?.writeText(value);
    setter(true);
    setTimeout(() => setter(false), 1800);
  }

  // Camera pan offset centered on active district
  const panX = currentDistrict ? (50 - currentDistrict.x) * 0.72 : 0;
  const panY = currentDistrict ? (50 - currentDistrict.y) * 0.72 : 0;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#070d16] text-[#eef6ff]">
      {/* TOP HUD NAVIGATION */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-[#38e2ff]/25 bg-[#060e1a]/80 backdrop-blur-md">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={resetView}
              className="flex items-center gap-2 text-left"
            >
              <span className="text-xl font-bold tracking-[0.14em] text-[#38e2ff]">
                {PROFILE.brand}
              </span>
              <span className="hidden text-[#38e2ff]/40 sm:inline">//</span>
            </button>
            <div className="hidden truncate md:block">
              <p className="font-mono-hud text-xs font-medium tracking-[0.1em] text-[#eef6ff]">
                {PROFILE.name} — {PROFILE.title.toUpperCase()}
              </p>
              <p className="text-[11px] text-[#8fa6bd]">
                {currentDistrict
                  ? `WORLD / DISTRICT ${currentDistrict.code} — ${currentDistrict.label}`
                  : "Shrenish Saravanan | Software Developer | AI Engineer"}
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-1 sm:gap-4">
            <div className="hidden items-center gap-5 text-[11px] font-medium tracking-[0.14em] text-[#a7bcd0] lg:flex">
              <button onClick={resetView} className="transition hover:text-[#38e2ff]">
                HOME
              </button>
              <button
                onClick={resetView}
                className={`border-b-2 pb-1 transition ${
                  !activeDistrict
                    ? "border-[#38e2ff] text-[#38e2ff]"
                    : "border-transparent hover:text-[#38e2ff]"
                }`}
              >
                WORLD
              </button>
              <button
                onClick={() => focusDistrict("projects")}
                className="transition hover:text-[#38e2ff]"
              >
                WORK
              </button>
              <button
                onClick={() => focusDistrict("central")}
                className="transition hover:text-[#38e2ff]"
              >
                ABOUT
              </button>
              <button
                onClick={() => focusDistrict("workshop")}
                className="transition hover:text-[#38e2ff]"
              >
                STACK
              </button>
              <button
                onClick={() => focusDistrict("career")}
                className="transition hover:text-[#38e2ff]"
              >
                JOURNEY
              </button>
              <button
                onClick={() => focusDistrict("contact")}
                className="transition hover:text-[#38e2ff]"
              >
                CONTACT
              </button>
            </div>

            <button
              onClick={() => setShowMobileLegend((v) => !v)}
              className="rounded border border-[#38e2ff]/40 px-2.5 py-1.5 font-mono-hud text-[10px] tracking-wider text-[#38e2ff] lg:hidden"
            >
              DISTRICTS
            </button>

            <button
              onClick={() => setShowResume(true)}
              className="rounded border border-[#38e2ff]/70 bg-[#38e2ff]/10 px-3.5 py-1.5 font-mono-hud text-[11px] font-semibold tracking-[0.14em] text-[#38e2ff] transition hover:bg-[#38e2ff] hover:text-[#06111e]"
            >
              RESUME
            </button>
          </nav>
        </div>
      </header>

      {/* INTERACTIVE WORLD VIEWPORT */}
      <main
        className="relative h-full w-full overflow-hidden pt-16"
        onClick={(e) => {
          if (e.target === e.currentTarget && activeDistrict) resetView();
        }}
      >
        <div
          className={`absolute left-1/2 top-1/2 h-[108vh] w-[112vw] min-w-[1200px] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            !activeDistrict && autoRotate ? "auto-orbit" : ""
          }`}
          style={{
            transform: `translate(calc(-50% + ${panX}%), calc(-50% + ${panY}%)) scale(${zoom})`,
          }}
        >
          <Image
            src="/images/zeus-world-map.jpg"
            alt="ZEUS miniature world island portfolio"
            fill
            priority
            className="select-none object-cover"
          />

          {/* Subtle vignette for HUD legibility */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(5,11,20,0.62)_100%)]" />

          {/* FLOATING DISTRICT CALLOUT PINS */}
          {DISTRICTS.map((district) => {
            const isActive = activeDistrict === district.id;
            return (
              <button
                key={district.id}
                onClick={(e) => {
                  e.stopPropagation();
                  focusDistrict(district.id);
                }}
                style={{ left: `${district.x}%`, top: `${district.y}%` }}
                className="group absolute z-20 -translate-x-1/2 -translate-y-1/2 text-left"
              >
                <div
                  className={`hud-pill rounded-md px-3 py-1.5 transition duration-300 ${
                    isActive
                      ? "border-[#38e2ff] bg-[#0b2338]/95 scale-105"
                      : "hover:border-[#38e2ff] hover:scale-105"
                  }`}
                >
                  <p className="font-mono-hud text-[9px] tracking-[0.16em] text-[#38e2ff]">
                    DISTRICT {district.code}
                  </p>
                  <p className="whitespace-nowrap text-[11px] font-semibold tracking-[0.06em] text-white">
                    {district.label}
                  </p>
                  <p className="whitespace-nowrap text-[9px] text-[#9eb6cc]">
                    {district.subtitle}
                  </p>
                </div>

                {/* Anchor stem + pulsing dot */}
                <div className="mx-auto flex flex-col items-center">
                  <span className="h-3 w-px bg-[#38e2ff]/70" />
                  <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                    <span className="pin-pulse absolute inline-flex h-full w-full rounded-full bg-[#38e2ff]" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#38e2ff]" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* BACK TO WORLD VIEW CHIP */}
        {activeDistrict && (
          <button
            onClick={resetView}
            className="hud-pill fixed left-5 top-20 z-40 inline-flex items-center gap-2 rounded px-3 py-1.5 font-mono-hud text-[11px] tracking-[0.12em] text-[#eef6ff] transition hover:text-[#38e2ff]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            BACK TO WORLD VIEW
          </button>
        )}

        {/* DISTRICT INSPECTOR PANELS */}
        {activeDistrict === "central" && (
          <aside className="hud-panel fixed bottom-20 right-4 top-20 z-40 w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-lg p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono-hud text-[10px] tracking-[0.2em] text-[#38e2ff]">
                  01 // ABOUT
                </p>
                <h2 className="mt-1 text-lg font-bold tracking-wide text-white">
                  {PROFILE.name}
                </h2>
                <p className="text-xs text-[#8fa6bd]">{PROFILE.title}</p>
              </div>
              <button
                onClick={resetView}
                className="rounded p-1 text-[#8fa6bd] transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 inline-block rounded border border-[#38e2ff]/35 bg-[#38e2ff]/10 px-2.5 py-1 font-mono-hud text-[10px] tracking-[0.14em] text-[#38e2ff]">
              {PROFILE.badge}
            </div>

            <div className="mt-5 space-y-4 text-xs leading-relaxed">
              <div>
                <p className="font-mono-hud text-[10px] tracking-[0.16em] text-[#38e2ff]">
                  BIOGRAPHY
                </p>
                <p className="mt-1 text-[#d4e2ef]">{PROFILE.bio}</p>
              </div>
              <div>
                <p className="font-mono-hud text-[10px] tracking-[0.16em] text-[#38e2ff]">
                  EDUCATION
                </p>
                <p className="mt-1 text-[#d4e2ef]">{PROFILE.education}</p>
              </div>
              <div>
                <p className="font-mono-hud text-[10px] tracking-[0.16em] text-[#38e2ff]">
                  LOCATION
                </p>
                <p className="mt-1 text-[#d4e2ef]">{PROFILE.location}</p>
              </div>
              <div>
                <p className="font-mono-hud text-[10px] tracking-[0.16em] text-[#38e2ff]">
                  CORE FOCUS
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {PROFILE.focus.map((item) => (
                    <span
                      key={item}
                      className="rounded border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] text-[#cfe0f0]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              <button
                onClick={() => setShowResume(true)}
                className="w-full rounded bg-[#38e2ff] py-2.5 font-mono-hud text-xs font-semibold tracking-[0.12em] text-[#05111e] transition hover:bg-[#66ebff]"
              >
                VIEW RESUME
              </button>
              <button
                onClick={() => focusDistrict("contact")}
                className="w-full rounded border border-[#38e2ff]/35 bg-white/5 py-2.5 font-mono-hud text-xs tracking-[0.12em] text-[#eef6ff] transition hover:border-[#38e2ff]"
              >
                GET IN TOUCH
              </button>
            </div>
          </aside>
        )}

        {activeDistrict === "projects" && (
          <aside className="hud-panel fixed bottom-20 left-4 top-28 z-40 w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-lg p-6">
            <div className="flex items-start justify-between">
              <p className="font-mono-hud text-[10px] tracking-[0.2em] text-[#38e2ff]">
                DISTRICT 02 • PROJECT INSPECTOR
              </p>
              <button
                onClick={resetView}
                className="rounded p-1 text-[#8fa6bd] transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Project Switcher */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {PROJECTS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelectedProjectId(p.id)}
                  className={`rounded border px-2.5 py-1 font-mono-hud text-[10px] tracking-wider transition ${
                    p.id === activeProject.id
                      ? "border-[#38e2ff] bg-[#38e2ff]/20 text-[#38e2ff]"
                      : "border-white/10 bg-white/5 text-[#9eb6cc] hover:text-white"
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>

            <h2 className="mt-5 text-2xl font-bold tracking-wide text-[#38e2ff]">
              {activeProject.name}
            </h2>
            <p className="mt-0.5 text-sm font-medium text-white">
              {activeProject.tagline}
            </p>
            <p className="mt-1 text-[11px] text-[#8fa6bd]">{activeProject.role}</p>

            <p className="mt-4 text-xs leading-relaxed text-[#d4e2ef]">
              {activeProject.description}
            </p>

            <div className="mt-5">
              <p className="font-mono-hud text-[10px] tracking-[0.16em] text-[#8fa6bd]">
                Technologies Used
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {activeProject.tech.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-[#38e2ff]/30 bg-[#0d2236] px-2.5 py-0.5 text-[11px] text-[#d6ecff]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <p className="font-mono-hud text-[10px] tracking-[0.16em] text-[#8fa6bd]">
                Key Features
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-[#d4e2ef]">
                {activeProject.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#38e2ff]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={activeProject.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded border border-white/20 bg-white/5 px-3 py-2 text-xs font-medium text-white transition hover:border-[#38e2ff]"
              >
                <Github className="h-3.5 w-3.5" />
                GitHub Repository
              </a>
              <a
                href={activeProject.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded bg-[#38e2ff] px-3 py-2 text-xs font-semibold text-[#05111e] transition hover:bg-[#66ebff]"
              >
                View Case Study
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </aside>
        )}

        {(activeDistrict === "workshop" || activeDistrict === "career") && (
          <aside className="hud-panel fixed bottom-20 left-4 top-28 z-40 w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-lg p-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-bold tracking-wider text-[#38e2ff]">
                  DISTRICT 03 &amp; 04
                </h2>
                <p className="font-mono-hud text-[10px] tracking-[0.18em] text-[#8fa6bd]">
                  // WORKSHOP &amp; JOURNEY
                </p>
              </div>
              <button
                onClick={resetView}
                className="rounded p-1 text-[#8fa6bd] transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 border-b border-white/10 font-mono-hud text-[10px] tracking-[0.14em]">
              <button
                onClick={() => setWorkshopTab("skills")}
                className={`border-b-2 pb-2 transition ${
                  workshopTab === "skills"
                    ? "border-[#38e2ff] text-[#38e2ff]"
                    : "border-transparent text-[#8fa6bd]"
                }`}
              >
                [ SKILLS ]
              </button>
              <button
                onClick={() => setWorkshopTab("career")}
                className={`border-b-2 pb-2 transition ${
                  workshopTab === "career"
                    ? "border-[#38e2ff] text-[#38e2ff]"
                    : "border-transparent text-[#8fa6bd]"
                }`}
              >
                [ CAREER TIMELINE ]
              </button>
            </div>

            {workshopTab === "skills" ? (
              <div className="mt-5 space-y-3">
                {SKILLS.map((s) => (
                  <div
                    key={s.category}
                    className="rounded border border-white/10 bg-white/[0.04] p-3"
                  >
                    <p className="font-mono-hud text-[10px] font-semibold tracking-[0.12em] text-white">
                      {s.category}
                    </p>
                    <p className="mt-1 text-xs text-[#9eb6cc]">{s.items}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {CAREER.map((item) => (
                  <div
                    key={item.org}
                    className="relative border-l border-[#38e2ff]/40 pl-4"
                  >
                    <span className="absolute -left-[4.5px] top-1.5 h-2 w-2 rounded-full bg-[#38e2ff]" />
                    <p className="font-mono-hud text-[11px] font-semibold text-white">
                      {item.org}
                    </p>
                    <p className="text-xs text-[#38e2ff]">{item.role}</p>
                    <p className="font-mono-hud text-[10px] text-[#8fa6bd]">
                      {item.period}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={resetView}
              className="mt-6 w-full rounded border border-white/15 bg-white/5 py-2 font-mono-hud text-[10px] tracking-[0.14em] text-[#a7bcd0] transition hover:text-white"
            >
              × CLOSE PANEL
            </button>
          </aside>
        )}

        {activeDistrict === "achievements" && (
          <aside className="hud-panel fixed bottom-20 right-4 top-28 z-40 w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-lg p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono-hud text-[10px] tracking-[0.2em] text-[#38e2ff]">
                  DISTRICT 05 //
                </p>
                <h2 className="mt-1 text-lg font-bold tracking-wide text-white">
                  ACHIEVEMENT HALL
                </h2>
              </div>
              <button
                onClick={resetView}
                className="rounded p-1 text-[#8fa6bd] transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-5 space-y-3">
              {ACHIEVEMENTS.map((a) => (
                <div
                  key={a.title}
                  className="rounded border border-[#38e2ff]/20 bg-white/[0.04] p-4"
                >
                  <div className="flex items-center gap-2 text-[#38e2ff]">
                    <Award className="h-4 w-4" />
                    <span className="text-xs font-semibold text-white">
                      {a.title}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#9eb6cc]">{a.detail}</p>
                </div>
              ))}
            </div>
          </aside>
        )}

        {activeDistrict === "research" && (
          <aside className="hud-panel fixed bottom-20 left-4 top-28 z-40 w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-lg p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono-hud text-[10px] tracking-[0.2em] text-[#8fa6bd]">
                  DISTRICT 06 //
                </p>
                <h2 className="mt-0.5 text-base font-bold tracking-wider text-[#38e2ff]">
                  RESEARCH OBSERVATORY
                </h2>
              </div>
              <button
                onClick={resetView}
                className="rounded p-1 text-[#8fa6bd] transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-[10px] font-medium uppercase tracking-[0.14em] text-[#8fa6bd]">
              Paper Title
            </p>
            <h3 className="mt-1 text-xl font-bold leading-snug text-white">
              {RESEARCH.title}
            </h3>

            <div className="mt-4 space-y-1 font-mono-hud text-[10px] text-[#9eb6cc]">
              <p>
                <span className="text-[#8fa6bd]">AUTHOR:</span> {RESEARCH.author}
              </p>
              <p>
                <span className="text-[#8fa6bd]">JOURNAL:</span> {RESEARCH.journal}
              </p>
              <p>
                <span className="text-[#8fa6bd]">PUBLISHED:</span>{" "}
                {RESEARCH.published}
              </p>
              <p>
                <span className="text-[#8fa6bd]">DOI:</span> {RESEARCH.doi}
              </p>
            </div>

            <div className="mt-5">
              <p className="text-xs font-semibold text-white">
                Abstract / Key Impact
              </p>
              <ul className="mt-2 space-y-2 text-xs leading-relaxed text-[#d4e2ef]">
                {RESEARCH.impact.map((line) => (
                  <li key={line} className="flex gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#38e2ff]" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {RESEARCH.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded border border-[#38e2ff]/25 bg-[#0c1e31] px-2.5 py-0.5 text-[10px] text-[#a7d8f0]"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => copyText(RESEARCH.doi, setCopiedDoi)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded border border-[#38e2ff]/40 bg-white/5 px-3 py-2 font-mono-hud text-[10px] tracking-wider text-white transition hover:border-[#38e2ff]"
              >
                {copiedDoi ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#38e2ff]" />
                    DOI COPIED
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    COPY DOI
                  </>
                )}
              </button>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded bg-[#38e2ff]/15 px-3 py-2 font-mono-hud text-[10px] font-semibold tracking-wider text-[#38e2ff] ring-1 ring-[#38e2ff]/50 transition hover:bg-[#38e2ff] hover:text-[#05111e]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                READ PAPER
              </a>
            </div>
          </aside>
        )}

        {activeDistrict === "contact" && (
          <aside className="hud-panel fixed bottom-20 left-4 top-28 z-40 w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-lg p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono-hud text-[10px] tracking-[0.2em] text-[#8fa6bd]">
                  DISTRICT 07 //
                </p>
                <h2 className="mt-0.5 text-xl font-bold tracking-wide text-[#38e2ff]">
                  CONTACT PORT
                </h2>
              </div>
              <button
                onClick={resetView}
                className="rounded border border-white/15 px-2 py-1 font-mono-hud text-[9px] text-[#9eb6cc] hover:text-white"
              >
                × CLOSE
              </button>
            </div>

            <p className="mt-4 font-mono-hud text-xs font-semibold text-white">
              CONNECT WITH {PROFILE.name}
            </p>
            <p className="text-[11px] text-[#8fa6bd]">{PROFILE.title}</p>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between gap-2 rounded border border-white/10 bg-white/[0.04] p-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Mail className="h-4 w-4 shrink-0 text-[#38e2ff]" />
                  <div className="truncate">
                    <p className="text-[10px] text-[#8fa6bd]">Email</p>
                    <p className="truncate text-xs text-white">{PROFILE.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => copyText(PROFILE.email, setCopiedEmail)}
                  className="shrink-0 rounded border border-[#38e2ff]/40 px-2 py-1 font-mono-hud text-[9px] text-[#38e2ff]"
                >
                  {copiedEmail ? "COPIED" : "COPY"}
                </button>
              </div>

              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded border border-white/10 bg-white/[0.04] p-3 transition hover:border-[#38e2ff]/50"
              >
                <div className="flex items-center gap-2.5">
                  <Github className="h-4 w-4 text-[#38e2ff]" />
                  <div>
                    <p className="text-[10px] text-[#8fa6bd]">GitHub</p>
                    <p className="text-xs text-white">github.com/Shrenish</p>
                  </div>
                </div>
                <span className="font-mono-hud text-[10px] text-[#38e2ff]">
                  VIEW →
                </span>
              </a>

              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded border border-white/10 bg-white/[0.04] p-3 transition hover:border-[#38e2ff]/50"
              >
                <div className="flex items-center gap-2.5">
                  <Linkedin className="h-4 w-4 text-[#38e2ff]" />
                  <div>
                    <p className="text-[10px] text-[#8fa6bd]">LinkedIn</p>
                    <p className="text-xs text-white">linkedin.com/in/shrenish</p>
                  </div>
                </div>
                <span className="font-mono-hud text-[10px] text-[#38e2ff]">
                  CONNECT
                </span>
              </a>
            </div>

            <div className="mt-5 flex items-center gap-2 text-xs text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Available for opportunities &amp; collaborations.
            </div>

            <a
              href={`mailto:${PROFILE.email}`}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded bg-[#38e2ff]/15 py-2.5 font-mono-hud text-xs font-semibold tracking-[0.12em] text-[#38e2ff] ring-1 ring-[#38e2ff]/50 transition hover:bg-[#38e2ff] hover:text-[#05111e]"
            >
              <Send className="h-3.5 w-3.5" />
              SEND MESSAGE
            </a>
          </aside>
        )}

        {/* MOBILE DISTRICT LEGEND DRAWER */}
        {showMobileLegend && (
          <div className="hud-panel fixed inset-x-4 bottom-20 z-50 rounded-lg p-4 lg:hidden">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-mono-hud text-[10px] tracking-[0.18em] text-[#38e2ff]">
                ZEUS — DISTRICT LEGEND
              </p>
              <button onClick={() => setShowMobileLegend(false)}>
                <X className="h-4 w-4 text-[#8fa6bd]" />
              </button>
            </div>
            <div className="grid gap-1.5">
              {DISTRICTS.map((d) => (
                <button
                  key={d.id}
                  onClick={() => focusDistrict(d.id)}
                  className={`flex items-center justify-between rounded border px-3 py-2 text-left font-mono-hud text-[11px] transition ${
                    activeDistrict === d.id
                      ? "border-[#38e2ff] bg-[#38e2ff]/15 text-[#38e2ff]"
                      : "border-white/10 bg-white/[0.03] text-[#d4e2ef]"
                  }`}
                >
                  <span>
                    {d.code} {d.label}
                  </span>
                  <span className="text-[9px] text-[#8fa6bd]">{d.subtitle}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* BOTTOM-LEFT BADGE */}
      <div className="hud-pill pointer-events-none fixed bottom-4 left-4 z-40 rounded-md px-3.5 py-2">
        <p className="font-mono-hud text-sm font-semibold tracking-[0.08em] text-[#38e2ff]">
          01 - 07 <span className="text-white">WORLD DISTRICTS</span>
        </p>
        <p className="font-mono-hud text-[9px] tracking-[0.16em] text-[#8fa6bd]">
          // MINIATURE WORLD PORTFOLIO
        </p>
      </div>

      {/* BOTTOM-RIGHT CAMERA CONTROLS */}
      <div className="hud-pill fixed bottom-4 right-4 z-40 flex items-center gap-1 rounded-md px-2 py-1.5 font-mono-hud text-[10px]">
        <button
          onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
          className="rounded p-1 text-[#cfe0f0] transition hover:bg-white/10 hover:text-[#38e2ff]"
          aria-label="Zoom out"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="min-w-[44px] text-center text-[#8fa6bd]">
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={() => setZoom((z) => Math.min(2.6, Number((z + 0.25).toFixed(2))))}
          className="rounded p-1 text-[#cfe0f0] transition hover:bg-white/10 hover:text-[#38e2ff]"
          aria-label="Zoom in"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
        <span className="mx-1 h-4 w-px bg-white/15" />
        <button
          onClick={resetView}
          className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-[#cfe0f0] transition hover:bg-white/10 hover:text-[#38e2ff]"
        >
          <RotateCcw className="h-3 w-3" />
          <span className="hidden sm:inline">RESET VIEW</span>
        </button>
        <button
          onClick={() => setAutoRotate((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded px-2 py-1 transition ${
            autoRotate
              ? "bg-[#38e2ff]/15 text-[#38e2ff]"
              : "text-[#8fa6bd] hover:text-white"
          }`}
        >
          <RefreshCw className="h-3 w-3" />
          <span className="hidden sm:inline">AUTO-ROTATION</span>
        </button>
      </div>

      {/* RESUME MODAL */}
      {showResume && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setShowResume(false)}
        >
          <div
            className="hud-panel w-full max-w-lg rounded-lg p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2 text-[#38e2ff]">
                <FileText className="h-5 w-5" />
                <h2 className="font-mono-hud text-sm font-semibold tracking-[0.14em]">
                  RESUME // {PROFILE.name}
                </h2>
              </div>
              <button
                onClick={() => setShowResume(false)}
                className="text-[#8fa6bd] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-[#d4e2ef]">
              {PROFILE.bio}
            </p>
            <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs text-[#9eb6cc]">
              <p>
                <span className="text-white">Education:</span> {PROFILE.education}
              </p>
              <p>
                <span className="text-white">Email:</span> {PROFILE.email}
              </p>
              <p>
                <span className="text-white">GitHub:</span> github.com/Shrenish
              </p>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowResume(false)}
                className="rounded border border-white/15 px-4 py-2 font-mono-hud text-xs text-[#a7bcd0]"
              >
                CLOSE
              </button>
              <a
                href={`mailto:${PROFILE.email}?subject=Resume%20Request`}
                className="rounded bg-[#38e2ff] px-4 py-2 font-mono-hud text-xs font-semibold text-[#05111e]"
              >
                REQUEST PDF
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
