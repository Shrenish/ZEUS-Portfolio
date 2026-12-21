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
  onZoomChange?: (nextZoom: number) => void;
}

const VIEWPOINT_PRESETS: Record<
  CameraViewpoint,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  aerial: { pos: [6, 13.5, 29], target: [0, 0.4, 0] },
  front: { pos: [0, 10, 30], target: [0, 0.5, 0] },
  rear: { pos: [0, 11, -30], target: [0, 0.5, 0] },
  left: { pos: [-28, 11, 2], target: [0, 0.5, 0] },
  right: { pos: [28, 11, 2], target: [0, 0.5, 0] },
  closeup: { pos: [4, 7.5, 14], target: [0, 1.0, 0] },
};

export function WorldCamera({
  selectedDistrict,
  viewpoint = "aerial",
  zoom,
  autoRotate,
  orbitFocus,
  resetSignal,
  onZoomChange,
}: WorldCameraProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const desiredPos = useRef(new THREE.Vector3(...VIEWPOINT_PRESETS.aerial.pos));
  const desiredTarget = useRef(
    new THREE.Vector3(...VIEWPOINT_PRESETS.aerial.target)
  );
  const transitioning = useRef(false);

  // Sync camera target & position on viewpoint, district, zoom, or reset changes
  useEffect(() => {
    const preset = VIEWPOINT_PRESETS[viewpoint];
    const spec = selectedDistrict
      ? DISTRICTS.find((d) => d.id === selectedDistrict)
      : null;

    if (spec && orbitFocus) {
      desiredPos.current.set(...spec.cameraPosition);
      desiredTarget.current.set(...spec.cameraTarget);
    } else if (spec) {
      // Modest focus preserving full-island overview
      desiredPos.current.set(
        preset.pos[0] / Math.max(zoom, 0.7),
        preset.pos[1] / Math.max(zoom, 0.7),
        preset.pos[2] / Math.max(zoom, 0.7)
      );
      desiredTarget.current.set(
        spec.cameraTarget[0] * 0.25,
        0.5,
        spec.cameraTarget[2] * 0.25
      );
    } else {
      desiredPos.current.set(
        preset.pos[0] / Math.max(zoom, 0.7),
        preset.pos[1] / Math.max(zoom, 0.7),
        preset.pos[2] / Math.max(zoom, 0.7)
      );
      desiredTarget.current.set(...preset.target);
    }

    transitioning.current = true;
  }, [selectedDistrict, viewpoint, orbitFocus, zoom, resetSignal]);

  // Smooth interpolation that yields back to OrbitControls once settled
  useFrame((_, delta) => {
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
      enableDamping
      dampingFactor={0.08}
      enablePan={false}
      enableRotate
      enableZoom
      zoomSpeed={0.8}
      rotateSpeed={0.65}
      autoRotate={autoRotate && (!selectedDistrict || orbitFocus)}
      autoRotateSpeed={0.5}
      minPolarAngle={0.42}
      maxPolarAngle={1.34}
      minDistance={10}
      maxDistance={42}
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
          onZoomChange(derivedZoom);
        }
      }}
    />
  );
}
