"use client";

import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useRef } from "react";
import {
  Box,
  Sailboat,
  StreetLamp,
  Tree,
} from "@/components/world/architecture/SharedProps";

type Vec3 = [number, number, number];

export function HQArchitecture() {
  return (
    <group>
      <Box position={[0, 0.18, 0]} size={[4.4, 0.24, 3.8]} color="#88939a" roughness={0.78} />
      <Box position={[0, 0.32, 0]} size={[3.95, 0.14, 3.35]} color="#9aa4ab" roughness={0.7} />
      <Box position={[0, 0.88, -0.1]} size={[3.2, 1.0, 2.55]} color="#47667c" metalness={0.55} roughness={0.22} />
      <Box position={[0, 0.62, 1.19]} size={[1.35, 0.44, 0.06]} color="#ffe5b4" emissive="#f3b76a" emissiveIntensity={1.05} />
      <Box position={[-1.08, 0.9, 1.19]} size={[0.68, 0.52, 0.04]} color="#9d99f5" emissive="#657bff" emissiveIntensity={0.68} />
      <Box position={[1.08, 0.9, 1.19]} size={[0.68, 0.52, 0.04]} color="#9d99f5" emissive="#657bff" emissiveIntensity={0.68} />
      {[
        [-1.56, 0.92, 1.14],
        [1.56, 0.92, 1.14],
        [-1.56, 0.92, -1.32],
        [1.56, 0.92, -1.32],
      ].map((pos, idx) => (
        <Box key={idx} position={pos as Vec3} size={[0.18, 1.08, 0.18]} color="#e6edf5" roughness={0.5} />
      ))}
      <Box position={[0, 1.4, -0.1]} size={[3.36, 0.06, 2.7]} color="#35d7ff" emissive="#35d7ff" emissiveIntensity={0.55} />
      <Box position={[0, 1.76, -0.12]} size={[2.45, 0.68, 1.96]} color="#587b94" metalness={0.58} roughness={0.2} />
      <Box position={[0, 1.76, 0.87]} size={[1.45, 0.44, 0.04]} color="#85e9ff" emissive="#35d7ff" emissiveIntensity={0.65} />
      <Box position={[0, 2.14, -0.12]} size={[2.65, 0.1, 2.15]} color="#e6edf5" metalness={0.35} roughness={0.42} />
      <mesh position={[0, 2.52, -0.12]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[1.05, 0.72, 4]} />
        <meshPhysicalMaterial color="#5ae3f7" emissive="#27c7c1" emissiveIntensity={0.75} metalness={0.35} roughness={0.14} transmission={0.2} transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, 2.22, -0.12]}>
        <boxGeometry args={[1.55, 0.08, 1.55]} />
        <meshStandardMaterial color="#344a59" metalness={0.7} roughness={0.3} />
      </mesh>
      <Box position={[-1.08, 1.48, 0.62]} size={[0.52, 0.12, 0.5]} color="#3b6e52" />
      <Box position={[1.08, 1.48, 0.62]} size={[0.52, 0.12, 0.5]} color="#3b6e52" />
      <Tree position={[-1.08, 1.52, 0.62]} scale={0.32} variant={1} />
      <Tree position={[1.08, 1.52, 0.62]} scale={0.3} variant={0} />
      <mesh position={[0, 0.36, 1.62]} castShadow receiveShadow>
        <cylinderGeometry args={[0.58, 0.64, 0.14, 32]} />
        <meshStandardMaterial color="#b4c0c7" roughness={0.45} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.44, 1.62]}>
        <cylinderGeometry args={[0.45, 0.45, 0.06, 32]} />
        <meshStandardMaterial color="#35d7ff" emissive="#27c7c1" emissiveIntensity={0.9} roughness={0.15} />
      </mesh>
      <mesh position={[0, 0.64, 1.62]}>
        <coneGeometry args={[0.14, 0.36, 16]} />
        <meshStandardMaterial color="#c8f7ff" emissive="#35d7ff" emissiveIntensity={1.25} transparent opacity={0.85} />
      </mesh>
      <StreetLamp position={[-1.55, 0.35, 1.58]} />
      <StreetLamp position={[1.55, 0.35, 1.58]} />
    </group>
  );
}

