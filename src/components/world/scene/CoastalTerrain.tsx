"use client";

import * as THREE from "three";
import { useEffect, useMemo } from "react";

/**
 * Sculpted multi-elevation coastal island terrain with vertex-colored
 * basalt cliffs, sandy coves, and lush coastal grass.
 */
export function CoastalTerrain() {
  const terrainGeometry = useMemo(() => {
    const geom = new THREE.PlaneGeometry(23.5, 19.5, 96, 80);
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

      // Organic elliptical coastline with subtle fjord-like variation
      const angle = Math.atan2(z, x);
      const coastWarp =
        0.06 * Math.sin(angle * 3.0 + 0.4) +
        0.04 * Math.cos(angle * 5.0 - 0.8);
      const r = Math.hypot(x / 10.6, z / 8.5) + coastWarp;

      let y = -1.45;
      if (r < 1.06) {
        // Steep coastal cliff drop-off into the ocean
        const cliffFactor = THREE.MathUtils.smoothstep(1.06 - r, 0, 0.22);
        y = -1.45 + cliffFactor * 1.66;

        // Subtle natural micro-undulation
        y += Math.sin(x * 0.55) * Math.cos(z * 0.55) * 0.03;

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
      }

      pos.setY(i, y);

      // Vertex color blending by elevation & slope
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
    };
  }, [terrainGeometry]);

  return (
    <group>
      <mesh geometry={terrainGeometry} castShadow receiveShadow>
        <meshStandardMaterial
          vertexColors
          roughness={0.92}
          metalness={0.06}
        />
      </mesh>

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
