"use client";

import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useRef } from "react";

type Vec3 = [number, number, number];

export function Box({
  position,
  size,
  color,
  metalness = 0.22,
  roughness = 0.48,
  opacity = 1,
  emissive,
  emissiveIntensity = 0,
  rotation,
}: {
  position: Vec3;
  size: Vec3;
  color: string;
  metalness?: number;
  roughness?: number;
  opacity?: number;
  emissive?: string;
  emissiveIntensity?: number;
  rotation?: Vec3;
}) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={color}
        metalness={metalness}
        roughness={roughness}
        transparent={opacity < 1}
        opacity={opacity}
        emissive={emissive ?? "#000000"}
        emissiveIntensity={emissiveIntensity}
      />
    </mesh>
  );
}

export function StreetLamp({ position }: { position: Vec3 }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.26, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.035, 0.52, 8]} />
        <meshStandardMaterial color="#344552" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.54, 0]}>
        <sphereGeometry args={[0.055, 10, 10]} />
        <meshStandardMaterial
          color="#fff1cf"
          emissive="#f3b76a"
          emissiveIntensity={1.6}
        />
      </mesh>
    </group>
  );
}

export function Tree({
  position,
  scale = 1,
  variant = 0,
}: {
  position: Vec3;
  scale?: number;
  variant?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.34, 0]} castShadow>
        <cylinderGeometry args={[0.065, 0.11, 0.68, 8]} />
        <meshStandardMaterial color="#5a4534" roughness={1} />
      </mesh>
      {variant % 2 === 0 ? (
        <>
          <mesh position={[0, 0.85, 0]} castShadow>
            <coneGeometry args={[0.52, 0.95, 10]} />
            <meshStandardMaterial color="#254c3c" roughness={0.96} />
          </mesh>
          <mesh position={[0, 1.24, 0]} castShadow>
            <coneGeometry args={[0.39, 0.78, 10]} />
            <meshStandardMaterial color="#32634c" roughness={0.96} />
          </mesh>
          <mesh position={[0, 1.56, 0]} castShadow>
            <coneGeometry args={[0.25, 0.56, 10]} />
            <meshStandardMaterial color="#42795e" roughness={0.94} />
          </mesh>
        </>
      ) : (
        <>
          <mesh position={[0, 1.05, 0]} castShadow>
            <dodecahedronGeometry args={[0.48, 1]} />
            <meshStandardMaterial color="#315c45" roughness={0.96} />
          </mesh>
          <mesh position={[0.24, 1.18, -0.1]} castShadow>
            <dodecahedronGeometry args={[0.3, 1]} />
            <meshStandardMaterial color="#46755a" roughness={0.95} />
          </mesh>
          <mesh position={[-0.2, 0.96, 0.18]} castShadow>
            <dodecahedronGeometry args={[0.26, 1]} />
            <meshStandardMaterial color="#3d6a50" roughness={0.95} />
          </mesh>
        </>
      )}
    </group>
  );
}

export function Sailboat({
  position,
  rotation = 0,
  scale = 1,
  phase = 0,
}: {
  position: Vec3;
  rotation?: number;
  scale?: number;
  phase?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() + phase;
    ref.current.position.y = position[1] + Math.sin(t * 1.15) * 0.04;
    ref.current.rotation.z = Math.sin(t * 0.9) * 0.045;
  });

  return (
    <group ref={ref} position={position} rotation={[0, rotation, 0]} scale={scale}>
      <mesh position={[0, 0.08, 0]} castShadow>
        <boxGeometry args={[0.42, 0.14, 1.05]} />
        <meshStandardMaterial color="#dde6ec" roughness={0.35} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.17, -0.05]} castShadow>
        <boxGeometry args={[0.32, 0.1, 0.56]} />
        <meshStandardMaterial color="#274052" roughness={0.4} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.18, 0.24]}>
        <boxGeometry args={[0.24, 0.045, 0.03]} />
        <meshStandardMaterial color="#ffe6b5" emissive="#f3b76a" emissiveIntensity={0.9} />
      </mesh>
      <mesh position={[0, 0.56, 0.06]} castShadow>
        <cylinderGeometry args={[0.015, 0.02, 0.85, 8]} />
        <meshStandardMaterial color="#9fb0bd" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.56, -0.14]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <coneGeometry args={[0.26, 0.72, 3]} />
        <meshStandardMaterial color="#e8f1f6" roughness={0.72} />
      </mesh>
    </group>
  );
}
