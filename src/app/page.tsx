"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Compass,
  FileText,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { DISTRICTS, OWNER_PROFILE, PUBLICATION } from "@/data/zeus-world";
import { useWorldSelection } from "@/hooks/useWorldSelection";
import { DistrictId, NavRoute, ProjectItem } from "@/types/zeus";
import { WorldNavigation } from "@/components/navigation/WorldNavigation";
import { ContentPanel } from "@/components/panels/ContentPanel";
import { AboutPanel } from "@/components/panels/AboutPanel";
import { AchievementsPanel } from "@/components/panels/AchievementsPanel";
import { ResearchPanel } from "@/components/panels/ResearchPanel";
import { ProjectPanel } from "@/components/panels/ProjectPanel";
import { CareerPanel } from "@/components/panels/CareerPanel";
import { SkillsPanel } from "@/components/panels/SkillsPanel";
import { ContactPanel } from "@/components/panels/ContactPanel";
import { StaticWorldFallback } from "@/components/world/StaticWorldFallback";
import { CinematicLoader } from "@/components/world/CinematicLoader";

const WorldScene = dynamic(
  () => import("@/components/world/WorldScene").then((m) => m.WorldScene),
  { ssr: false }
);

const ROUTE_TO_DISTRICT: Partial<Record<NavRoute, DistrictId>> = {
  ABOUT: "district-01",
  PROJECTS: "district-02",
  STACK: "district-03",
  EXPERIENCE: "district-04",
  ACHIEVEMENTS: "district-05",
  RESEARCH: "district-06",
  CONTACT: "district-07",
};

