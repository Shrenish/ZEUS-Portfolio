"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { Suspense, useEffect, useRef } from "react";
import { OceanSurface } from "@/components/world/scene/OceanSurface";
import { CoastalTerrain } from "@/components/world/scene/CoastalTerrain";
import { ViaductNetwork } from "@/components/world/scene/ViaductNetwork";
import { WorldLighting } from "@/components/world/scene/WorldLighting";

export type TerrainViewPreset = "aerial" | "lowAngle" | "side";

const VIEW_PRESETS: Record<
  TerrainViewPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  aerial: { pos: [8, 22, 28], target: [0, 0.1, 0] },
  lowAngle: { pos: [11.5, 3.2, 13.5], target: [0, 0.4, 0] },
  side: { pos: [24, 5.5, 0], target: [0, 0.2, 0] },
};

function TerrainCamera({ preset }: { preset: TerrainViewPreset }) {
  const { camera } = useThree();
  const posVec = useRef(new THREE.Vector3(...VIEW_PRESETS[preset].pos));
  const targetVec = useRef(new THREE.Vector3(...VIEW_PRESETS[preset].target));

  useEffect(() => {
    posVec.current.set(...VIEW_PRESETS[preset].pos);
    targetVec.current.set(...VIEW_PRESETS[preset].target);
  }, [preset]);

  useFrame((_, delta) => {
    camera.position.lerp(posVec.current, 1 - Math.exp(-delta * 4.0));
    camera.lookAt(targetVec.current);
  });

  return <OrbitControls enableDamping dampingFactor={0.08} maxPolarAngle={Math.PI / 2.08} />;
}

export default function TerrainPrototypeScene({
  preset,
}: {
  preset: TerrainViewPreset;
}) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ position: VIEW_PRESETS.aerial.pos, fov: 35, near: 0.1, far: 140 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.18;
      }}
    >
      <WorldLighting />
      <Suspense fallback={null}>
        <OceanSurface />
        <CoastalTerrain />
        <ViaductNetwork />
        <TerrainCamera preset={preset} />
      </Suspense>
    </Canvas>
  );
}
