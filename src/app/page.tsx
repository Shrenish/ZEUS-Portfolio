"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Award,
  Check,
  Compass,
  Copy,
  ExternalLink,
  FileText,
  Minus,
  MousePointer2,
  PersonStanding,
  Plus,
  RefreshCw,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  ACHIEVEMENTS,
  DISTRICTS,
  OWNER_PROFILE,
  PUBLICATION,
} from "@/data/zeus-world";
import { useWorldSelection } from "@/hooks/useWorldSelection";
import { DistrictId, NavRoute, ProjectItem } from "@/types/zeus";
import { WorldNavigation } from "@/components/navigation/WorldNavigation";
import { ContentPanel } from "@/components/panels/ContentPanel";
import { ProjectPanel } from "@/components/panels/ProjectPanel";
import { CareerPanel } from "@/components/panels/CareerPanel";
import { SkillsPanel } from "@/components/panels/SkillsPanel";
import { ContactPanel } from "@/components/panels/ContactPanel";
import { StaticWorldFallback } from "@/components/world/StaticWorldFallback";
import type { MobileMoveDir } from "@/components/world/ExplorerMode";
import { createAmbientSoundscape } from "@/lib/ambientSoundscape";

const WorldScene = dynamic(
  () => import("@/components/world/WorldScene").then((m) => m.WorldScene),
  { ssr: false }
);

