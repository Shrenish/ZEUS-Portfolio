"use client";

import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useEffect, useRef } from "react";
import { DISTRICTS } from "@/data/zeus-world";
import { DistrictId } from "@/types/zeus";

interface WorldCameraProps {
  selectedDistrict: DistrictId | null;
  zoom: number;
  autoRotate: boolean;
  orbitFocus: boolean;
  resetSignal: number;
  onZoomChange?: (nextZoom: number) => void;
}

const OVERVIEW_POS: [number, number, number] = [6, 13.5, 29];
const OVERVIEW_TARGET: [number, number, number] = [0, 0.4, 0];

export function WorldCamera({
  selectedDistrict,
  zoom,
  autoRotate,
  orbitFocus,
  resetSignal,
  onZoomChange,
}: WorldCameraProps) {
  const { camera, gl } = useThree();
  const desiredPos = useRef(new THREE.Vector3(...OVERVIEW_POS));
  const desiredTarget = useRef(new THREE.Vector3(...OVERVIEW_TARGET));
  const currentTarget = useRef(new THREE.Vector3(...OVERVIEW_TARGET));
  const zoomRef = useRef(zoom);
  const onZoomChangeRef = useRef(onZoomChange);

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  useEffect(() => {
    onZoomChangeRef.current = onZoomChange;
  }, [onZoomChange]);

  useEffect(() => {
    const spec = selectedDistrict
      ? DISTRICTS.find((d) => d.id === selectedDistrict)
      : null;

    if (spec && orbitFocus) {
      desiredPos.current.set(...spec.cameraPosition);
      desiredTarget.current.set(...spec.cameraTarget);
    } else if (spec) {
      // Safe-frame overview keeping all 7 districts visible while drawer is open
      desiredPos.current.set(
        OVERVIEW_POS[0] / Math.max(zoom, 0.7),
        OVERVIEW_POS[1] / Math.max(zoom, 0.7),
        OVERVIEW_POS[2] / Math.max(zoom, 0.7)
      );
      desiredTarget.current.set(...OVERVIEW_TARGET);
    } else {
      desiredPos.current.set(
        OVERVIEW_POS[0] / Math.max(zoom, 0.7),
        OVERVIEW_POS[1] / Math.max(zoom, 0.7),
        OVERVIEW_POS[2] / Math.max(zoom, 0.7)
      );
      desiredTarget.current.set(...OVERVIEW_TARGET);
    }
  }, [selectedDistrict, orbitFocus, zoom, resetSignal]);

  useEffect(() => {
    const canvas = gl.domElement;
    const onWheel = (e: WheelEvent) => {
      if (!onZoomChangeRef.current) return;
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.12 : 0.12;
      const next = THREE.MathUtils.clamp(
        Number((zoomRef.current + delta).toFixed(2)),
        0.7,
        2.0
      );
      onZoomChangeRef.current(next);
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      canvas.removeEventListener("wheel", onWheel);
    };
  }, [gl]);

  useFrame((_, delta) => {
    const alpha = 1 - Math.exp(-delta * 4.5);
    camera.position.lerp(desiredPos.current, alpha);
    currentTarget.current.lerp(desiredTarget.current, alpha);
    camera.lookAt(currentTarget.current);
  });

  return (
    <OrbitControls
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enablePan={false}
      autoRotate={autoRotate && !selectedDistrict}
      autoRotateSpeed={0.45}
      minPolarAngle={0.42}
      maxPolarAngle={1.34}
      minDistance={10}
      maxDistance={42}
    />
  );
}
