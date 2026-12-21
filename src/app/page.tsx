"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  Compass,
  Copy,
  ExternalLink,
  FileText,
  Github,
  Layers,
  Linkedin,
  Mail,
  MousePointer2,
  PersonStanding,
  Box as BoxIcon,
  Volume2,
  VolumeX,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
  Send,
  X,
} from "lucide-react";
import { PROFILE } from "@/data/profile";
import { DISTRICTS, type DistrictId } from "@/data/districts";
import { PROJECTS } from "@/data/projects";
import { SKILL_GROUPS } from "@/data/skills";
import { EXPERIENCES } from "@/data/experience";
import { EDUCATION } from "@/data/education";
import {
  ACHIEVEMENT_STATS,
  NAMED_CERTIFICATIONS,
} from "@/data/achievements";
import { PUBLICATION } from "@/data/publications";
import { createAmbientSoundscape } from "@/lib/ambientSoundscape";
import DioramaWorldView from "@/components/world/DioramaWorldView";
import WorldMiniMap from "@/components/world/WorldMiniMap";

const ZeusWorldScene = dynamic(() => import("@/components/world/ZeusWorldScene"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 grid place-items-center bg-[#071321]">
      <div className="text-center">
        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-[#51ddf2]/25 border-t-[#51ddf2]" />
        <p className="font-mono-hud text-[10px] tracking-[0.22em] text-[#51ddf2]">INITIALIZING ZEUS WORLD</p>
        <p className="mt-1 text-xs text-[#9aabb9]">Preparing the seven districts</p>
      </div>
    </div>
  ),
});

export default function ZeusWorldPage() {
  const [activeDistrict, setActiveDistrict] = useState<DistrictId | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState(PROJECTS[0].id);
  const [journeyTab, setJourneyTab] = useState<"career" | "achievements">(
    "career"
  );
  const [hoveredDistrict, setHoveredDistrict] = useState<DistrictId | null>(
    null
  );
  const [zoom, setZoom] = useState(1);
  const [autoRotate, setAutoRotate] = useState(true);
  const [orbitFocus, setOrbitFocus] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedDoi, setCopiedDoi] = useState(false);
  const [showLegend, setShowLegend] = useState(false);
  const [worldEngine, setWorldEngine] = useState<"3d" | "2d">("3d");
  const [mounted, setMounted] = useState(false);
  const [quality, setQuality] = useState<"low" | "medium" | "high">("medium");
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [resumeExists, setResumeExists] = useState<boolean | null>(null);
  const [explorationMode, setExplorationMode] = useState<"camera" | "character">("camera");
  const [mobileMove, setMobileMove] = useState<"forward" | "backward" | "left" | "right" | null>(null);
  const [mobileJump, setMobileJump] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const soundCleanupRef = useRef<(() => void) | null>(null);
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [contactStatus, setContactStatus] = useState<{
    type: "error" | "info";
    message: string;
  } | null>(null);
  const [submittingContact, setSubmittingContact] = useState(false);

  const currentDistrict = DISTRICTS.find((d) => d.id === activeDistrict) ?? null;
  const activeProject =
    PROJECTS.find((p) => p.id === selectedProjectId) ?? PROJECTS[0];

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
        if (!gl) {
          setWebglAvailable(false);
          setWorldEngine("2d");
        }
      } catch {
        setWebglAvailable(false);
        setWorldEngine("2d");
      }

      if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
        setAutoRotate(false);
      }
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(id);
    };
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setShowResumeModal(false);
        setActiveDistrict(null);
        setOrbitFocus(false);
        setZoom(1);
        setShowLegend(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function selectDistrict(id: DistrictId) {
    setActiveDistrict(id);
    setAutoRotate(false);
    setOrbitFocus(false);
    setShowLegend(false);
    // Adaptive safe-frame: keep full island visible by default when a drawer opens
    setZoom(1.04);
    if (id === "career") setJourneyTab("career");
    if (id === "achievements") setJourneyTab("achievements");
  }

  function resetView() {
    setExplorationMode("camera");
    setActiveDistrict(null);
    setOrbitFocus(false);
    setZoom(1);
    setMobileMove(null);
    setMobileJump(false);
    setResetSignal((n) => n + 1);
  }

  function switchWorldEngine(next: "3d" | "2d") {
    if (next === "3d" && !webglAvailable) return;
    setWorldEngine(next);
    setExplorationMode("camera");
    setOrbitFocus(false);
    setMobileMove(null);
    setMobileJump(false);
  }

  async function openResume() {
    if (resumeExists === true) {
      window.open(PROFILE.resumePdfPath, "_blank", "noopener,noreferrer");
      return;
    }
    try {
      const res = await fetch(PROFILE.resumePdfPath, { method: "HEAD" });
      if (res.ok) {
        setResumeExists(true);
        window.open(PROFILE.resumePdfPath, "_blank", "noopener,noreferrer");
        return;
      }
    } catch {
      // Fallback to formatted CV summary modal if PDF asset is not uploaded yet
    }
    setResumeExists(false);
    setShowResumeModal(true);
  }

  function changeExplorationMode(mode: "camera" | "character") {
    setActiveDistrict(null);
    setOrbitFocus(false);
    setShowLegend(false);
    setMobileMove(null);
    setMobileJump(false);
    setZoom(1);
    setAutoRotate(mode === "camera");
    setExplorationMode(mode);
  }

  function interactFromExplorer(id: DistrictId) {
    setExplorationMode("camera");
    selectDistrict(id);
  }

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
    return () => {
      soundCleanupRef.current?.();
      soundCleanupRef.current = null;
    };
  }, []);

  function toggleOrbitFocus() {
    if (!currentDistrict) return;
    const next = !orbitFocus;
    setOrbitFocus(next);
    setAutoRotate(false);
    setZoom(next ? 1.75 : 1.04);
  }

  function copyValue(value: string, setter: (v: boolean) => void) {
    navigator.clipboard?.writeText(value);
    setter(true);
    setTimeout(() => setter(false), 1800);
  }

  async function handleContactSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setContactStatus(null);
    const trimmedName = contactForm.name.replace(/[\r\n]/g, " ").trim();
    const trimmedEmail = contactForm.email.replace(/[\r\n]/g, "").trim();
    const trimmedMessage = contactForm.message.trim();

    if (trimmedName.length < 2 || trimmedMessage.length < 10) {
      setContactStatus({
        type: "error",
        message: "Please enter your name (2+ chars) and a message (10+ chars).",
      });
      return;
    }

    setSubmittingContact(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          message: trimmedMessage,
        }),
      });
      const payload = (await response.json()) as {
        error?: string;
        fallback?: string;
      };

      if (response.status === 422 || response.status === 429 || response.status === 400) {
        setContactStatus({
          type: "error",
          message: payload.error ?? "Please verify the form fields and try again.",
        });
        return;
      }

      if (payload.fallback === "mailto" || response.status === 501) {
        setContactStatus({
          type: "info",
          message:
            "Server email delivery is not configured yet — opening your email client.",
        });
        const subject = encodeURIComponent(
          `ZEUS Portfolio Inquiry from ${trimmedName}`
        );
        const body = encodeURIComponent(
          `${trimmedMessage}\n\n— ${trimmedName} (${trimmedEmail})`
        );
        window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
      }
    } catch {
      setContactStatus({
        type: "info",
        message: "Opening your email client as fallback.",
      });
      const subject = encodeURIComponent(
        `ZEUS Portfolio Inquiry from ${trimmedName}`
      );
      const body = encodeURIComponent(
        `${trimmedMessage}\n\n— ${trimmedName} (${trimmedEmail})`
      );
      window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    } finally {
      setSubmittingContact(false);
    }
  }

  const activeNav = !activeDistrict
    ? "WORLD"
    : activeDistrict === "central"
    ? "ABOUT"
    : activeDistrict === "projects"
    ? "WORK"
    : activeDistrict === "workshop"
    ? "STACK"
    : activeDistrict === "career" || activeDistrict === "achievements"
    ? "JOURNEY"
    : activeDistrict === "contact"
    ? "CONTACT"
    : "WORLD";

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#080e18] text-[#e9f0f5]">
      {/* 4.1 PERSISTENT TOP NAVIGATION */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-[rgba(104,174,205,0.22)] bg-[#080e18]/85 backdrop-blur-md">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={resetView}
              className="flex items-center gap-2 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#51ddf2]"
              aria-label="Return to ZEUS full world overview"
            >
              <span className="text-lg font-bold tracking-[0.16em] text-[#51ddf2]">
                {PROFILE.brand}
              </span>
              <span className="hidden text-[#677c8d] sm:inline">{"//"}</span>
            </button>
            <div className="hidden truncate md:block">
              <p className="font-mono-hud text-[11px] font-medium tracking-[0.1em] text-[#e9f0f5]">
                {PROFILE.name}
              </p>
              <p className="font-mono-hud text-[10px] tracking-[0.08em] text-[#9aabb9]">
                {PROFILE.role}
              </p>
            </div>
          </div>

          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-2 sm:gap-4"
          >
            <div className="hidden items-center gap-5 font-mono-hud text-[11px] tracking-[0.12em] text-[#9aabb9] lg:flex">
              <button
                onClick={resetView}
                className="transition hover:text-[#51ddf2]"
              >
                HOME
              </button>
              <button
                onClick={resetView}
                className={`border-b-2 pb-1 transition ${
                  activeNav === "WORLD"
                    ? "border-[#51ddf2] text-[#51ddf2]"
                    : "border-transparent hover:text-[#51ddf2]"
                }`}
              >
                WORLD
              </button>
              <button
                onClick={() => selectDistrict("projects")}
                className={`border-b-2 pb-1 transition ${
                  activeNav === "WORK"
                    ? "border-[#51ddf2] text-[#51ddf2]"
                    : "border-transparent hover:text-[#51ddf2]"
                }`}
              >
                WORK
              </button>
              <button
                onClick={() => selectDistrict("central")}
                className={`border-b-2 pb-1 transition ${
                  activeNav === "ABOUT"
                    ? "border-[#51ddf2] text-[#51ddf2]"
                    : "border-transparent hover:text-[#51ddf2]"
                }`}
              >
                ABOUT
              </button>
              <button
                onClick={() => selectDistrict("workshop")}
                className={`border-b-2 pb-1 transition ${
                  activeNav === "STACK"
                    ? "border-[#51ddf2] text-[#51ddf2]"
                    : "border-transparent hover:text-[#51ddf2]"
                }`}
              >
                STACK
              </button>
              <button
                onClick={() => selectDistrict("career")}
                className={`border-b-2 pb-1 transition ${
                  activeNav === "JOURNEY"
                    ? "border-[#51ddf2] text-[#51ddf2]"
                    : "border-transparent hover:text-[#51ddf2]"
                }`}
              >
                JOURNEY
              </button>
              <button
                onClick={() => selectDistrict("contact")}
                className={`border-b-2 pb-1 transition ${
                  activeNav === "CONTACT"
                    ? "border-[#51ddf2] text-[#51ddf2]"
                    : "border-transparent hover:text-[#51ddf2]"
                }`}
              >
                CONTACT
              </button>
            </div>

            <button
              onClick={() => setShowLegend((v) => !v)}
              className="rounded border border-[rgba(104,174,205,0.3)] px-2.5 py-1.5 font-mono-hud text-[10px] tracking-wider text-[#e9f0f5] transition hover:border-[#51ddf2] hover:text-[#51ddf2] lg:hidden"
            >
              DISTRICTS
            </button>

            <button
              type="button"
              onClick={openResume}
              className="rounded border border-[#51ddf2]/65 bg-[#51ddf2]/10 px-3.5 py-1.5 font-mono-hud text-[11px] font-medium tracking-[0.14em] text-[#51ddf2] transition hover:bg-[#51ddf2] hover:text-[#080e18]"
            >
              RESUME
            </button>
          </nav>
        </div>
      </header>

      {/* PERSISTENT MINIATURE WORLD CANVAS */}
      <main
        className="relative h-full w-full overflow-hidden pt-16"
        onClick={(e) => {
          if (e.target === e.currentTarget && activeDistrict) resetView();
        }}
      >
        <div className="absolute inset-x-0 top-16 bottom-0 z-0">
          {!mounted ? null : worldEngine === "3d" && webglAvailable ? (
            <ZeusWorldScene
              activeDistrict={activeDistrict}
              hoveredDistrict={hoveredDistrict}
              zoom={zoom}
              autoRotate={autoRotate}
              orbitFocus={orbitFocus}
              explorationMode={explorationMode}
              mobileMove={mobileMove}
              mobileJump={mobileJump}
              selectedProjectId={selectedProjectId}
              resetSignal={resetSignal}
              quality={quality}
              onZoomChange={setZoom}
              onSelectDistrict={(id) => {
                if (explorationMode === "character") setExplorationMode("camera");
                selectDistrict(id);
              }}
              onSelectProject={(id) => {
                setSelectedProjectId(id);
                setExplorationMode("camera");
                selectDistrict("projects");
              }}
              onHoverDistrict={setHoveredDistrict}
              onInteract={interactFromExplorer}
              onWebGLError={() => {
                setWebglAvailable(false);
                setWorldEngine("2d");
              }}
            />
          ) : (
            <DioramaWorldView
              activeDistrict={activeDistrict}
              hoveredDistrict={hoveredDistrict}
              zoom={zoom}
              autoRotate={autoRotate}
              orbitFocus={orbitFocus}
              onSelectDistrict={selectDistrict}
              onHoverDistrict={setHoveredDistrict}
              onBackgroundClick={resetView}
            />
          )}
        </div>

        {/* WORLD ENGINE & CAMERA / EXPLORE MODE BAR */}
        {!activeDistrict && (
          <div className="hud-pill fixed left-4 top-20 z-30 flex flex-wrap items-center gap-1 rounded-lg p-1.5">
            {worldEngine === "3d" && (
              <>
                <button
                  type="button"
                  onClick={() => changeExplorationMode("camera")}
                  aria-pressed={explorationMode === "camera"}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 font-mono-hud text-[10px] tracking-wider transition ${explorationMode === "camera" ? "bg-[#51ddf2]/15 text-[#51ddf2]" : "text-[#9aabb9] hover:text-[#e9f0f5]"}`}
                >
                  <MousePointer2 className="h-3.5 w-3.5" />
                  CAMERA
                </button>
                <button
                  type="button"
                  onClick={() => changeExplorationMode("character")}
                  aria-pressed={explorationMode === "character"}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 font-mono-hud text-[10px] tracking-wider transition ${explorationMode === "character" ? "bg-[#51ddf2]/15 text-[#51ddf2]" : "text-[#9aabb9] hover:text-[#e9f0f5]"}`}
                >
                  <PersonStanding className="h-3.5 w-3.5" />
                  EXPLORE
                </button>
                <span className="mx-0.5 h-4 w-px bg-white/15" />
              </>
            )}

            <button
              type="button"
              disabled={!webglAvailable}
              onClick={() => switchWorldEngine("3d")}
              aria-pressed={worldEngine === "3d"}
              title={webglAvailable ? "Interactive 3D architectural world" : "WebGL unavailable on this device"}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 font-mono-hud text-[10px] tracking-wider transition ${worldEngine === "3d" ? "bg-[#51ddf2]/15 text-[#51ddf2]" : "text-[#9aabb9] hover:text-[#e9f0f5] disabled:opacity-40"}`}
            >
              <BoxIcon className="h-3.5 w-3.5" />
              3D
            </button>
            <button
              type="button"
              onClick={() => switchWorldEngine("2d")}
              aria-pressed={worldEngine === "2d"}
              title="Architectural diorama overview"
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 font-mono-hud text-[10px] tracking-wider transition ${worldEngine === "2d" ? "bg-[#51ddf2]/15 text-[#51ddf2]" : "text-[#9aabb9] hover:text-[#e9f0f5]"}`}
            >
              <Layers className="h-3.5 w-3.5" />
              2D
            </button>
          </div>
        )}

        {/* OPT-IN AMBIENT OCEAN AND WIND */}
        <button
          type="button"
          onClick={toggleAmbientSound}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? "Mute ambient ocean sound" : "Enable ambient ocean sound"}
          title={soundEnabled ? "Mute ambient sound" : "Enable ambient sound"}
          className="hud-pill fixed right-4 top-20 z-30 inline-flex items-center gap-2 rounded-lg px-3 py-2 font-mono-hud text-[10px] tracking-wider text-[#9aabb9] transition hover:border-[#51ddf2] hover:text-[#51ddf2]"
        >
          {soundEnabled ? <Volume2 className="h-3.5 w-3.5 text-[#51ddf2]" /> : <VolumeX className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">{soundEnabled ? "AMBIENCE ON" : "SOUND OFF"}</span>
        </button>

        {explorationMode === "character" && (
          <>
            <div className="hud-pill fixed bottom-24 left-4 z-40 hidden rounded-lg px-3 py-2 font-mono-hud text-[10px] tracking-wider text-[#9aabb9] md:block">
              <span className="text-[#51ddf2]">W A S D</span> MOVE
              <span className="mx-2 text-white/20">/</span>
              <span className="text-[#51ddf2]">SHIFT</span> SPRINT
              <span className="mx-2 text-white/20">/</span>
              <span className="text-[#51ddf2]">SPACE</span> JUMP
              <span className="mx-2 text-white/20">/</span>
              <span className="text-[#51ddf2]">E</span> INTERACT
            </div>

            <div className="fixed bottom-24 left-4 z-40 grid grid-cols-3 gap-1.5 md:hidden" aria-label="Touch movement controls">
              <span />
              <button type="button" aria-label="Move forward" className="hud-pill touch-none rounded-lg p-3 text-[#e9f0f5] active:border-[#51ddf2] active:text-[#51ddf2]"
                onPointerDown={(event) => { event.preventDefault(); setMobileMove("forward"); }}
                onPointerUp={() => setMobileMove(null)} onPointerCancel={() => setMobileMove(null)} onPointerLeave={() => setMobileMove(null)}>
                ↑
              </button>
              <span />
              <button type="button" aria-label="Turn left" className="hud-pill touch-none rounded-lg p-3 text-[#e9f0f5] active:border-[#51ddf2] active:text-[#51ddf2]"
                onPointerDown={(event) => { event.preventDefault(); setMobileMove("left"); }}
                onPointerUp={() => setMobileMove(null)} onPointerCancel={() => setMobileMove(null)} onPointerLeave={() => setMobileMove(null)}>
                ←
              </button>
              <button type="button" aria-label="Move backward" className="hud-pill touch-none rounded-lg p-3 text-[#e9f0f5] active:border-[#51ddf2] active:text-[#51ddf2]"
                onPointerDown={(event) => { event.preventDefault(); setMobileMove("backward"); }}
                onPointerUp={() => setMobileMove(null)} onPointerCancel={() => setMobileMove(null)} onPointerLeave={() => setMobileMove(null)}>
                ↓
              </button>
              <button type="button" aria-label="Turn right" className="hud-pill touch-none rounded-lg p-3 text-[#e9f0f5] active:border-[#51ddf2] active:text-[#51ddf2]"
                onPointerDown={(event) => { event.preventDefault(); setMobileMove("right"); }}
                onPointerUp={() => setMobileMove(null)} onPointerCancel={() => setMobileMove(null)} onPointerLeave={() => setMobileMove(null)}>
                →
              </button>
            </div>
            
            <button
              type="button"
              aria-label="Jump"
              className="hud-pill fixed bottom-28 right-5 z-40 rounded-full px-5 py-4 font-mono-hud text-[10px] font-semibold tracking-wider text-[#51ddf2] active:scale-95 md:hidden"
              onPointerDown={(event) => { event.preventDefault(); setMobileJump(true); }}
              onPointerUp={() => setMobileJump(false)}
              onPointerCancel={() => setMobileJump(false)}
              onPointerLeave={() => setMobileJump(false)}
            >
              JUMP
            </button>

          </>
        )}

        {/* HOVER STATUS CHIP (District 02 contextual preview) */}
        {hoveredDistrict && !activeDistrict && (
          <div className="hud-pill pointer-events-none fixed left-1/2 top-20 z-30 -translate-x-1/2 rounded px-3.5 py-1.5 font-mono-hud text-[10px] tracking-[0.14em] text-[#e9f0f5]">
            <span className="text-[#51ddf2]">HOVERING: </span>
            {DISTRICTS.find((d) => d.id === hoveredDistrict)?.label}
          </div>
        )}

        {/* HERO EDITORIAL HEADLINE (MATCHING VISION REFERENCE) */}
        {!activeDistrict && (
          <div className="pointer-events-none fixed left-6 top-36 z-20 hidden max-w-xs border-l-2 border-[#35d7ff]/55 pl-4 md:block">
            <h1 className="text-3xl font-light leading-[1.12] tracking-tight text-[#e6edf5] lg:text-4xl">
              Explore My
              <span className="mt-0.5 block font-normal">
                Digital <span className="text-[#f3b76a]">Universe</span>
              </span>
            </h1>
            <p className="mt-3 text-xs leading-relaxed text-[#9aabb9]">
              A 7-District Portfolio World of Innovation, Code &amp; Creativity
            </p>
          </div>
        )}

        {/* TRANSLUCENT LEFT WORLD DISTRICTS SIDEBAR */}
        {!activeDistrict && (
          <aside
            aria-label="World Districts Legend"
            className="fixed left-4 top-[17.5rem] z-30 hidden w-56 rounded-lg border border-cyan-400/25 bg-slate-950/65 p-2.5 backdrop-blur-md lg:block"
          >
            <p className="mb-2 px-2 font-mono-hud text-[9px] font-semibold tracking-[0.18em] text-[#35d7ff]">
              WORLD DISTRICTS
            </p>
            <div className="space-y-1">
              {DISTRICTS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => selectDistrict(d.id)}
                  onMouseEnter={() => setHoveredDistrict(d.id)}
                  onMouseLeave={() => setHoveredDistrict(null)}
                  className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left font-mono-hud text-[10px] transition ${
                    hoveredDistrict === d.id
                      ? "bg-[#35d7ff]/15 text-[#35d7ff]"
                      : "text-[#e6edf5]/85 hover:bg-white/5 hover:text-[#35d7ff]"
                  }`}
                >
                  <span className="text-[9px] text-[#35d7ff]">{d.code}</span>
                  <span className="truncate">{d.label}</span>
                </button>
              ))}
            </div>
          </aside>
        )}

        {/* INTERACTIVE ISLAND MINI-MAP */}
        {!activeDistrict && (
          <WorldMiniMap
            activeDistrict={activeDistrict}
            onSelectDistrict={selectDistrict}
          />
        )}

        {/* GRAPHICS QUALITY TOGGLE (3D MODE) */}
        {!activeDistrict && worldEngine === "3d" && (
          <div className="hud-pill fixed right-4 top-[17.5rem] z-30 hidden items-center gap-0.5 rounded-md p-1 font-mono-hud text-[9px] sm:flex">
            {(["low", "medium", "high"] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setQuality(level)}
                aria-pressed={quality === level}
                className={`rounded px-1.5 py-0.5 uppercase tracking-wider transition ${
                  quality === level
                    ? "bg-[#51ddf2]/20 text-[#51ddf2]"
                    : "text-[#8fa6bd] hover:text-[#e9f0f5]"
                }`}
              >
                {level === "medium" ? "MED" : level}
              </button>
            ))}
          </div>
        )}

        {/* BACK TO WORLD VIEW */}
        {activeDistrict && (
          <button
            onClick={resetView}
            className="hud-pill fixed left-4 top-20 z-40 inline-flex items-center gap-2 rounded px-3 py-1.5 font-mono-hud text-[10px] tracking-[0.12em] text-[#e9f0f5] transition hover:border-[#51ddf2] hover:text-[#51ddf2]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            WORLD OVERVIEW
          </button>
        )}

        {/* 06. DISTRICT 01 — ZEUS CENTRAL (RIGHT DRAWER) */}
        {activeDistrict === "central" && (
          <aside
            aria-label="About Shrenish Saravanan"
            className="glass-panel fixed bottom-20 right-4 top-20 z-40 w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-lg p-6"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono-hud text-[10px] tracking-[0.18em] text-[#51ddf2]">
                  01 // ZEUS CENTRAL
                </p>
                <h2 className="mt-1 text-base font-semibold tracking-wide text-[#e9f0f5]">
                  ABOUT THE DEVELOPER
                </h2>
              </div>
              <button
                onClick={resetView}
                aria-label="Close panel"
                className="rounded p-1 text-[#9aabb9] transition hover:bg-white/10 hover:text-[#e9f0f5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Mandatory Replaceable Profile Image Placeholder */}
            <div className="mt-4 flex items-center gap-4">
              <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded border border-[#51ddf2]/35 bg-[#101e2d]">
                <Image
                  src={PROFILE.profileImage}
                  alt={`${PROFILE.name} portrait placeholder`}
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="text-sm font-bold tracking-wide text-[#e9f0f5]">
                  {PROFILE.name}
                </h3>
                <p className="mt-0.5 font-mono-hud text-[10px] text-[#51ddf2]">
                  {PROFILE.role}
                </p>
                <p className="mt-1.5 text-[11px] text-[#9aabb9]">
                  {PROFILE.location}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4 text-xs leading-relaxed">
              <div>
                <p className="font-mono-hud text-[10px] tracking-[0.14em] text-[#51ddf2]">
                  BIOGRAPHY
                </p>
                <p className="mt-1 text-[#e9f0f5]/90">{PROFILE.biography}</p>
              </div>

              <div>
                <p className="font-mono-hud text-[10px] tracking-[0.14em] text-[#51ddf2]">
                  EDUCATION
                </p>
                <p className="mt-1 font-medium text-[#e9f0f5]">
                  {EDUCATION.degree}
                </p>
                <p className="text-[#9aabb9]">
                  {EDUCATION.institution}, {EDUCATION.location} ·{" "}
                  {EDUCATION.period}
                </p>
              </div>

              <div>
                <p className="font-mono-hud text-[10px] tracking-[0.14em] text-[#51ddf2]">
                  CORE FOCUS
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {PROFILE.coreFocus.map((item) => (
                    <span
                      key={item}
                      className="rounded border border-[rgba(104,174,205,0.22)] bg-[#101e2d] px-2 py-0.5 text-[11px] text-[#e9f0f5]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="font-mono-hud text-[10px] tracking-[0.14em] text-[#51ddf2]">
                  LANGUAGES
                </p>
                <p className="mt-1 text-[#9aabb9]">
                  {PROFILE.languages.join(" · ")}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={openResume}
                className="flex w-full items-center justify-center gap-2 rounded bg-[#51ddf2] py-2.5 font-mono-hud text-xs font-semibold tracking-[0.12em] text-[#080e18] transition hover:bg-[#7ce8f8]"
              >
                <FileText className="h-3.5 w-3.5" />
                VIEW RESUME
              </button>
              <button
                onClick={() => selectDistrict("contact")}
                className="w-full rounded border border-[rgba(104,174,205,0.3)] bg-[#101e2d] py-2.5 font-mono-hud text-xs tracking-[0.12em] text-[#e9f0f5] transition hover:border-[#51ddf2]"
              >
                GET IN TOUCH
              </button>
            </div>
          </aside>
        )}

        {/* 07. DISTRICT 02 — PROJECT INSPECTOR (LEFT DRAWER) */}
        {activeDistrict === "projects" && (
          <aside
            aria-label="Project Inspector"
            className="glass-panel fixed bottom-20 left-4 top-28 z-40 w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-lg p-6"
          >
            <div className="flex items-start justify-between">
              <p className="font-mono-hud text-[10px] tracking-[0.18em] text-[#51ddf2]">
                DISTRICT 02 // PROJECT INSPECTOR
              </p>
              <button
                onClick={resetView}
                aria-label="Close panel"
                className="rounded p-1 text-[#9aabb9] transition hover:bg-white/10 hover:text-[#e9f0f5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {PROJECTS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelectedProjectId(p.id)}
                  className={`rounded border px-2.5 py-1 font-mono-hud text-[10px] tracking-wider transition ${
                    p.id === activeProject.id
                      ? "border-[#51ddf2] bg-[#51ddf2]/15 text-[#51ddf2]"
                      : "border-[rgba(104,174,205,0.2)] bg-[#101e2d] text-[#9aabb9] hover:text-[#e9f0f5]"
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>

            <h2 className="mt-5 text-2xl font-bold tracking-wide text-[#51ddf2]">
              {activeProject.name}
            </h2>
            <p className="mt-0.5 text-sm font-medium text-[#e9f0f5]">
              {activeProject.subtitle}
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[#9aabb9]">
              {activeProject.description}
            </p>
            {activeProject.note && (
              <p className="mt-2 rounded border border-[#e5a85f]/30 bg-[#e5a85f]/10 p-2.5 text-[11px] leading-relaxed text-[#e5a85f]">
                {activeProject.note}
              </p>
            )}

            <div className="mt-5">
              <p className="font-mono-hud text-[10px] tracking-[0.14em] text-[#677c8d]">
                TECHNOLOGIES
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {activeProject.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded border border-[rgba(104,174,205,0.22)] bg-[#101e2d] px-2.5 py-0.5 text-[11px] text-[#e9f0f5]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <p className="font-mono-hud text-[10px] tracking-[0.14em] text-[#677c8d]">
                KEY FEATURES
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-[#e9f0f5]/90">
                {activeProject.features.map((feature) => (
                  <li key={feature} className="flex gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#51ddf2]" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {activeProject.githubUrl && (
                <a
                  href={activeProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded border border-[rgba(104,174,205,0.3)] bg-[#101e2d] px-3 py-2 font-mono-hud text-[10px] tracking-wider text-[#e9f0f5] transition hover:border-[#51ddf2]"
                >
                  <Github className="h-3.5 w-3.5" />
                  GITHUB REPOSITORY
                </a>
              )}
              <button
                onClick={resetView}
                className="inline-flex items-center justify-center gap-1.5 rounded bg-[#51ddf2] px-4 py-2 font-mono-hud text-[10px] font-semibold tracking-wider text-[#080e18] transition hover:bg-[#7ce8f8]"
              >
                CLOSE PANEL
              </button>
            </div>
          </aside>
        )}

        {/* 08. DISTRICT 03 — TECHNOLOGY WORKSHOP */}
        {activeDistrict === "workshop" && (
          <aside
            aria-label="Technology Workshop Skills"
            className="glass-panel fixed bottom-20 left-4 top-28 z-40 w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-lg p-6"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono-hud text-[10px] tracking-[0.18em] text-[#51ddf2]">
                  DISTRICT 03 //
                </p>
                <h2 className="mt-0.5 text-lg font-bold tracking-wide text-[#e9f0f5]">
                  TECHNOLOGY WORKSHOP
                </h2>
              </div>
              <button
                onClick={resetView}
                aria-label="Close panel"
                className="rounded p-1 text-[#9aabb9] transition hover:bg-white/10 hover:text-[#e9f0f5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {SKILL_GROUPS.map((group) => (
                <div
                  key={group.category}
                  className="rounded border border-[rgba(104,174,205,0.2)] bg-[#101e2d]/80 p-3.5"
                >
                  <p className="font-mono-hud text-[10px] font-semibold tracking-[0.14em] text-[#51ddf2]">
                    {group.category}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="rounded border border-white/10 bg-[#080e18]/70 px-2 py-0.5 text-[11px] text-[#e9f0f5]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        )}

        {/* 09 & 10. DISTRICT 04 & 05 — CAREER AVENUE & ACHIEVEMENT HALL */}
        {(activeDistrict === "career" || activeDistrict === "achievements") && (
          <aside
            aria-label="Career and Achievements"
            className="glass-panel fixed bottom-20 left-4 top-28 z-40 w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-lg p-6"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono-hud text-[10px] tracking-[0.18em] text-[#51ddf2]">
                  {journeyTab === "career"
                    ? "DISTRICT 04 // CAREER AVENUE"
                    : "DISTRICT 05 // ACHIEVEMENT HALL"}
                </p>
                <h2 className="mt-0.5 text-lg font-bold tracking-wide text-[#e9f0f5]">
                  {journeyTab === "career"
                    ? "EXPERIENCE & EDUCATION"
                    : "ACHIEVEMENTS & CERTIFICATIONS"}
                </h2>
              </div>
              <button
                onClick={resetView}
                aria-label="Close panel"
                className="rounded p-1 text-[#9aabb9] transition hover:bg-white/10 hover:text-[#e9f0f5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 border-b border-[rgba(104,174,205,0.2)] font-mono-hud text-[10px] tracking-[0.12em]">
              <button
                onClick={() => {
                  setJourneyTab("career");
                  setActiveDistrict("career");
                }}
                className={`border-b-2 pb-2 transition ${
                  journeyTab === "career"
                    ? "border-[#51ddf2] text-[#51ddf2]"
                    : "border-transparent text-[#9aabb9]"
                }`}
              >
                CAREER AVENUE
              </button>
              <button
                onClick={() => {
                  setJourneyTab("achievements");
                  setActiveDistrict("achievements");
                }}
                className={`border-b-2 pb-2 transition ${
                  journeyTab === "achievements"
                    ? "border-[#51ddf2] text-[#51ddf2]"
                    : "border-transparent text-[#9aabb9]"
                }`}
              >
                ACHIEVEMENT HALL
              </button>
            </div>

            {journeyTab === "career" ? (
              <div className="mt-5 space-y-5">
                {EXPERIENCES.map((exp) => (
                  <div
                    key={exp.id}
                    className="relative border-l border-[#51ddf2]/40 pl-4"
                  >
                    <span className="absolute -left-[4.5px] top-1.5 h-2 w-2 rounded-full bg-[#51ddf2]" />
                    <p className="font-mono-hud text-xs font-semibold text-[#e9f0f5]">
                      {exp.organization}
                    </p>
                    <p className="text-xs text-[#51ddf2]">{exp.position}</p>
                    <p className="font-mono-hud text-[10px] text-[#9aabb9]">
                      {exp.period} · {exp.arrangement}
                    </p>
                    <ul className="mt-2 space-y-1 text-xs text-[#e9f0f5]/85">
                      {exp.contributions.map((c) => (
                        <li key={c} className="flex gap-2">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#e5a85f]" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}

                <div className="relative border-l border-[#8a88e8]/60 pl-4">
                  <span className="absolute -left-[4.5px] top-1.5 h-2 w-2 rounded-full bg-[#8a88e8]" />
                  <p className="font-mono-hud text-xs font-semibold text-[#e9f0f5]">
                    {EDUCATION.institution.toUpperCase()}
                  </p>
                  <p className="text-xs text-[#8a88e8]">{EDUCATION.degree}</p>
                  <p className="font-mono-hud text-[10px] text-[#9aabb9]">
                    {EDUCATION.period} · {EDUCATION.location}
                  </p>
                </div>

                <button
                  onClick={() => selectDistrict("research")}
                  className="inline-flex w-full items-center justify-center gap-2 rounded border border-[rgba(104,174,205,0.28)] bg-[#101e2d] py-2 font-mono-hud text-[10px] tracking-[0.12em] text-[#51ddf2] transition hover:border-[#51ddf2]"
                >
                  EXPLORE RESEARCH OBSERVATORY
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="mt-5">
                <div className="grid grid-cols-2 gap-2.5">
                  {ACHIEVEMENT_STATS.map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded border border-[rgba(104,174,205,0.22)] bg-[#101e2d] p-3 text-center"
                    >
                      <p className="font-mono-hud text-xl font-bold text-[#51ddf2]">
                        {stat.value}
                      </p>
                      <p className="text-[11px] text-[#9aabb9]">{stat.label}</p>
                    </div>
                  ))}
                </div>

                <p className="mt-5 font-mono-hud text-[10px] tracking-[0.14em] text-[#677c8d]">
                  NAMED CERTIFICATIONS
                </p>
                <ul className="mt-2.5 space-y-2">
                  {NAMED_CERTIFICATIONS.map((cert) => (
                    <li
                      key={cert.title}
                      className="flex items-start gap-2.5 rounded border border-white/10 bg-[#101e2d]/70 p-2.5 text-xs"
                    >
                      <Award className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#e5a85f]" />
                      <div>
                        <p className="font-medium text-[#e9f0f5]">
                          {cert.title}
                        </p>
                        <p className="font-mono-hud text-[10px] text-[#9aabb9]">
                          {cert.issuer} · {cert.year}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        )}

        {/* 11. DISTRICT 06 — RESEARCH OBSERVATORY */}
        {activeDistrict === "research" && (
          <aside
            aria-label="Research Publication"
            className="glass-panel fixed bottom-20 left-4 top-28 z-40 w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-lg p-6"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono-hud text-[10px] tracking-[0.18em] text-[#51ddf2]">
                  DISTRICT 06 //
                </p>
                <h2 className="mt-0.5 text-lg font-bold tracking-wide text-[#e9f0f5]">
                  RESEARCH OBSERVATORY
                </h2>
              </div>
              <button
                onClick={resetView}
                aria-label="Close panel"
                className="rounded p-1 text-[#9aabb9] transition hover:bg-white/10 hover:text-[#e9f0f5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h3 className="mt-4 text-lg font-bold leading-snug text-[#e9f0f5]">
              {PUBLICATION.title}
            </h3>

            <div className="mt-4 space-y-1.5 font-mono-hud text-[11px] text-[#9aabb9]">
              <p>
                <span className="text-[#677c8d]">CREDIT:</span>{" "}
                {PUBLICATION.authorCredit}
              </p>
              <p>
                <span className="text-[#677c8d]">JOURNAL:</span>{" "}
                {PUBLICATION.journal} · Vol {PUBLICATION.volume}, Issue{" "}
                {PUBLICATION.issue}
              </p>
              <p>
                <span className="text-[#677c8d]">DATE:</span> {PUBLICATION.date}{" "}
                · Pages {PUBLICATION.pages}
              </p>
              <p>
                <span className="text-[#677c8d]">DOI:</span> {PUBLICATION.doi}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {PUBLICATION.topics.map((topic) => (
                <span
                  key={topic}
                  className="rounded border border-[rgba(104,174,205,0.22)] bg-[#101e2d] px-2.5 py-0.5 text-[11px] text-[#e9f0f5]"
                >
                  {topic}
                </span>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={PUBLICATION.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded bg-[#51ddf2] px-3 py-2 font-mono-hud text-[10px] font-semibold tracking-wider text-[#080e18] transition hover:bg-[#7ce8f8]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                READ PUBLICATION
              </a>
              <button
                onClick={() => copyValue(PUBLICATION.doi, setCopiedDoi)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded border border-[rgba(104,174,205,0.3)] bg-[#101e2d] px-3 py-2 font-mono-hud text-[10px] tracking-wider text-[#e9f0f5] transition hover:border-[#51ddf2]"
              >
                {copiedDoi ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#51ddf2]" />
                    DOI COPIED
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    COPY DOI
                  </>
                )}
              </button>
            </div>
          </aside>
        )}

        {/* 12. DISTRICT 07 — CONTACT PORT */}
        {activeDistrict === "contact" && (
          <aside
            aria-label="Contact Port"
            className="glass-panel fixed bottom-20 left-4 top-28 z-40 w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-lg p-6"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono-hud text-[10px] tracking-[0.18em] text-[#51ddf2]">
                  DISTRICT 07 //
                </p>
                <h2 className="mt-0.5 text-lg font-bold tracking-wide text-[#e9f0f5]">
                  CONTACT PORT
                </h2>
              </div>
              <button
                onClick={resetView}
                aria-label="Close panel"
                className="rounded p-1 text-[#9aabb9] transition hover:bg-white/10 hover:text-[#e9f0f5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2 rounded border border-[rgba(104,174,205,0.2)] bg-[#101e2d] p-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Mail className="h-4 w-4 shrink-0 text-[#51ddf2]" />
                  <span className="truncate text-[#e9f0f5]">
                    {PROFILE.email}
                  </span>
                </div>
                <button
                  onClick={() => copyValue(PROFILE.email, setCopiedEmail)}
                  className="shrink-0 rounded border border-[#51ddf2]/40 px-2 py-1 font-mono-hud text-[9px] text-[#51ddf2]"
                >
                  {copiedEmail ? "COPIED" : "COPY"}
                </button>
              </div>

              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded border border-[rgba(104,174,205,0.2)] bg-[#101e2d] p-3 transition hover:border-[#51ddf2]"
              >
                <span className="flex items-center gap-2.5 text-[#e9f0f5]">
                  <Github className="h-4 w-4 text-[#51ddf2]" />
                  github.com/Shrenish
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-[#9aabb9]" />
              </a>

              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded border border-[rgba(104,174,205,0.2)] bg-[#101e2d] p-3 transition hover:border-[#51ddf2]"
              >
                <span className="flex items-center gap-2.5 text-[#e9f0f5]">
                  <Linkedin className="h-4 w-4 text-[#51ddf2]" />
                  LinkedIn Profile
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-[#9aabb9]" />
              </a>
            </div>

            <form onSubmit={handleContactSubmit} className="mt-5 space-y-2.5">
              <p className="font-mono-hud text-[10px] tracking-[0.14em] text-[#677c8d]">
                COMPOSE MESSAGE (MAILTO)
              </p>
              <input
                type="text"
                required
                minLength={2}
                maxLength={100}
                placeholder="Your name"
                value={contactForm.name}
                onChange={(e) =>
                  setContactForm((s) => ({ ...s, name: e.target.value }))
                }
                className="w-full rounded border border-[rgba(104,174,205,0.2)] bg-[#080e18] px-3 py-2 text-xs text-[#e9f0f5] placeholder-[#677c8d] outline-none focus:border-[#51ddf2]"
              />
              <input
                type="email"
                required
                maxLength={254}
                placeholder="Your email"
                value={contactForm.email}
                onChange={(e) =>
                  setContactForm((s) => ({ ...s, email: e.target.value }))
                }
                className="w-full rounded border border-[rgba(104,174,205,0.2)] bg-[#080e18] px-3 py-2 text-xs text-[#e9f0f5] placeholder-[#677c8d] outline-none focus:border-[#51ddf2]"
              />
              <textarea
                rows={3}
                required
                minLength={10}
                maxLength={2000}
                placeholder="Message..."
                value={contactForm.message}
                onChange={(e) =>
                  setContactForm((s) => ({ ...s, message: e.target.value }))
                }
                className="w-full rounded border border-[rgba(104,174,205,0.2)] bg-[#080e18] px-3 py-2 text-xs text-[#e9f0f5] placeholder-[#677c8d] outline-none focus:border-[#51ddf2]"
              />
              {contactStatus && (
                <p
                  role="status"
                  className={`rounded border px-3 py-2 text-[11px] ${
                    contactStatus.type === "error"
                      ? "border-rose-400/35 bg-rose-500/10 text-rose-200"
                      : "border-[#51ddf2]/35 bg-[#51ddf2]/10 text-[#51ddf2]"
                  }`}
                >
                  {contactStatus.message}
                </p>
              )}
              <button
                type="submit"
                disabled={submittingContact}
                className="inline-flex w-full items-center justify-center gap-2 rounded bg-[#51ddf2] py-2.5 font-mono-hud text-xs font-semibold tracking-[0.12em] text-[#080e18] transition hover:bg-[#7ce8f8] disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                {submittingContact ? "VALIDATING..." : "SEND MESSAGE"}
              </button>
            </form>
          </aside>
        )}

        {/* 17. WORLD DISTRICT LEGEND DRAWER (MOBILE + TOGGLE) */}
        {showLegend && (
          <div className="glass-panel fixed inset-x-4 bottom-20 z-50 rounded-lg p-4 sm:inset-x-auto sm:left-4 sm:w-80">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-mono-hud text-[10px] tracking-[0.16em] text-[#51ddf2]">
                WORLD DISTRICTS (01–07)
              </p>
              <button onClick={() => setShowLegend(false)}>
                <X className="h-4 w-4 text-[#9aabb9]" />
              </button>
            </div>
            <div className="grid gap-1.5">
              {DISTRICTS.map((d) => (
                <button
                  key={d.id}
                  onClick={() => selectDistrict(d.id)}
                  className={`flex items-center justify-between rounded border px-3 py-2 text-left font-mono-hud text-[10px] transition ${
                    activeDistrict === d.id
                      ? "border-[#51ddf2] bg-[#51ddf2]/15 text-[#51ddf2]"
                      : "border-white/10 bg-[#101e2d]/70 text-[#e9f0f5] hover:border-[#51ddf2]/50"
                  }`}
                >
                  <span>
                    {d.code} {d.label}
                  </span>
                  <span className="text-[9px] text-[#9aabb9]">{d.subtitle}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* 4.3 BOTTOM-LEFT DISTRICT STATUS BADGE / BREADCRUMB */}
      <button
        onClick={() => setShowLegend((v) => !v)}
        className="hud-pill fixed bottom-4 left-4 z-40 rounded-md px-3.5 py-2 text-left transition hover:border-[#51ddf2]"
      >
        <p className="font-mono-hud text-[11px] font-semibold tracking-[0.08em] text-[#51ddf2]">
          {currentDistrict
            ? `WORLD DISTRICTS > DISTRICT ${currentDistrict.code} ${currentDistrict.label}`
            : "01–07 WORLD DISTRICTS"}
        </p>
        <p className="font-mono-hud text-[9px] tracking-[0.14em] text-[#9aabb9]">
          {"//"} MINIATURE WORLD PORTFOLIO
        </p>
      </button>

      {/* BOTTOM-CENTER 7-DISTRICT QUICK-JUMP STRIP */}
      {!activeDistrict && (
        <nav
          aria-label="District quick navigation"
          className="hud-pill fixed bottom-4 left-1/2 z-40 hidden -translate-x-1/2 items-center gap-1.5 rounded-lg px-2.5 py-1.5 xl:flex"
        >
          {DISTRICTS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => selectDistrict(d.id)}
              title={`${d.code} ${d.label} — ${d.subtitle}`}
              className="group relative overflow-hidden rounded border border-[rgba(104,174,205,0.28)] bg-[#0b1826] px-2.5 py-1.5 text-left transition hover:border-[#51ddf2]"
            >
              <span className="block font-mono-hud text-[9px] text-[#51ddf2]">
                {d.code}
              </span>
              <span className="block whitespace-nowrap text-[9px] font-medium text-[#e9f0f5] group-hover:text-[#51ddf2]">
                {d.label.split(" ")[0]}
              </span>
            </button>
          ))}
        </nav>
      )}

      {/* 4.2 PERSISTENT BOTTOM CAMERA CONTROLS */}
      <div className="hud-pill fixed bottom-4 right-4 z-40 flex items-center gap-1 rounded-md px-2 py-1.5 font-mono-hud text-[10px]">
        {explorationMode === "camera" ? (
          <>
            <button
              onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.2).toFixed(2))))}
              aria-label="Zoom out"
              className="rounded p-1 text-[#e9f0f5] transition hover:bg-white/10 hover:text-[#51ddf2]"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[42px] text-center text-[#9aabb9]">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.2).toFixed(2))))}
              aria-label="Zoom in"
              className="rounded p-1 text-[#e9f0f5] transition hover:bg-white/10 hover:text-[#51ddf2]"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </>
        ) : (
          <span className="px-2 font-mono-hud text-[9px] tracking-wider text-[#51ddf2]">WASD / E</span>
        )}

        <span className="mx-1 h-4 w-px bg-white/15" />

        <button
          onClick={resetView}
          className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-[#e9f0f5] transition hover:bg-white/10 hover:text-[#51ddf2]"
        >
          <RotateCcw className="h-3 w-3" />
          <span className="hidden sm:inline">RESET VIEW</span>
        </button>

        {currentDistrict && explorationMode === "camera" && (
          <button
            onClick={toggleOrbitFocus}
            className={`inline-flex items-center gap-1.5 rounded px-2 py-1 transition ${
              orbitFocus
                ? "bg-[#51ddf2]/15 text-[#51ddf2]"
                : "text-[#9aabb9] hover:text-[#e9f0f5]"
            }`}
          >
            <Compass className="h-3 w-3" />
            <span className="hidden sm:inline">ORBIT</span>
          </button>
        )}

        {explorationMode === "camera" && (
        <button
          onClick={() => setAutoRotate((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded px-2 py-1 transition ${
            autoRotate
              ? "bg-[#51ddf2]/15 text-[#51ddf2]"
              : "text-[#9aabb9] hover:text-[#e9f0f5]"
          }`}
        >
          <RefreshCw className="h-3 w-3" />
          <span className="hidden sm:inline">AUTO-ROTATION</span>
        </button>
        )}
      </div>

      {/* GRACEFUL RESUME SUMMARY MODAL (WHEN /resume.pdf IS NOT YET UPLOADED) */}
      {showResumeModal && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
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
              <div className="flex items-center gap-2 text-[#51ddf2]">
                <FileText className="h-5 w-5" />
                <h2 className="font-mono-hud text-xs font-semibold tracking-[0.14em]">
                  RESUME // {PROFILE.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowResumeModal(false)}
                aria-label="Close resume dialog"
                className="rounded p-1 text-[#9aabb9] hover:bg-white/10 hover:text-[#e9f0f5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#e9f0f5]/90">
              {PROFILE.biography}
            </p>

            <div className="mt-4 space-y-2 border-t border-[rgba(104,174,205,0.2)] pt-4 text-xs text-[#9aabb9]">
              <p>
                <span className="text-[#e9f0f5]">Education:</span>{" "}
                {EDUCATION.degree} — {EDUCATION.institution} ({EDUCATION.period})
              </p>
              <p>
                <span className="text-[#e9f0f5]">Publication:</span>{" "}
                {PUBLICATION.title} (DOI: {PUBLICATION.doi})
              </p>
              <p>
                <span className="text-[#e9f0f5]">Email:</span> {PROFILE.email}
              </p>
            </div>

            <p className="mt-4 rounded border border-[#e5a85f]/30 bg-[#e5a85f]/10 px-3 py-2 text-[11px] text-[#e5a85f]">
              PDF download becomes active as soon as <code>public/resume.pdf</code> is added.
            </p>

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowResumeModal(false)}
                className="rounded border border-white/15 px-4 py-2 font-mono-hud text-[10px] tracking-wider text-[#9aabb9] hover:text-[#e9f0f5]"
              >
                CLOSE
              </button>
              <a
                href={`mailto:${PROFILE.email}?subject=${encodeURIComponent("Resume Request — ZEUS Portfolio")}`}
                className="rounded bg-[#51ddf2] px-4 py-2 font-mono-hud text-[10px] font-semibold tracking-wider text-[#080e18] hover:bg-[#7ce8f8]"
              >
                REQUEST PDF VIA EMAIL
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
