"use client";

import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";

function createCompassTexture() {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const cx = size / 2;
  const cy = size / 2;
  ctx.clearRect(0, 0, size, size);

  ctx.strokeStyle = "rgba(53, 215, 255, 0.48)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 468, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(53, 215, 255, 0.18)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 444, 0, Math.PI * 2);
  ctx.stroke();

  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const isMajor = deg % 90 === 0;
    const isMid = deg % 30 === 0;
    const rInner = isMajor ? 430 : isMid ? 438 : 446;
    ctx.strokeStyle = isMajor
      ? "rgba(53, 215, 255, 0.9)"
      : isMid
      ? "rgba(53, 215, 255, 0.52)"
      : "rgba(53, 215, 255, 0.24)";
    ctx.lineWidth = isMajor ? 3.5 : isMid ? 2 : 1.2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * rInner, cy + Math.sin(rad) * rInner);
    ctx.lineTo(cx + Math.cos(rad) * 468, cy + Math.sin(rad) * 468);
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(230, 237, 245, 0.78)";
  ctx.font = "600 22px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  [
    { deg: -90, text: "0°" },
    { deg: 0, text: "90°" },
    { deg: 90, text: "180°" },
    { deg: 180, text: "270°" },
  ].forEach(({ deg, text }) => {
    const rad = (deg * Math.PI) / 180;
    ctx.fillText(text, cx + Math.cos(rad) * 492, cy + Math.sin(rad) * 492);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

const OCEAN_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  uniform float uTime;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    float wave = sin(worldPosition.x * 0.45 + uTime * 0.9) * 0.035
               + cos(worldPosition.z * 0.55 - uTime * 0.75) * 0.03;
    worldPosition.y += wave;
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const OCEAN_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  uniform float uTime;

  void main() {
    float dist = length(vWorldPos.xz * vec2(0.092, 0.118));
    float w1 = sin(vWorldPos.x * 0.24 + vWorldPos.z * 0.18 + uTime * 0.55);
    float w2 = sin(vWorldPos.x * -0.15 + vWorldPos.z * 0.31 - uTime * 0.42);
    float w3 = cos((vWorldPos.x + vWorldPos.z) * 0.09 + uTime * 0.26);
    float waveMix = (w1 * 0.45 + w2 * 0.35 + w3 * 0.20) * 0.5 + 0.5;

    vec3 deepOcean = vec3(0.028, 0.086, 0.149);    // #071626
    vec3 midOcean = vec3(0.071, 0.204, 0.302);     // #12344D
    vec3 lightCoastal = vec3(0.165, 0.427, 0.549); // #2A6D8C

    float shoreBand = smoothstep(1.36, 0.84, dist);
    float horizonFade = smoothstep(3.6, 1.0, dist);
    vec3 color = mix(deepOcean, midOcean, smoothstep(2.6, 0.9, dist));
    color = mix(color, lightCoastal, shoreBand * 0.62);
    color += vec3(0.06, 0.16, 0.22) * pow(waveMix, 2.0) * (0.3 + horizonFade * 0.5);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export function OceanSurface() {
  const compassTexture = useMemo(() => createCompassTexture(), []);
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  const rings = [
    useRef<THREE.Mesh>(null),
    useRef<THREE.Mesh>(null),
    useRef<THREE.Mesh>(null),
  ];

  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useEffect(() => {
    return () => {
      compassTexture?.dispose();
    };
  }, [compassTexture]);

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = elapsed;
    }
    rings.forEach((ring, index) => {
      const mesh = ring.current;
      if (!mesh) return;
      const phase = (elapsed * 0.065 + index / rings.length) % 1;
      mesh.scale.setScalar(1 + phase * 0.16);
      const material = mesh.material as THREE.MeshBasicMaterial;
      material.opacity = (1 - phase) * 0.15;
    });
  });

  return (
    <group>
      {/* Animated GLSL ocean surface */}
      <mesh position={[0, -1.32, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[140, 140, 96, 96]} />
        <shaderMaterial
          ref={shaderRef}
          vertexShader={OCEAN_VERTEX_SHADER}
          fragmentShader={OCEAN_FRAGMENT_SHADER}
          uniforms={uniforms}
        />
      </mesh>

      {/* Circular turntable pedestal rim */}
      <mesh position={[0, -1.4, 0]} receiveShadow>
        <cylinderGeometry args={[12.85, 13.15, 0.22, 96]} />
        <meshStandardMaterial color="#0b1826" metalness={0.62} roughness={0.36} />
      </mesh>
      <mesh position={[0, -1.27, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[12.65, 12.86, 128]} />
        <meshBasicMaterial color="#35d7ff" transparent opacity={0.32} side={THREE.DoubleSide} />
      </mesh>

      {compassTexture && (
        <mesh position={[0, -1.21, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[28.5, 28.5]} />
          <meshBasicMaterial map={compassTexture} transparent depthWrite={false} />
        </mesh>
      )}

      {[10.75, 11.4, 12.0].map((radius, index) => (
        <mesh
          key={radius}
          ref={rings[index]}
          position={[0, -1.23, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          renderOrder={1}
        >
          <ringGeometry args={[radius, radius + 0.08, 128]} />
          <meshBasicMaterial
            color="#35d7ff"
            transparent
            opacity={0.12}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}
