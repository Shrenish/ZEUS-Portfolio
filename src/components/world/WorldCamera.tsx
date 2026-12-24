"use client";

import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useEffect, useRef } from "react";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { DISTRICTS } from "@/data/zeus-world";
import { DistrictId } from "@/types/zeus";

export type CameraViewpoint =
  | "aerial"
  | "front"
  | "rear"
  | "left"
  | "right"
  | "closeup";

interface WorldCameraProps {
  selectedDistrict: DistrictId | null;
  viewpoint?: CameraViewpoint;
  zoom: number;
  autoRotate: boolean;
  orbitFocus: boolean;
  resetSignal: number;
  introActive?: boolean;
  onIntroComplete?: () => void;
  onZoomChange?: (nextZoom: number) => void;
}

const VIEWPOINT_PRESETS: Record<
  CameraViewpoint,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  aerial: { pos: [8, 17, 32], target: [0, 0.6, 0] },
  front: { pos: [0, 12, 34], target: [0, 0.5, 0] },
  rear: { pos: [0, 13, -34], target: [0, 0.5, 0] },
  left: { pos: [-32, 13, 2], target: [0, 0.5, 0] },
  right: { pos: [32, 13, 2], target: [0, 0.5, 0] },
  closeup: { pos: [4, 7.5, 14], target: [0, 1.0, 0] },
};

export function WorldCamera({
  selectedDistrict,
  viewpoint = "aerial",
  zoom,
  autoRotate,
  orbitFocus,
  resetSignal,
  introActive = false,
  onIntroComplete,
  onZoomChange,
}: WorldCameraProps) {
  const { camera, size } = useThree();
  const isPortraitViewport = size.width / Math.max(size.height, 1) < 1;
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const desiredPos = useRef(new THREE.Vector3(...VIEWPOINT_PRESETS.aerial.pos));
  const desiredTarget = useRef(
    new THREE.Vector3(...VIEWPOINT_PRESETS.aerial.target)
  );
  const transitioning = useRef(false);
  const skipNextZoomEffect = useRef(false);
  const prevZoom = useRef(zoom);
  const introElapsed = useRef(0);
  const introDone = useRef(false);

  useEffect(() => {
    if (!introActive || introDone.current) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      introDone.current = true;
      onIntroComplete?.();
    }
  }, [introActive, onIntroComplete]);

  // Sync camera target & position on viewpoint, district, zoom, aspect, or reset changes
  useEffect(() => {
    if (skipNextZoomEffect.current && zoom !== prevZoom.current) {
      prevZoom.current = zoom;
      skipNextZoomEffect.current = false;
      return;
    }
    prevZoom.current = zoom;
    const preset = VIEWPOINT_PRESETS[viewpoint];
    const aspect = size.width / Math.max(size.height, 1);
    const responsiveScale = aspect < 1 ? Math.min(1.75, 1.18 / Math.max(aspect, 0.52)) : 1;
    const effectiveZoom = Math.max(zoom, 0.7);

    const spec = selectedDistrict
      ? DISTRICTS.find((d) => d.id === selectedDistrict)
      : null;

    if (spec && orbitFocus) {
      desiredPos.current.set(...spec.cameraPosition);
      desiredTarget.current.set(...spec.cameraTarget);
    } else if (spec) {
      // Smoothly frame the selected district while preserving island context
      const basePos = new THREE.Vector3(
        (preset.pos[0] * responsiveScale) / effectiveZoom,
        (preset.pos[1] * responsiveScale) / effectiveZoom,
        (preset.pos[2] * responsiveScale) / effectiveZoom
      );
      const focusPos = new THREE.Vector3(...spec.cameraPosition);
      desiredPos.current.copy(basePos.lerp(focusPos, 0.55));
      desiredTarget.current.set(
        spec.cameraTarget[0] * 0.65,
        spec.cameraTarget[1] * 0.65,
        spec.cameraTarget[2] * 0.65
      );
    } else {
      desiredPos.current.set(
        (preset.pos[0] * responsiveScale) / effectiveZoom,
        (preset.pos[1] * responsiveScale) / effectiveZoom,
        (preset.pos[2] * responsiveScale) / effectiveZoom
      );
      desiredTarget.current.set(...preset.target);
    }

    transitioning.current = true;
  }, [selectedDistrict, viewpoint, orbitFocus, zoom, resetSignal, size.width, size.height]);

  // Smooth interpolation or 180-degree cinematic intro orbit
  useFrame((_, delta) => {
    if (introActive && !introDone.current) {
      const duration = 4.2;
      introElapsed.current = Math.min(duration, introElapsed.current + delta);
      const t = introElapsed.current / duration;
      const eased = 1 - Math.pow(1 - t, 3);
      const angleOffset = -4 * Math.PI * (1 - eased);

      const base = desiredPos.current;
      const tgt = desiredTarget.current;
      const dx = base.x - tgt.x;
      const dz = base.z - tgt.z;
      const cosA = Math.cos(angleOffset);
      const sinA = Math.sin(angleOffset);

      camera.position.set(
        tgt.x + dx * cosA - dz * sinA,
        base.y,
        tgt.z + dx * sinA + dz * cosA
      );
      camera.lookAt(tgt);
      if (controlsRef.current) {
        controlsRef.current.target.copy(tgt);
      }

      if (t >= 1) {
        introDone.current = true;
        camera.position.copy(base);
        if (controlsRef.current) {
          controlsRef.current.target.copy(tgt);
          controlsRef.current.update();
        }
        onIntroComplete?.();
      }
      return;
    }

    if (!transitioning.current) return;

    const alpha = 1 - Math.exp(-delta * 5.2);
    camera.position.lerp(desiredPos.current, alpha);

    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget.current, alpha);
      controlsRef.current.update();
    } else {
      camera.lookAt(desiredTarget.current);
    }

    if (camera.position.distanceTo(desiredPos.current) < 0.08) {
      camera.position.copy(desiredPos.current);
      if (controlsRef.current) {
        controlsRef.current.target.copy(desiredTarget.current);
        controlsRef.current.update();
      }
      transitioning.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={!introActive}
      enableDamping
      dampingFactor={0.08}
      enablePan={false}
      enableRotate
      enableZoom
      zoomSpeed={0.8}
      rotateSpeed={isPortraitViewport ? 0.5 : 0.65}
      autoRotate={autoRotate && (!selectedDistrict || orbitFocus)}
      autoRotateSpeed={0.5}
      minPolarAngle={0.42}
      maxPolarAngle={1.34}
      minDistance={10}
      maxDistance={isPortraitViewport ? 64 : 42}
      onStart={() => {
        transitioning.current = false;
      }}
      onChange={() => {
        if (!onZoomChange || !controlsRef.current || transitioning.current) return;
        const dist = camera.position.distanceTo(controlsRef.current.target);
        const derivedZoom = THREE.MathUtils.clamp(
          Number((31.5 / Math.max(dist, 10)).toFixed(2)),
          0.7,
          2.0
        );
        if (Math.abs(derivedZoom - zoom) > 0.08) {
          skipNextZoomEffect.current = true;
          onZoomChange(derivedZoom);
        }
      }}
    />
  );
}