export function ConvoxBuilding() {
  return (
    <group>
      <Box position={[0, 0.42, 0]} size={[1.7, 0.78, 1.45]} color="#3a5568" metalness={0.48} roughness={0.3} />
      <Box position={[0, 0.88, 0]} size={[1.5, 0.24, 1.26]} color="#b4c0c7" metalness={0.4} roughness={0.38} />
      <Box position={[0, 0.38, 0.74]} size={[1.18, 0.26, 0.04]} color="#ffe2ad" emissive="#f3b76a" emissiveIntensity={0.85} />
      <Box position={[0, 0.64, 0.74]} size={[1.45, 0.06, 0.04]} color="#35d7ff" emissive="#35d7ff" emissiveIntensity={0.95} />
      <group position={[-0.42, 1.12, -0.25]} rotation={[0.32, 0.25, 0.32]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.3, 0.14, 0.14, 24]} />
          <meshStandardMaterial color="#cfd9df" metalness={0.7} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshStandardMaterial color="#35d7ff" emissive="#35d7ff" emissiveIntensity={1.1} />
        </mesh>
      </group>
      <group position={[0.42, 1.1, -0.28]} rotation={[0.25, -0.2, -0.35]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.24, 0.12, 0.12, 24]} />
          <meshStandardMaterial color="#cfd9df" metalness={0.7} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshStandardMaterial color="#35d7ff" emissive="#35d7ff" emissiveIntensity={1.1} />
        </mesh>
      </group>
    </group>
  );
}

export function AuraBuilding() {
  return (
    <group>
      <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.88, 1.0, 1.08, 48]} />
        <meshStandardMaterial color="#4e7084" metalness={0.58} roughness={0.2} />
      </mesh>
      <mesh position={[0, 1.16, 0]} castShadow>
        <cylinderGeometry args={[0.78, 0.88, 0.14, 48]} />
        <meshStandardMaterial color="#c4cfd6" metalness={0.48} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.72, 0]}>
        <torusGeometry args={[0.93, 0.035, 10, 48]} />
        <meshStandardMaterial color="#35d7ff" emissive="#35d7ff" emissiveIntensity={0.85} />
      </mesh>
      <mesh position={[0, 1.24, 0]}>
        <torusGeometry args={[0.74, 0.045, 10, 48]} />
        <meshStandardMaterial color="#35d7ff" emissive="#35d7ff" emissiveIntensity={0.95} />
      </mesh>
      <Box position={[0, 0.42, 0.92]} size={[0.86, 0.28, 0.04]} color="#ffe2ad" emissive="#f3b76a" emissiveIntensity={0.85} />
    </group>
  );
}

export function SpamBuilding() {
  return (
    <group>
      <Box position={[0, 0.62, 0]} size={[1.48, 1.22, 1.24]} color="#2b3844" metalness={0.62} roughness={0.32} />
      <Box position={[0, 1.28, 0]} size={[1.6, 0.14, 1.36]} color="#1d2b36" metalness={0.72} roughness={0.28} />
      <Box position={[0, 0.45, 0.64]} size={[1.05, 0.28, 0.04]} color="#e5b06e" emissive="#f3b76a" emissiveIntensity={0.72} />
      {[-0.56, 0, 0.56].map((x) => (
        <Box key={x} position={[x, 0.86, 0.64]} size={[0.06, 0.68, 0.04]} color="#35d7ff" emissive="#35d7ff" emissiveIntensity={0.9} />
      ))}
    </group>
  );
}

