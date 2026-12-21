"use client";

import React, { Component, Suspense, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { SkyDome } from "@/components/world/scene/SkyDome";
import { WorldLighting } from "@/components/world/scene/WorldLighting";
import { IslandTerrain } from "@/components/world/IslandTerrain";
import { WorldDistricts } from "@/components/world/WorldDistricts";
import { WorldHotspots } from "@/components/world/WorldHotspots";
import { WorldCamera } from "@/components/world/WorldCamera";
import { ExplorerMode, type MobileMoveDir } from "@/components/world/ExplorerMode";
import { StaticWorldFallback } from "@/components/world/StaticWorldFallback";
import { useZeusGlbDiagnostics } from "@/hooks/useZeusGlbDiagnostics";
import { DistrictId, ProjectItem } from "@/types/zeus";

interface WorldSceneProps {
  selectedDistrict: DistrictId | null;
  hoveredDistrict: DistrictId | null;
  selectedProjectId: ProjectItem["id"];
  zoom: number;
  autoRotate: boolean;
  orbitFocus: boolean;
  resetSignal: number;
  quality?: "low" | "medium" | "high";
  explorationMode: "camera" | "character";
  mobileMove: MobileMoveDir;
  mobileJump: boolean;
  onSelectDistrict: (id: DistrictId) => void;
  onSelectProject: (id: ProjectItem["id"]) => void;
  onHoverDistrict: (id: DistrictId | null) => void;
  onZoomChange: (nextZoom: number) => void;
  onNearbyChange: (district: DistrictId | null) => void;
  onBackgroundClick: () => void;
  onWebGLError: () => void;
}

class SceneErrorBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export const WorldScene: React.FC<WorldSceneProps> = ({
  selectedDistrict,
  hoveredDistrict,
  selectedProjectId,
  zoom,
  autoRotate,
  orbitFocus,
  resetSignal,
  quality = "medium",
  explorationMode,
  mobileMove,
  mobileJump,
  onSelectDistrict,
  onSelectProject,
  onHoverDistrict,
  onZoomChange,
  onNearbyChange,
  onBackgroundClick,
  onWebGLError,
}) => {
  const { missingOrError } = useZeusGlbDiagnostics();
  const dpr: [number, number] =
    quality === "low" ? [0.75, 1] : quality === "high" ? [1, 2] : [1, 1.5];
  const enableShadows = quality !== "low";

  return (
    <div className="relative h-full w-full touch-none overflow-hidden bg-[#050b14]">
      <SceneErrorBoundary onError={onWebGLError}>
        <Canvas
          shadows={enableShadows}
          dpr={dpr}
          camera={{ position: [6, 13.5, 29], fov: 35, near: 0.1, far: 160 }}
          onPointerMissed={onBackgroundClick}
          gl={{
            antialias: quality !== "low",
            alpha: false,
            powerPreference: "high-performance",
          }}
          onCreated={({ gl }) => {
            gl.outputColorSpace = THREE.SRGBColorSpace;
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.15;
            gl.domElement.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
              onWebGLError();
            });
          }}
          fallback={
            <StaticWorldFallback
              selectedDistrict={selectedDistrict}
              onSelectDistrict={onSelectDistrict}
              reason="WebGL unavailable — showing static world overview"
            />
          }
        >
          <SkyDome />
          <WorldLighting shadows={enableShadows} />
          <Suspense fallback={null}>
            <IslandTerrain />
            <WorldDistricts
              selectedDistrict={selectedDistrict}
              hoveredDistrict={hoveredDistrict}
              selectedProjectId={selectedProjectId}
              onSelectDistrict={onSelectDistrict}
              onSelectProject={onSelectProject}
              onHoverDistrict={onHoverDistrict}
            />
            <WorldHotspots
              selectedDistrict={selectedDistrict}
              hoveredDistrict={hoveredDistrict}
              onSelectDistrict={onSelectDistrict}
            />
            {explorationMode === "camera" && (
              <WorldCamera
                selectedDistrict={selectedDistrict}
                zoom={zoom}
                autoRotate={autoRotate}
                orbitFocus={orbitFocus}
                resetSignal={resetSignal}
                onZoomChange={onZoomChange}
              />
            )}
            <ExplorerMode
              enabled={explorationMode === "character"}
              paused={Boolean(selectedDistrict)}
              mobileMove={mobileMove}
              mobileJump={mobileJump}
              resetSignal={resetSignal}
              onNearbyChange={onNearbyChange}
              onInteract={onSelectDistrict}
            />
          </Suspense>
        </Canvas>
      </SceneErrorBoundary>

      {/* Non-blocking Dev Diagnostic Badge surfacing missing 9-GLB files */}
      {process.env.NODE_ENV === "development" && missingOrError.length > 0 && (
        <div className="fixed bottom-16 right-4 z-40 max-w-xs rounded-md border border-amber-400/40 bg-slate-950/90 px-3 py-2 font-mono-hud text-[10px] text-amber-300 backdrop-blur-md">
          <p className="font-semibold">
            GLB DIAGNOSTIC ({missingOrError.length}/9 missing in /public/models/zeus/)
          </p>
          <p className="mt-0.5 truncate text-[9px] text-slate-300">
            {missingOrError.map((m) => m.id).join(", ")}
          </p>
        </div>
      )}
    </div>
  );
};