const ROUTE_TO_DISTRICT: Partial<Record<NavRoute, DistrictId>> = {
  ABOUT: "district-01",
  WORK: "district-02",
  STACK: "district-03",
  JOURNEY: "district-04",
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
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [copiedDoi, setCopiedDoi] = useState(false);
  const [quality, setQuality] = useState<"low" | "medium" | "high">("medium");
  const [explorationMode, setExplorationMode] = useState<"camera" | "character">("camera");
  const [nearbyDistrict, setNearbyDistrict] = useState<DistrictId | null>(null);
  const [mobileMove, setMobileMove] = useState<MobileMoveDir>(null);
  const [mobileJump, setMobileJump] = useState(false);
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
    const stop = createAmbientSoundscape();
    if (stop) {
      soundCleanupRef.current = stop;
      setSoundEnabled(true);
    }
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
    setActiveRoute((routeEntry?.[0] as NavRoute) ?? "WORLD");
  }

  function handleSelectRoute(route: NavRoute) {
    setActiveRoute(route);
    if (route === "HOME" || route === "WORLD") {
      handleResetView();
      return;
    }
    const target = ROUTE_TO_DISTRICT[route];
    if (target) handleSelectDistrict(target);
  }

  function handleResetView() {
    resetView();
    setExplorationMode("camera");
    setOrbitFocus(false);
    setZoom(1);
    setMobileMove(null);
    setMobileJump(false);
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
    <div className="relative h-screen w-screen overflow-hidden bg-[#050b14] text-[#eaf4ff]">
      <WorldNavigation
        activeRoute={activeRoute}
        onSelectRoute={handleSelectRoute}
        onResetView={handleResetView}
        onOpenResume={handleOpenResume}
        onToggleMobileLegend={() => setShowMobileLegend((v) => !v)}
      />

      <main className="relative h-full w-full overflow-hidden pt-16">
        {!mounted ? null : webglAvailable ? (
          <WorldScene
            selectedDistrict={selectedDistrict}
            hoveredDistrict={hoveredDistrict}
            selectedProjectId={selectedProjectId}
            zoom={zoom}
            autoRotate={autoRotate}
            orbitFocus={orbitFocus}
            resetSignal={resetSignal}
            quality={quality}
            explorationMode={explorationMode}
            mobileMove={mobileMove}
            mobileJump={mobileJump}
            onSelectDistrict={(id) => {
              setExplorationMode("camera");
              handleSelectDistrict(id);
            }}
            onSelectProject={(pId) => {
              setExplorationMode("camera");
              setSelectedProjectId(pId);
              handleSelectDistrict("district-02");
            }}
            onHoverDistrict={setHoveredDistrict}
            onZoomChange={setZoom}
            onNearbyChange={setNearbyDistrict}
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

        {/* Camera / Explorer Mode Switch */}
        {!selectedDistrict && webglAvailable && (
          <div className="hud-pill fixed right-4 top-20 z-30 flex items-center gap-1 rounded-lg p-1 font-mono-hud text-[10px]">
            <button
              type="button"
              onClick={() => setExplorationMode("camera")}
              aria-pressed={explorationMode === "camera"}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 transition ${
                explorationMode === "camera"
                  ? "bg-[#38e0ff]/15 text-[#38e0ff]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <MousePointer2 className="h-3.5 w-3.5" />
              CAMERA
            </button>
            <button
              type="button"
              onClick={() => {
                setAutoRotate(false);
                setExplorationMode("character");
              }}
              aria-pressed={explorationMode === "character"}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 transition ${
                explorationMode === "character"
                  ? "bg-[#38e0ff]/15 text-[#38e0ff]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <PersonStanding className="h-3.5 w-3.5" />
              EXPLORE
            </button>
          </div>
        )}

        {/* Opt-in Ambient Ocean & Wind Soundscape */}
        <button
          type="button"
          onClick={toggleAmbientSound}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? "Mute ambient ocean sound" : "Enable ambient ocean sound"}
          className="hud-pill fixed right-4 top-32 z-30 inline-flex items-center gap-2 rounded-lg px-3 py-1.5 font-mono-hud text-[10px] tracking-wider text-slate-300 transition hover:border-[#38e0ff] hover:text-[#38e0ff]"
        >
          {soundEnabled ? (
            <Volume2 className="h-3.5 w-3.5 text-[#38e0ff]" />
          ) : (
            <VolumeX className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">
            {soundEnabled ? "AMBIENCE ON" : "SOUND OFF"}
          </span>
        </button>

        {/* Graphics Quality Selector (LOW / MED / HIGH) */}
        {!selectedDistrict && webglAvailable && (
          <div
            role="group"
            aria-label="Graphics quality"
            className="hud-pill fixed right-4 top-44 z-30 hidden items-center gap-0.5 rounded-md p-1 font-mono-hud text-[9px] sm:flex"
          >
            {(["low", "medium", "high"] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setQuality(level)}
                aria-pressed={quality === level}
                className={`rounded px-1.5 py-0.5 uppercase tracking-wider transition ${
                  quality === level
                    ? "bg-[#38e0ff]/20 text-[#38e0ff]"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {level === "medium" ? "MED" : level}
              </button>
            ))}
          </div>
        )}

        {/* Explorer Proximity Indicator & Mobile Controls */}
        {explorationMode === "character" && !selectedDistrict && (
          <>
            {nearbyDistrict && (
              <button
                type="button"
                onClick={() => {
                  setExplorationMode("camera");
                  handleSelectDistrict(nearbyDistrict);
                }}
                className="hud-pill fixed bottom-24 left-1/2 z-40 -translate-x-1/2 rounded-md px-4 py-2 font-mono-hud text-[11px] text-[#38e0ff]"
              >
                PRESS E OR TAP TO OPEN{" "}
                {DISTRICTS.find((d) => d.id === nearbyDistrict)?.name}
              </button>
            )}

            <div className="fixed bottom-24 left-4 z-40 grid grid-cols-3 gap-1.5 md:hidden" aria-label="Touch movement controls">
              <span />
              <button
                type="button"
                aria-label="Move forward"
                className="hud-pill touch-none rounded-lg p-3 text-[#eaf4ff]"
                onPointerDown={(e) => { e.preventDefault(); setMobileMove("forward"); }}
                onPointerUp={() => setMobileMove(null)}
                onPointerCancel={() => setMobileMove(null)}
              >
                ↑
              </button>
              <span />
              <button
                type="button"
                aria-label="Turn left"
                className="hud-pill touch-none rounded-lg p-3 text-[#eaf4ff]"
                onPointerDown={(e) => { e.preventDefault(); setMobileMove("left"); }}
                onPointerUp={() => setMobileMove(null)}
                onPointerCancel={() => setMobileMove(null)}
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Move backward"
                className="hud-pill touch-none rounded-lg p-3 text-[#eaf4ff]"
                onPointerDown={(e) => { e.preventDefault(); setMobileMove("backward"); }}
                onPointerUp={() => setMobileMove(null)}
                onPointerCancel={() => setMobileMove(null)}
              >
                ↓
              </button>
              <button
                type="button"
                aria-label="Turn right"
                className="hud-pill touch-none rounded-lg p-3 text-[#eaf4ff]"
                onPointerDown={(e) => { e.preventDefault(); setMobileMove("right"); }}
                onPointerUp={() => setMobileMove(null)}
                onPointerCancel={() => setMobileMove(null)}
              >
                →
              </button>
            </div>

            <button
              type="button"
              aria-label="Jump"
              className="hud-pill fixed bottom-28 right-5 z-40 rounded-full px-5 py-4 font-mono-hud text-[10px] font-semibold text-[#38e0ff] md:hidden"
              onPointerDown={(e) => { e.preventDefault(); setMobileJump(true); }}
              onPointerUp={() => setMobileJump(false)}
              onPointerCancel={() => setMobileJump(false)}
            >
              JUMP
            </button>
          </>
        )}

        {/* Overview Left World Districts Sidebar */}
        {!selectedDistrict && (
          <aside
            aria-label="World Districts Legend"
            className="fixed left-4 top-24 z-30 hidden w-60 rounded-lg border border-cyan-400/25 bg-slate-950/65 p-3 backdrop-blur-md lg:block"
          >
            <p className="mb-2 px-2 font-mono-hud text-[9px] font-semibold tracking-[0.18em] text-[#38e0ff]">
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
                  className={`flex w-full items-center gap-2.5 rounded px-2.5 py-1.5 text-left font-mono-hud text-[10px] transition ${
                    hoveredDistrict === d.id
                      ? "bg-[#38e0ff]/15 text-[#38e0ff]"
                      : "text-slate-200 hover:bg-white/5 hover:text-[#38e0ff]"
                  }`}
                >
                  <span className="text-[9px] text-[#38e0ff]">{d.code}</span>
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
            className="hud-pill fixed left-4 top-20 z-30 inline-flex items-center gap-2 rounded px-3 py-1.5 font-mono-hud text-[10px] tracking-[0.12em] text-[#eaf4ff] transition hover:border-[#38e0ff] hover:text-[#38e0ff]"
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
          side="right"
          onClose={handleResetView}
        >
          <div className="flex items-center gap-4">
            <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded border border-cyan-400/35 bg-slate-900">
              <Image
                src={OWNER_PROFILE.profileImage}
                alt={`${OWNER_PROFILE.name} portrait placeholder`}
                fill
                className="object-cover"
              />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#eaf4ff]">
                {OWNER_PROFILE.name}
              </h3>
              <p className="mt-0.5 font-mono-hud text-[10px] text-[#38e0ff]">
                {OWNER_PROFILE.role}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                {OWNER_PROFILE.location}
              </p>
            </div>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-slate-200">
            {OWNER_PROFILE.biography}
          </p>
          <div className="mt-4">
            <p className="font-mono-hud text-[10px] tracking-[0.14em] text-[#38e0ff]">
              CORE FOCUS
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {OWNER_PROFILE.coreFocus.map((item) => (
                <span
                  key={item}
                  className="rounded border border-cyan-400/20 bg-slate-900/80 px-2 py-0.5 text-[11px]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
          <p className="mt-4 font-mono-hud text-[10px] text-slate-400">
            LANGUAGES: {OWNER_PROFILE.languages.join(" · ")}
          </p>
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
          <div className="grid grid-cols-2 gap-2.5">
            {ACHIEVEMENTS.stats.map((s) => (
              <div
                key={s.label}
                className="rounded border border-cyan-400/20 bg-slate-900/80 p-3 text-center"
              >
                <p className="font-mono-hud text-xl font-bold text-[#38e0ff]">
                  {s.value}
                </p>
                <p className="text-[11px] text-slate-400">{s.label}</p>
              </div>
            ))}
          </div>
          <p className="mt-5 font-mono-hud text-[10px] tracking-[0.14em] text-slate-400">
            NAMED CERTIFICATIONS
          </p>
          <ul className="mt-2.5 space-y-2">
            {ACHIEVEMENTS.certifications.map((c) => (
              <li
                key={c.title}
                className="flex items-start gap-2.5 rounded border border-white/10 bg-slate-900/70 p-2.5 text-xs"
              >
                <Award className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f5b95b]" />
                <div>
                  <p className="font-medium text-[#eaf4ff]">{c.title}</p>
                  <p className="font-mono-hud text-[10px] text-slate-400">
                    {c.issuer} · {c.year}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </ContentPanel>

        {/* District 06: Research Observatory */}
        <ContentPanel
          open={selectedDistrict === "district-06"}
          code="06"
          title="RESEARCH OBSERVATORY"
          onClose={handleResetView}
        >
          <h3 className="text-base font-bold leading-snug text-[#eaf4ff]">
            {PUBLICATION.title}
          </h3>
          <div className="mt-3 space-y-1 font-mono-hud text-[11px] text-slate-400">
            <p>{PUBLICATION.authors}</p>
            <p>{PUBLICATION.venue}</p>
            <p>{PUBLICATION.year}</p>
            <p>DOI: {PUBLICATION.doi}</p>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-slate-200">
            {PUBLICATION.abstractSummary}
          </p>
          <div className="mt-5 flex gap-3">
            {PUBLICATION.url && (
              <a
                href={PUBLICATION.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded bg-[#38e0ff] px-3 py-2 font-mono-hud text-[10px] font-semibold text-slate-950"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                READ PUBLICATION
              </a>
            )}
            <button
              type="button"
              onClick={copyDoi}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded border border-cyan-400/30 bg-slate-900 px-3 py-2 font-mono-hud text-[10px] text-[#eaf4ff]"
            >
              {copiedDoi ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#38e0ff]" />
                  COPIED
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  COPY DOI
                </>
              )}
            </button>
          </div>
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
          <div className="glass-panel fixed inset-x-4 bottom-20 z-50 rounded-lg p-4 lg:hidden">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-mono-hud text-[10px] tracking-[0.16em] text-[#38e0ff]">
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
                  className="flex items-center justify-between rounded border border-white/10 bg-slate-900/70 px-3 py-2 text-left font-mono-hud text-[10px] text-[#eaf4ff] hover:border-[#38e0ff]"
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
        className="hud-pill fixed bottom-4 left-4 z-40 rounded-md px-3.5 py-2 text-left"
      >
        <p className="font-mono-hud text-[11px] font-semibold tracking-[0.08em] text-[#38e0ff]">
          {currentDistrict
            ? `WORLD DISTRICTS > DISTRICT ${currentDistrict.code} ${currentDistrict.name}`
            : "01–07 WORLD DISTRICTS"}
        </p>
        <p className="font-mono-hud text-[9px] tracking-[0.14em] text-slate-400">
          {"//"} MINIATURE WORLD PORTFOLIO
        </p>
      </button>

      {/* Bottom-Right Camera Controls */}
      <div className="hud-pill fixed bottom-4 right-4 z-40 flex items-center gap-1 rounded-md px-2 py-1.5 font-mono-hud text-[10px]">
        <button
          type="button"
          onClick={() =>
            setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))
          }
          aria-label="Zoom out"
          className="rounded p-1 text-slate-200 hover:bg-white/10 hover:text-[#38e0ff]"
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
          className="rounded p-1 text-slate-200 hover:bg-white/10 hover:text-[#38e0ff]"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>

        <span className="mx-1 h-4 w-px bg-white/15" />

        <button
          type="button"
          onClick={handleResetView}
          className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-slate-200 hover:bg-white/10 hover:text-[#38e0ff]"
        >
          <RotateCcw className="h-3 w-3" />
          <span className="hidden sm:inline">RESET VIEW</span>
        </button>

        {selectedDistrict && (
          <button
            type="button"
            onClick={() => setOrbitFocus((v) => !v)}
            aria-pressed={orbitFocus}
            className={`inline-flex items-center gap-1.5 rounded px-2 py-1 transition ${
              orbitFocus
                ? "bg-[#38e0ff]/15 text-[#38e0ff]"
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
          className={`inline-flex items-center gap-1.5 rounded px-2 py-1 transition ${
            autoRotate
              ? "bg-[#38e0ff]/15 text-[#38e0ff]"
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
              <div className="flex items-center gap-2 text-[#38e0ff]">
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
