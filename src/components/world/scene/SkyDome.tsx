"use client";

import * as THREE from "three";
import { useMemo } from "react";

const SKY_VERTEX = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAGMENT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    float h = normalize(vWorldPos).y;
    vec3 horizon = vec3(0.06, 0.14, 0.25);
    vec3 midSky = vec3(0.025, 0.055, 0.115);
    vec3 zenith = vec3(0.012, 0.024, 0.055);
    vec3 col = mix(horizon, midSky, smoothstep(-0.05, 0.28, h));
    col = mix(col, zenith, smoothstep(0.28, 0.85, h));
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function SkyDome() {
  const starPositions = useMemo(() => {
    const count = 260;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const theta = ((i * 137.5) % 360) * (Math.PI / 180);
      const phi = (0.12 + ((i * 29) % 75) / 100) * (Math.PI / 2);
      const r = 68;
      arr[i * 3] = r * Math.cos(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi);
      arr[i * 3 + 2] = r * Math.cos(phi) * Math.sin(theta);
    }
    return arr;
  }, []);

  return (
    <group>
      <mesh>
        <sphereGeometry args={[78, 32, 24]} />
        <shaderMaterial
          vertexShader={SKY_VERTEX}
          fragmentShader={SKY_FRAGMENT}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[starPositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#cfe8ff"
          size={0.22}
          transparent
          opacity={0.75}
          sizeAttenuation
        />
      </points>

      {/* Moon & atmospheric halo on upper-right horizon */}
      <group position={[26, 17, -38]}>
        <mesh>
          <sphereGeometry args={[2.3, 24, 24]} />
          <meshBasicMaterial color="#dce9f5" />
        </mesh>
        <mesh>
          <sphereGeometry args={[3.6, 24, 24]} />
          <meshBasicMaterial
            color="#6cb8e8"
            transparent
            opacity={0.14}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}