export function CalculatorBuilding() {
  return (
    <group>
      <Box position={[0, 0.44, 0]} size={[1.46, 0.86, 1.32]} color="#6f808b" roughness={0.5} metalness={0.25} />
      <Box position={[0, 0.44, 0.67]} size={[1.0, 0.26, 0.04]} color="#ffe2ad" emissive="#f3b76a" emissiveIntensity={0.8} />
      <mesh position={[0, 0.96, 0]} castShadow>
        <sphereGeometry args={[0.72, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#9cc6d6" emissive="#256d80" emissiveIntensity={0.28} roughness={0.18} metalness={0.45} clearcoat={0.7} />
      </mesh>
      <mesh position={[0, 0.96, 0]}>
        <sphereGeometry args={[0.735, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshBasicMaterial color="#35d7ff" wireframe transparent opacity={0.42} />
      </mesh>
    </group>
  );
}

export function WorkshopArchitecture() {
  return (
    <group>
      <Box position={[0, 0.2, 0]} size={[4.1, 0.24, 2.85]} color="#68747d" roughness={0.78} />
      <Box position={[0, 0.82, 0]} size={[3.15, 0.95, 1.95]} color="#f5c682" emissive="#f3b76a" emissiveIntensity={0.78} opacity={0.78} />
      <Box position={[0, 0.85, 0]} size={[3.42, 1.05, 2.18]} color="#5f869c" metalness={0.6} roughness={0.15} opacity={0.48} />
      {[-1.68, -0.56, 0.56, 1.68].map((x) => (
        <Box key={x} position={[x, 0.86, 1.1]} size={[0.09, 1.12, 0.09]} color="#a67c52" roughness={0.7} />
      ))}
      <Box position={[0, 1.44, 0]} size={[3.72, 0.12, 2.48]} color="#283a47" metalness={0.65} roughness={0.3} />
      {[-1.2, -0.4, 0.4, 1.2].map((x) => (
        <group key={x} position={[x, 1.62, -0.15]} rotation={[0.3, 0, 0]}>
          <Box position={[0, 0, 0]} size={[0.68, 0.05, 1.75]} color="#c4d1da" metalness={0.6} roughness={0.3} />
          <Box position={[0, 0.03, 0]} size={[0.62, 0.03, 1.65]} color="#1b4d73" metalness={0.85} roughness={0.14} emissive="#1a5c8a" emissiveIntensity={0.3} />
        </group>
      ))}
      <StreetLamp position={[-1.78, 0.3, 1.26]} />
      <StreetLamp position={[1.78, 0.3, 1.26]} />
    </group>
  );
}

export function CareerArchitecture() {
  const buildings = [
    { x: -1.65, w: 1.28, h: 0.92, d: 1.16, color: "#5d7180", accent: "#35d7ff" },
    { x: 0, w: 1.44, h: 1.16, d: 1.26, color: "#6c7f8a", accent: "#f3b76a" },
    { x: 1.65, w: 1.38, h: 1.26, d: 1.24, color: "#536978", accent: "#657bff" },
  ];

  return (
    <group>
      <Box position={[0, 0.16, 0.25]} size={[5.15, 0.16, 2.35]} color="#4e5c66" roughness={0.86} />
      {buildings.map((b) => (
        <group key={b.x} position={[b.x, 0, 0]}>
          <Box position={[0, b.h / 2 + 0.22, 0]} size={[b.w, b.h, b.d]} color={b.color} roughness={0.55} />
          <Box position={[0, b.h + 0.28, 0]} size={[b.w + 0.12, 0.12, b.d + 0.12]} color="#263845" metalness={0.55} />
          <Box position={[0, 0.56, b.d / 2 + 0.02]} size={[b.w * 0.78, 0.2, 0.03]} color="#ffe3b0" emissive="#f3b76a" emissiveIntensity={0.85} />
          <Box position={[0, 0.9, b.d / 2 + 0.02]} size={[b.w * 0.78, 0.16, 0.03]} color="#ffe3b0" emissive="#f3b76a" emissiveIntensity={0.65} />
          <Box position={[0, b.h + 0.36, b.d / 2 + 0.02]} size={[b.w * 0.55, 0.08, 0.04]} color={b.accent} emissive={b.accent} emissiveIntensity={0.75} />
        </group>
      ))}
      <StreetLamp position={[-2.2, 0.24, 1.18]} />
      <StreetLamp position={[-0.75, 0.24, 1.18]} />
      <StreetLamp position={[0.75, 0.24, 1.18]} />
      <StreetLamp position={[2.2, 0.24, 1.18]} />
    </group>
  );
}

export function AchievementArchitecture() {
  return (
    <group>
      <Box position={[0, 0.18, 0]} size={[3.65, 0.24, 2.95]} color="#9d9689" roughness={0.75} />
      <Box position={[0, 0.32, 0.05]} size={[3.3, 0.14, 2.65]} color="#b4ac9c" roughness={0.7} />
      <Box position={[0, 0.92, -0.15]} size={[2.95, 1.1, 2.15]} color="#918e85" roughness={0.62} />
      <Box position={[0, 0.78, 0.94]} size={[1.85, 0.65, 0.04]} color="#ffe2ad" emissive="#f3b76a" emissiveIntensity={0.82} />
      {[-1.25, -0.75, -0.25, 0.25, 0.75, 1.25].map((x) => (
        <mesh key={x} position={[x, 0.9, 1.15]} castShadow>
          <cylinderGeometry args={[0.1, 0.12, 1.08, 18]} />
          <meshStandardMaterial color="#d8cfbd" roughness={0.58} />
        </mesh>
      ))}
      <Box position={[0, 1.5, 0.15]} size={[3.18, 0.18, 2.45]} color="#c9bfa9" roughness={0.6} />
      <mesh position={[0, 1.76, 1.18]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[1.15, 0.44, 4]} />
        <meshStandardMaterial color="#cfc5b0" roughness={0.62} />
      </mesh>
      <Box position={[0, 1.68, -0.25]} size={[2.05, 0.24, 1.2]} color="#6ad8ee" emissive="#27c7c1" emissiveIntensity={0.55} metalness={0.5} roughness={0.18} />
      <Box position={[0, 1.44, 1.29]} size={[2.75, 0.04, 0.04]} color="#35d7ff" emissive="#35d7ff" emissiveIntensity={0.75} />
      <StreetLamp position={[-1.48, 0.3, 1.38]} />
      <StreetLamp position={[1.48, 0.3, 1.38]} />
    </group>
  );
}

export function ResearchArchitecture() {
  return (
    <group position={[0, 0.72, 0]}>
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.52, 1.72, 0.26, 48]} />
        <meshStandardMaterial color="#586772" roughness={0.7} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.26, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.38, 1.5, 64]} />
        <meshBasicMaterial color="#35d7ff" transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.05, 1.15, 0.76, 40]} />
        <meshStandardMaterial color="#e6edf5" roughness={0.48} metalness={0.28} />
      </mesh>
      <Box position={[0, 0.62, 1.08]} size={[0.38, 0.3, 0.06]} color="#ffe2ad" emissive="#f3b76a" emissiveIntensity={0.95} />
      <mesh position={[0, 1.02, 0]} castShadow>
        <sphereGeometry args={[1.04, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#e6edf5" roughness={0.26} metalness={0.42} clearcoat={0.65} />
      </mesh>
      <mesh position={[0, 1.03, 0]}>
        <torusGeometry args={[1.05, 0.048, 10, 64]} />
        <meshStandardMaterial color="#35d7ff" emissive="#35d7ff" emissiveIntensity={0.95} />
      </mesh>
      <mesh position={[0, 3.6, 0]}>
        <cylinderGeometry args={[0.04, 0.16, 4.4, 16, 1, true]} />
        <meshBasicMaterial color="#35d7ff" transparent opacity={0.2} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export function ContactArchitecture() {
  const beamRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (beamRef.current) {
      beamRef.current.rotation.y = clock.getElapsedTime() * 0.55;
    }
  });

  return (
    <group>
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.85, 2.05, 0.3, 36]} />
        <meshStandardMaterial color="#677780" roughness={0.82} />
      </mesh>
      <Box position={[-0.75, 0.58, -0.35]} size={[1.15, 0.56, 0.92]} color="#536b7c" roughness={0.5} />
      <Box position={[-0.75, 0.54, 0.12]} size={[0.85, 0.22, 0.04]} color="#ffe2ad" emissive="#f3b76a" emissiveIntensity={0.9} />
      <group position={[0.55, 0.3, -0.1]}>
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.48, 0.56, 0.44, 28]} />
          <meshStandardMaterial color="#f0f2f4" roughness={0.58} />
        </mesh>
        <mesh position={[0, 0.58, 0]} castShadow>
          <cylinderGeometry args={[0.43, 0.48, 0.3, 28]} />
          <meshStandardMaterial color="#c9413b" roughness={0.58} />
        </mesh>
        <mesh position={[0, 0.88, 0]} castShadow>
          <cylinderGeometry args={[0.38, 0.43, 0.32, 28]} />
          <meshStandardMaterial color="#f0f2f4" roughness={0.58} />
        </mesh>
        <mesh position={[0, 1.18, 0]} castShadow>
          <cylinderGeometry args={[0.34, 0.38, 0.28, 28]} />
          <meshStandardMaterial color="#c9413b" roughness={0.58} />
        </mesh>
        <mesh position={[0, 1.46, 0]}>
          <cylinderGeometry args={[0.26, 0.3, 0.28, 24]} />
          <meshStandardMaterial color="#fff0c4" emissive="#f3b76a" emissiveIntensity={1.6} />
        </mesh>
        <group ref={beamRef} position={[0, 1.46, 0]}>
          <mesh position={[1.45, -0.08, 0]} rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.46, 2.8, 20, 1, true]} />
            <meshBasicMaterial color="#f5c982" transparent opacity={0.18} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
        <mesh position={[0, 1.72, 0]} castShadow>
          <coneGeometry args={[0.4, 0.28, 24]} />
          <meshStandardMaterial color="#b33631" roughness={0.48} />
        </mesh>
      </group>
      <Box position={[-0.65, 0.22, 1.65]} size={[0.46, 0.1, 1.6]} color="#6f5841" roughness={0.9} />
      <Box position={[0.45, 0.22, 1.7]} size={[0.46, 0.1, 1.55]} color="#6f5841" roughness={0.9} />
      <StreetLamp position={[-0.65, 0.28, 2.25]} />
      <StreetLamp position={[0.45, 0.28, 2.25]} />
      <Sailboat position={[-1.4, -1.2, 2.3]} rotation={0.55} scale={0.95} phase={0.3} />
      <Sailboat position={[1.55, -1.2, 2.1]} rotation={-0.35} scale={0.85} phase={2.1} />
    </group>
  );
}
