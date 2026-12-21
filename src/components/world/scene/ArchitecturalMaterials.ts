import * as THREE from "three";

export type LightingPreset = "daylight" | "blueHour" | "night";

/**
 * Reusable PBR material definitions for ZEUS architectural visualization.
 * Calibrated for realistic roughness/metalness contrast without plastic gloss.
 */
export const ARCHITECTURAL_MATERIALS = {
  architecturalGlass: {
    color: "#4a6c82",
    metalness: 0.16,
    roughness: 0.12,
    transmission: 0.42,
    thickness: 0.35,
    ior: 1.5,
    transparent: true,
    opacity: 0.74,
  },
  reinforcedConcrete: {
    color: "#8e98a0",
    roughness: 0.82,
    metalness: 0.06,
  },
  naturalStone: {
    color: "#b8b0a0",
    roughness: 0.74,
    metalness: 0.04,
  },
  brushedAluminium: {
    color: "#b8c4cc",
    roughness: 0.32,
    metalness: 0.78,
  },
  structuralSteel: {
    color: "#2a3946",
    roughness: 0.42,
    metalness: 0.72,
  },
  asphalt: {
    color: "#2b353e",
    roughness: 0.89,
    metalness: 0.04,
  },
  pavement: {
    color: "#6b767e",
    roughness: 0.84,
    metalness: 0.06,
  },
  beachSand: {
    color: "#b59c76",
    roughness: 0.94,
    metalness: 0.02,
  },
  naturalRock: {
    color: "#3d4852",
    roughness: 0.95,
    metalness: 0.06,
  },
  grass: {
    color: "#314d3f",
    roughness: 0.97,
    metalness: 0.02,
  },
  vegetation: {
    color: "#2b5440",
    roughness: 0.94,
    metalness: 0.02,
  },
  oceanWater: {
    deep: new THREE.Color("#050b16"),
    mid: new THREE.Color("#0a1425"),
    coastal: new THREE.Color("#27c7c1"),
  },
} as const;
