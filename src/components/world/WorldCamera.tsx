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
  onZoomChange,
}: WorldCameraProps) {
  const { camera, size } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const desiredPos = useRef(new THREE.Vector3(...VIEWPOINT_PRESETS.aerial.pos));
  const desiredTarget = useRef(
    new THREE.Vector3(...VIEWPOINT_PRESETS.aerial.target)
  );
  const transitioning = useRef(false);

  // Sync camera target & position on viewpoint, district, zoom, aspect, or reset changes
  useEffect(() => {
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
