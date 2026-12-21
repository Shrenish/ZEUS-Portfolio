"use client";

import { Environment, Lightformer } from "@react-three/drei";
import type { LightingPreset } from "@/components/world/scene/ArchitecturalMaterials";

const LIGHTING_CONFIG: Record<
  LightingPreset,
  {
    bg: string;
    fog: string;
    ambient: number;
    hemiSky: string;
    hemiGround: string;
    hemiIntensity: number;
    keyColor: string;
    keyIntensity: number;
    rimColor: string;
    rimIntensity: number;
    amberIntensity: number;
    iblIntensity: number;
  }
> = {
  daylight: {
    bg: "#8fb4d4",
    fog: "#9ec0dc",
    ambient: 0.72,
    hemiSky: "#d8ecff",
    hemiGround: "#3b4d42",
    hemiIntensity: 1.15,
    keyColor: "#fff6e8",
    keyIntensity: 2.35,
    rimColor: "#a8d8ff",
    rimIntensity: 0.45,
    amberIntensity: 0.25,
    iblIntensity: 1.35,
  },
  blueHour: {
    bg: "#050b16",
    fog: "#050b16",
    ambient: 0.42,
    hemiSky: "#9ac5e0",
    hemiGround: "#101e26",
    hemiIntensity: 0.85,
    keyColor: "#e6edf5",
    keyIntensity: 1.9,
    rimColor: "#35d7ff",
    rimIntensity: 0.72,
    amberIntensity: 0.95,
    iblIntensity: 1.8,
  },
  night: {
    bg: "#030710",
    fog: "#030710",
    ambient: 0.24,
    hemiSky: "#4c7299",
    hemiGround: "#081018",
    hemiIntensity: 0.52,
    keyColor: "#b8d4f0",
    keyIntensity: 1.25,
    rimColor: "#35d7ff",
    rimIntensity: 0.85,
    amberIntensity: 1.35,
    iblIntensity: 1.2,
  },
};

/**
 * Coherent architectural lighting supporting Daylight, Blue-Hour (recommended),
 * and Night presentation modes with procedural IBL reflections.
 */
export function WorldLighting({
  preset = "blueHour",
  shadows = true,
}: {
  preset?: LightingPreset;
  shadows?: boolean;
}) {
  const cfg = LIGHTING_CONFIG[preset];

  return (
    <>
      <color attach="background" args={[cfg.bg]} />
      <fog attach="fog" args={[cfg.fog, 36, 74]} />

      <ambientLight intensity={cfg.ambient} />
      <hemisphereLight args={[cfg.hemiSky, cfg.hemiGround, cfg.hemiIntensity]} />

      <directionalLight
        position={[-10, 21, 14]}
        intensity={cfg.keyIntensity}
        color={cfg.keyColor}
        castShadow={shadows}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-bias={-0.0002}
      />

      <directionalLight
        position={[12, 11, -10]}
        intensity={cfg.rimIntensity}
        color={cfg.rimColor}
      />

      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={cfg.iblIntensity}
          color={preset === "daylight" ? "#ffffff" : "#a8d8f0"}
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[24, 24, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.1}
          color="#35d7ff"
          position={[10, 4, -10]}
          scale={[8, 8, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.85}
          color="#f3b76a"
          position={[-10, 3, 10]}
          scale={[10, 4, 1]}
        />
      </Environment>

      {/* Warm interior & cyan architectural accent lights */}
      <pointLight position={[0, 3.2, 1.5]} color="#35d7ff" intensity={1.0} distance={6.5} />
      <pointLight position={[0, 1.6, 1.8]} color="#f3b76a" intensity={cfg.amberIntensity} distance={4.5} />
      <pointLight position={[-5.8, 2.0, 0.85]} color="#35d7ff" intensity={0.65} distance={5.5} />
      <pointLight position={[-3.9, 1.9, -4.65]} color="#f3b76a" intensity={cfg.amberIntensity} distance={5.5} />
      <pointLight position={[6.05, 2.1, 0.45]} color="#f3b76a" intensity={cfg.amberIntensity * 0.8} distance={5} />
      <pointLight position={[4.85, 2.8, -4.65]} color="#35d7ff" intensity={1.1} distance={6.5} />
      <pointLight position={[7.0, 2.0, 4.45]} color="#f3b76a" intensity={cfg.amberIntensity} distance={5.5} />
    </>
  );
}
