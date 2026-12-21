"use client";

import * as THREE from "three";
import { useEffect, useMemo } from "react";

/**
 * Shared terrain height sampler so roads, retaining walls, and props
 * align with the actual coastal elevation.
 */
export function sampleIslandHeight(x: number, z: number): number {
  const angle = Math.atan2(z, x);
  const coastWarp =
    0.07 * Math.sin(angle * 3.0 + 0.4) +
    0.045 * Math.cos(angle * 5.0 - 0.8) +
    0.025 * Math.sin(angle * 7.0 + 1.3);
  const r = Math.hypot(x / 10.6, z / 8.5) + coastWarp;

  if (r >= 1.08) return -1.45;

  const cliffFactor = THREE.MathUtils.smoothstep(1.08 - r, 0, 0.24);
  let y = -1.45 + cliffFactor * 1.66;

  // Multi-frequency natural surface undulation
  y += Math.sin(x * 0.55) * Math.cos(z * 0.55) * 0.035;
  y += Math.sin(x * 1.3 + z * 0.9) * 0.015;

  // Central ZEUS HQ plateau
  const centralDist = Math.hypot(x, z);
  if (centralDist < 3.4) {
    y += THREE.MathUtils.smoothstep(3.4 - centralDist, 0, 1.1) * 0.14;
  }

  // Cliffside headland for Research Observatory (upper-right)
  const obsDist = Math.hypot(x - 4.85, z + 4.65);
  if (obsDist < 2.65) {
    y += THREE.MathUtils.smoothstep(2.65 - obsDist, 0, 1.2) * 0.62;
  }

  return y;
}

/** Procedural micro-grain bump map to eliminate flat clay-like terrain surfaces. */
function createTerrainBumpTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 110 + ((Math.sin(i * 0.17) * 43758.5453) % 1) * 35;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 12);
  return tex;
}

const COASTAL_ROCKS: Array<{
  pos: [number, number, number];
  scale: number;
  rot: number;
}> = [
  { pos: [-9.2, -0.38, -3.5], scale: 1.45, rot: 0.5 },
  { pos: [-8.6, -0.46, 5.2], scale: 1.2, rot: 1.7 },
  { pos: [-2.2, -0.5, 7.6], scale: 1.1, rot: 2.3 },
  { pos: [7.4, -0.45, -5.8], scale: 1.35, rot: 0.9 },
  { pos: [9.4, -0.4, 2.0], scale: 1.2, rot: 2.9 },
  { pos: [3.2, -0.5, -7.4], scale: 1.15, rot: 1.2 },
];

/**
 * Sculpted multi-elevation coastal island terrain with vertex-colored
 * basalt cliffs, sandy coves, coastal rock outcrops, and waterfalls.
 */
export function CoastalTerrain() {
  const bumpMap = useMemo(() => createTerrainBumpTexture(), []);

  const terrainGeometry = useMemo(() => {
    const geom = new THREE.PlaneGeometry(24, 20, 112, 92);
    geom.rotateX(-Math.PI / 2);

    const pos = geom.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    const sandColor = new THREE.Color("#b59c76");
    const rockColor = new THREE.Color("#3a4652");
    const grassColor = new THREE.Color("#314d3f");
    const plateauColor = new THREE.Color("#3c5c4a");
    const temp = new THREE.Color();

    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = sampleIslandHeight(x, z);
      pos.setY(i, y);

      if (y < -0.15) {
        temp.copy(rockColor);
      } else if (y < 0.16) {
        temp.copy(sandColor);
      } else if (y > 0.34) {
        temp.copy(plateauColor);
      } else {
        temp.copy(grassColor);
      }

      colors[i * 3] = temp.r;
      colors[i * 3 + 1] = temp.g;
      colors[i * 3 + 2] = temp.b;
    }

    geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geom.computeVertexNormals();
    return geom;
  }, []);

  useEffect(() => {
    return () => {
      terrainGeometry.dispose();
      bumpMap?.dispose();
    };
  }, [terrainGeometry, bumpMap]);

  return (
    <group>
      <mesh geometry={terrainGeometry} castShadow receiveShadow>
        <meshStandardMaterial
          vertexColors
          bumpMap={bumpMap ?? undefined}
          bumpScale={0.04}
          roughness={0.92}
          metalness={0.06}
        />
      </mesh>

      {/* Coastal basalt rock outcrops */}
      {COASTAL_ROCKS.map((r, idx) => (
        <group key={idx} position={r.pos} scale={r.scale} rotation={[0, r.rot, 0]}>
          <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
            <dodecahedronGeometry args={[0.42, 0]} />
            <meshStandardMaterial color="#424d56" roughness={0.94} metalness={0.08} />
          </mesh>
          <mesh position={[0.32, 0.12, 0.18]} castShadow receiveShadow>
            <dodecahedronGeometry args={[0.26, 0]} />
            <meshStandardMaterial color="#515c66" roughness={0.96} metalness={0.06} />
          </mesh>
        </group>
      ))}

      {/* Cascading coastal waterfalls */}
      <mesh position={[-3.2, -0.5, 7.65]} rotation={[-0.12, 0, 0]}>
        <boxGeometry args={[0.72, 1.38, 0.12]} />
        <meshStandardMaterial
          color="#8fe8ff"
          emissive="#27c7c1"
          emissiveIntensity={0.65}
          transparent
          opacity={0.78}
        />
      </mesh>
      <mesh position={[5.95, -0.35, -3.55]} rotation={[0.12, 0.85, 0]}>
        <boxGeometry args={[0.58, 1.28, 0.1]} />
        <meshStandardMaterial
          color="#8fe8ff"
          emissive="#27c7c1"
          emissiveIntensity={0.65}
          transparent
          opacity={0.76}
        />
      </mesh>
    </group>
  );
}