export default function ZeusWorldPage() {
  const {
    activeRoute,
    setActiveRoute,
    selectedDistrict,
    setSelectedDistrict,
    hoveredDistrict,
    setHoveredDistrict,
    autoRotate,
    setAutoRotate,
    resetView,
  } = useWorldSelection();

  const [mounted, setMounted] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [selectedProjectId, setSelectedProjectId] =
    useState<ProjectItem["id"]>("convox");
  const [zoom, setZoom] = useState(1);
  const [orbitFocus, setOrbitFocus] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [showMobileLegend, setShowMobileLegend] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [introActive, setIntroActive] = useState(true);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [copiedDoi, setCopiedDoi] = useState(false);
  const [quality, setQuality] = useState<"low" | "medium" | "high">("medium");
  const [soundEnabled, setSoundEnabled] = useState(false);
  const soundCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      soundCleanupRef.current?.();
      soundCleanupRef.current = null;
    };
  }, []);

  function toggleAmbientSound() {
    if (soundEnabled) {
      soundCleanupRef.current?.();
      soundCleanupRef.current = null;
      setSoundEnabled(false);
      return;
    }
    const audio = new Audio("/audio/zeus-ambience.mp3");
    audio.loop = true;
    audio.volume = 0.45;
    void audio.play().catch(() => {});
    soundCleanupRef.current = () => {
      audio.pause();
      audio.currentTime = 0;
    };
    setSoundEnabled(true);
  }

  useEffect(() => {
    let cancelled = false;
    const id = window.requestAnimationFrame(() => {
      if (cancelled) return;
      setMounted(true);
      try {
        const canvas = document.createElement("canvas");
        const gl =
          canvas.getContext("webgl2") ||
          canvas.getContext("webgl") ||
          canvas.getContext("experimental-webgl");
        if (!gl) setWebglAvailable(false);
      } catch {
        setWebglAvailable(false);
      }
      if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
        setAutoRotate(false);
      }
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(id);
    };
  }, [setAutoRotate]);

  function handleSelectDistrict(id: DistrictId) {
    setSelectedDistrict(id);
    setAutoRotate(false);
    setOrbitFocus(false);
    setShowMobileLegend(false);
    const routeEntry = Object.entries(ROUTE_TO_DISTRICT).find(
      ([, dId]) => dId === id
    );
    setActiveRoute((routeEntry?.[0] as NavRoute) ?? "HOME");
  }

  function handleSelectRoute(route: NavRoute) {
    setActiveRoute(route);
    if (route === "HOME") {
      handleResetView();
      return;
    }
    const target = ROUTE_TO_DISTRICT[route];
    if (target) handleSelectDistrict(target);
  }

  function handleResetView() {
    resetView();
    setOrbitFocus(false);
    setZoom(1);
    setResetSignal((n) => n + 1);
  }

  async function handleOpenResume() {
    try {
      const res = await fetch(OWNER_PROFILE.resumePdfPath, { method: "HEAD" });
      if (res.ok) {
        window.open(OWNER_PROFILE.resumePdfPath, "_blank", "noopener,noreferrer");
        return;
      }
    } catch {
      // Fall back to summary modal if PDF is not yet uploaded
    }
    setShowResumeModal(true);
  }

  function copyDoi() {
    navigator.clipboard?.writeText(PUBLICATION.doi);
    setCopiedDoi(true);
    setTimeout(() => setCopiedDoi(false), 1800);
  }

  const currentDistrict =
    DISTRICTS.find((d) => d.id === selectedDistrict) ?? null;

  return (
    <div className="relative h-[100dvh] min-h-[100svh] w-screen overflow-hidden bg-[#050b14] text-[#eaf4ff]">
      <WorldNavigation
        activeRoute={activeRoute}
        onSelectRoute={handleSelectRoute}
        onResetView={handleResetView}
        onOpenResume={handleOpenResume}
        onToggleMobileLegend={() => setShowMobileLegend((v) => !v)}
      />

      <main className="relative h-full w-full overflow-hidden pt-16">
        {!mounted ? (
          <CinematicLoader />
        ) : webglAvailable ? (
          <WorldScene
            selectedDistrict={selectedDistrict}
            hoveredDistrict={hoveredDistrict}
            selectedProjectId={selectedProjectId}
            zoom={zoom}
            autoRotate={autoRotate}
            orbitFocus={orbitFocus}
            resetSignal={resetSignal}
            introActive={introActive}
            onIntroComplete={() => setIntroActive(false)}
            quality={quality}
            onSelectDistrict={handleSelectDistrict}
            onSelectProject={(pId) => {
              setSelectedProjectId(pId);
              handleSelectDistrict("district-02");
            }}
            onHoverDistrict={setHoveredDistrict}
            onZoomChange={setZoom}
            onBackgroundClick={handleResetView}
            onWebGLError={() => setWebglAvailable(false)}
          />
        ) : (
          <StaticWorldFallback
            selectedDistrict={selectedDistrict}
            onSelectDistrict={handleSelectDistrict}
            reason="WebGL unavailable — showing static world overview"
          />
        )}

        {introActive && mounted && webglAvailable && (
          <button
            type="button"
            onClick={() => setIntroActive(false)}
            className="zeus-translucent-surface fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-3 z-50 min-h-10 rounded-md border border-[#00BFA6]/60 px-3 py-2 font-mono text-[10px] tracking-[0.12em] text-[#E9EDE8] transition hover:bg-[#00BFA6] hover:text-[#080B0F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA6] sm:bottom-6 sm:right-6 sm:px-4 sm:text-xs"
          >
            SKIP INTRO
          </button>
        )}

        {/* Compact Settings Popover (Ambience + Quality) */}
        <div className={`fixed right-3 top-[4.75rem] z-30 sm:right-4 sm:top-20 ${selectedDistrict ? "hidden" : ""}`}>
          <button
            type="button"
            onClick={() => setShowSettings((prev) => !prev)}
            aria-expanded={showSettings}
            aria-label="Open environment settings"
            className="zeus-translucent-surface inline-flex items-center gap-2 rounded-lg border border-[#222D32] px-3 py-1.5 font-mono text-xs tracking-wider text-[#93A1A8] transition hover:-translate-y-0.5 hover:text-[#E9EDE8] active:translate-y-0"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#B69AE8]" />
            <span>SETTINGS</span>
          </button>

          {showSettings && (
            <div
              role="dialog"
              aria-label="Environment settings"
              className="mt-2 w-[min(14rem,calc(100vw-1.5rem))] rounded-lg border border-[#352B40] bg-[#15111D]/96 p-3.5 shadow-2xl backdrop-blur-md"
            >
              <div className="flex items-center justify-between border-b border-[#302044] pb-2">
                <span className="font-mono text-[11px] tracking-[0.12em] text-[#B69AE8]">
                  AMBIENCE
                </span>
                <button
                  type="button"
                  onClick={toggleAmbientSound}
                  aria-pressed={soundEnabled}
                  className="inline-flex items-center gap-1.5 rounded border border-[#302044] bg-[#201A2B] px-2.5 py-1 font-mono text-[11px] text-[#EEE8F5] transition hover:border-[#7952C7]"
                >
                  {soundEnabled ? (
                    <>
                      <Volume2 className="h-3.5 w-3.5 text-[#B69AE8]" />
                      <span>ON</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="h-3.5 w-3.5 text-[#746C7D]" />
                      <span>OFF</span>
                    </>
                  )}
                </button>
              </div>

              {webglAvailable && (
                <div className="mt-3">
                  <p className="font-mono text-[11px] tracking-[0.12em] text-[#B69AE8]">
                    QUALITY
                  </p>
                  <div
                    role="group"
                    aria-label="Graphics quality"
                    className="mt-2 grid grid-cols-3 gap-1 rounded border border-[#302044] bg-[#09080D] p-1 font-mono text-[11px]"
                  >
                    {(["low", "medium", "high"] as const).map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setQuality(level)}
                        aria-pressed={quality === level}
                        className={`rounded py-1 uppercase tracking-wider transition ${
                          quality === level
                            ? "bg-[#7952C7] text-[#EEE8F5]"
                            : "text-[#A79EAF] hover:text-[#EEE8F5]"
                        }`}
                      >
                        {level === "medium" ? "MED" : level}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Overview Left World Districts Sidebar */}
        {!selectedDistrict && (
          <aside
            aria-label="World Districts Legend"
            className="zeus-translucent-surface fixed left-4 top-24 z-30 hidden w-72 rounded-lg border border-[#222D32] p-4 shadow-xl lg:block"
          >
            <p className="mb-3 px-2 font-mono text-[13px] font-semibold tracking-[0.1em] text-[#7952C7]">
              WORLD DISTRICTS
            </p>
            <div className="space-y-1">
              {DISTRICTS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => handleSelectDistrict(d.id)}
                  onMouseEnter={() => setHoveredDistrict(d.id)}
                  onMouseLeave={() => setHoveredDistrict(null)}
                  className={`flex w-full items-center gap-3 rounded px-2.5 py-2 text-left font-sans text-[15px] transition ${
                    hoveredDistrict === d.id
                      ? "bg-[#7952C7]/15 text-[#EEE8F5]"
                      : "text-slate-200 hover:bg-white/5 hover:text-[#B69AE8]"
                  }`}
                >
                  <span className="text-[9px] text-[#B69AE8]">{d.code}</span>
                  <span className="truncate">{d.name}</span>
                </button>
              ))}
            </div>
          </aside>
        )}

        {selectedDistrict && (
          <button
            type="button"
            onClick={handleResetView}
            className="hud-pill fixed left-4 top-20 z-30 inline-flex items-center gap-2 rounded px-3 py-1.5 font-mono-hud text-[10px] tracking-[0.12em] text-[#eaf4ff] transition hover:border-[#B69AE8] hover:text-[#B69AE8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            WORLD OVERVIEW
          </button>
        )}

        {/* District 01: ZEUS Central (About) */}
        <ContentPanel
          open={selectedDistrict === "district-01"}
          code="01"
          title="ZEUS CENTRAL"
          side="left"
          onClose={handleResetView}
        >
          <AboutPanel />
        </ContentPanel>

        {/* District 02: Project District */}
        <ContentPanel
          open={selectedDistrict === "district-02"}
          code="02"
          title="PROJECT DISTRICT"
          onClose={handleResetView}
        >
          <ProjectPanel
            selectedProjectId={selectedProjectId}
            onSelectProject={setSelectedProjectId}
          />
        </ContentPanel>

        {/* District 03: Technology Workshop */}
        <ContentPanel
          open={selectedDistrict === "district-03"}
          code="03"
          title="TECHNOLOGY WORKSHOP"
          onClose={handleResetView}
        >
          <SkillsPanel />
        </ContentPanel>

        {/* District 04: Career Avenue */}
        <ContentPanel
          open={selectedDistrict === "district-04"}
          code="04"
          title="CAREER AVENUE"
          onClose={handleResetView}
        >
          <CareerPanel />
        </ContentPanel>

        {/* District 05: Achievement Hall */}
        <ContentPanel
          open={selectedDistrict === "district-05"}
          code="05"
          title="ACHIEVEMENT HALL"
          onClose={handleResetView}
        >
          <AchievementsPanel />
        </ContentPanel>

        {/* District 06: Research Observatory */}
        <ContentPanel
          open={selectedDistrict === "district-06"}
          code="06"
          title="RESEARCH OBSERVATORY"
          onClose={handleResetView}
        >
          <ResearchPanel copiedDoi={copiedDoi} onCopyDoi={copyDoi} />
        </ContentPanel>

        {/* District 07: Contact Port */}
        <ContentPanel
          open={selectedDistrict === "district-07"}
          code="07"
          title="CONTACT PORT"
          onClose={handleResetView}
        >
          <ContactPanel />
        </ContentPanel>

        {/* Mobile District Legend */}
        {showMobileLegend && (
          <div className="glass-panel fixed inset-x-3 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-50 max-h-[min(70dvh,34rem)] overflow-y-auto overscroll-contain rounded-xl p-3.5 lg:hidden sm:inset-x-4 sm:p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-mono-hud text-[10px] tracking-[0.16em] text-[#B69AE8]">
                WORLD DISTRICTS (01–07)
              </p>
              <button
                type="button"
                onClick={() => setShowMobileLegend(false)}
                aria-label="Close legend"
              >
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>
            <div className="grid gap-1.5">
              {DISTRICTS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => handleSelectDistrict(d.id)}
                  className="flex items-center justify-between rounded border border-white/10 bg-slate-900/70 px-3 py-2 text-left font-mono-hud text-[10px] text-[#eaf4ff] hover:border-[#B69AE8]"
                >
                  <span>
                    {d.code} {d.name}
                  </span>
                  <span className="text-[9px] text-slate-400">
                    {d.shortLabel}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Bottom-Left Breadcrumb */}
      <button
        type="button"
        onClick={() => setShowMobileLegend((v) => !v)}
        className={`hud-pill fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-3 z-40 max-w-[calc(100vw-1.5rem)] rounded-md px-3 py-2 text-left sm:bottom-4 sm:left-4 sm:max-w-none ${selectedDistrict ? "hidden" : ""}`}
      >
        <p className="max-w-[calc(100vw-3.75rem)] break-words font-mono-hud text-[9px] font-semibold leading-snug tracking-[0.06em] text-[#B69AE8] sm:max-w-none sm:text-[11px] sm:tracking-[0.08em]">
          {currentDistrict
            ? `WORLD DISTRICTS > DISTRICT ${currentDistrict.code} ${currentDistrict.name}`
            : "01–07 WORLD DISTRICTS"}
        </p>
        <p className="font-mono-hud text-[9px] tracking-[0.14em] text-slate-400">
          {"//"} MINIATURE WORLD PORTFOLIO
        </p>
      </button>

      {/* Bottom-Right Camera Controls */}
      <div className={`zeus-translucent-surface fixed bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] left-1/2 z-40 flex min-h-12 w-[calc(100vw-1.5rem)] max-w-md -translate-x-1/2 items-center justify-between gap-0.5 rounded-xl border border-[#222D32] px-2 py-2 font-mono text-xs ${selectedDistrict ? "hidden" : ""} sm:bottom-4 sm:left-auto sm:right-4 sm:w-auto sm:max-w-none sm:translate-x-0 sm:justify-start sm:gap-1.5 sm:rounded-md sm:px-3}`}>
        <button
          type="button"
          onClick={() =>
            setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))
          }
          aria-label="Zoom out"
          className="grid min-h-10 min-w-10 place-items-center rounded p-2 text-slate-200 hover:bg-white/10 hover:text-[#B69AE8]"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="min-w-[42px] text-center text-slate-400">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() =>
            setZoom((z) => Math.min(2.0, Number((z + 0.15).toFixed(2))))
          }
          aria-label="Zoom in"
          className="grid min-h-10 min-w-10 place-items-center rounded p-2 text-slate-200 hover:bg-white/10 hover:text-[#B69AE8]"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>

        <span className="mx-1 h-4 w-px bg-white/15" />

        <button
          type="button"
          onClick={handleResetView}
          className="inline-flex min-h-10 items-center gap-1 rounded px-2 py-1 text-slate-200 hover:bg-white/10 hover:text-[#B69AE8] sm:gap-1.5"
        >
          <RotateCcw className="h-3 w-3" />
          <span className="hidden sm:inline">RESET VIEW</span>
        </button>

        {selectedDistrict && (
          <button
            type="button"
            onClick={() => setOrbitFocus((v) => !v)}
            aria-pressed={orbitFocus}
            className={`inline-flex min-h-10 items-center gap-1 rounded px-2 py-1 transition sm:gap-1.5 ${
              orbitFocus
                ? "bg-[#B69AE8]/15 text-[#B69AE8]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Compass className="h-3 w-3" />
            <span className="hidden sm:inline">ORBIT</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setAutoRotate((v) => !v)}
          aria-pressed={autoRotate}
          className={`inline-flex min-h-10 items-center gap-1 rounded px-2 py-1 transition sm:gap-1.5 ${
            autoRotate
              ? "bg-[#B69AE8]/15 text-[#B69AE8]"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <RefreshCw className="h-3 w-3" />
          <span className="hidden sm:inline">AUTO-ROTATION</span>
        </button>
      </div>

      {/* Resume Fallback Modal */}
      {showResumeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowResumeModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Resume Summary"
            className="glass-panel w-full max-w-lg rounded-lg p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2 text-[#B69AE8]">
                <FileText className="h-5 w-5" />
                <h2 className="font-mono-hud text-xs font-semibold tracking-[0.14em]">
                  RESUME {"//"} {OWNER_PROFILE.name.toUpperCase()}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowResumeModal(false)}
                aria-label="Close resume dialog"
                className="rounded p-1 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-slate-200">
              {OWNER_PROFILE.biography}
            </p>
            <p className="mt-4 rounded border border-amber-400/35 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-300">
              PDF download becomes active once <code>public/resume.pdf</code> is added.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
