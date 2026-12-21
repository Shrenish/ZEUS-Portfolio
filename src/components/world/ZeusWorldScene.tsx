"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { DistrictId } from "@/data/districts";
import { WorldModelSlot } from "@/components/world/WorldModelSlot";

type Vec3 = [number, number, number];

interface ZeusWorldSceneProps {
  activeDistrict: DistrictId | null;
  hoveredDistrict: DistrictId | null;
  zoom: number;
  autoRotate: boolean;
  orbitFocus: boolean;
  explorationMode: "camera" | "character";
  mobileMove: "forward" | "backward" | "left" | "right" | null;
  mobileJump: boolean;
  selectedProjectId: string;
  resetSignal?: number;
  onSelectDistrict: (id: DistrictId) => void;
  onSelectProject: (id: string) => void;
  onHoverDistrict: (id: DistrictId | null) => void;
  onInteract: (id: DistrictId) => void;
  onWebGLError?: () => void;
}

const DISTRICT_POSITIONS: Record<DistrictId, Vec3> = {
  central: [0, 0.16, 0],
  projects: [-5.9, 0.16, 0.9],
  workshop: [-4.2, 0.16, -4.55],
  career: [1.25, 0.16, 4.6],
  achievements: [6.0, 0.16, 0.55],
  research: [5.0, 0.16, -4.75],
  contact: [7.15, 0.16, 4.55],
};

const DISTRICT_LABELS: Record<DistrictId, { code: string; title: string; subtitle: string }> = {
  central: { code: "01", title: "ZEUS CENTRAL", subtitle: "ABOUT THE DEVELOPER" },
  projects: { code: "02", title: "PROJECT DISTRICT", subtitle: "FOUR FEATURED PROJECTS" },
  workshop: { code: "03", title: "TECHNOLOGY WORKSHOP", subtitle: "TECHNICAL STACK" },
  career: { code: "04", title: "CAREER AVENUE", subtitle: "EXPERIENCE & EDUCATION" },
  achievements: { code: "05", title: "ACHIEVEMENT HALL", subtitle: "RECOGNITION" },
  research: { code: "06", title: "RESEARCH OBSERVATORY", subtitle: "PUBLICATION" },
  contact: { code: "07", title: "CONTACT PORT", subtitle: "GET IN TOUCH" },
};

function makeIslandShape() {
  const points = [
    [-10.2, -4.7], [-9.2, -6.6], [-6.3, -7.9], [-2.6, -8.35],
    [1.0, -8.1], [4.7, -7.4], [8.0, -5.8], [10.0, -3.0],
    [10.45, 0.4], [9.3, 3.9], [7.1, 6.35], [4.1, 7.8],
    [0.8, 8.35], [-2.9, 7.8], [-6.4, 6.3], [-8.9, 3.8],
    [-10.35, 0.5],
  ];
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) shape.lineTo(points[i][0], points[i][1]);
  shape.closePath();
  return shape;
}

function IslandTerrain() {
  const geometries = useMemo(() => {
    const shape = makeIslandShape();
    const rock = new THREE.ExtrudeGeometry(shape, {
      depth: 1.35,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.28,
      bevelThickness: 0.26,
      curveSegments: 8,
    });
    rock.rotateX(-Math.PI / 2);
    rock.translate(0, -1.08, 0);

    const beachShape = makeIslandShape();
    const beach = new THREE.ShapeGeometry(beachShape, 12);
    beach.scale(0.985, 0.985, 1);
    beach.rotateX(-Math.PI / 2);
    beach.translate(0, 0.17, 0);

    const grassShape = makeIslandShape();
    const grass = new THREE.ShapeGeometry(grassShape, 12);
    grass.scale(0.935, 0.935, 1);
    grass.rotateX(-Math.PI / 2);
    grass.translate(0, 0.205, 0);

    return { rock, beach, grass };
  }, []);

  useEffect(() => {
    return () => {
      geometries.rock.dispose();
      geometries.beach.dispose();
      geometries.grass.dispose();
    };
  }, [geometries]);

  return (
    <group>
      <mesh geometry={geometries.rock} castShadow receiveShadow>
        <meshStandardMaterial color="#43535a" roughness={0.92} metalness={0.08} />
      </mesh>
      <mesh geometry={geometries.beach} receiveShadow>
        <meshStandardMaterial color="#b9a27d" roughness={0.95} />
      </mesh>
      <mesh geometry={geometries.grass} receiveShadow>
        <meshStandardMaterial color="#3d604c" roughness={1} />
      </mesh>
      <mesh position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[9.45, 10.0, 96]} />
        <meshStandardMaterial color="#5c7777" roughness={0.88} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}


function OceanWaves() {
  const rings = [
    useRef<THREE.Mesh>(null),
    useRef<THREE.Mesh>(null),
    useRef<THREE.Mesh>(null),
  ];

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    rings.forEach((ring, index) => {
      const mesh = ring.current;
      if (!mesh) return;
      const phase = (elapsed * 0.075 + index / rings.length) % 1;
      const scale = 1 + phase * 0.22;
      mesh.scale.setScalar(scale);
      const material = mesh.material as THREE.MeshBasicMaterial;
      material.opacity = (1 - phase) * 0.13;
    });
  });

  return (
    <group>
      {[10.8, 12.0, 13.2].map((radius, index) => (
        <mesh
          key={radius}
          ref={rings[index]}
          position={[0, -1.245, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          renderOrder={1}
        >
          <ringGeometry args={[radius, radius + 0.12, 128]} />
          <meshBasicMaterial
            color="#55bfd4"
            transparent
            opacity={0.1}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

function Box({
  position,
  size,
  color,
  metalness = 0.24,
  roughness = 0.48,
  opacity = 1,
}: {
  position: Vec3;
  size: Vec3;
  color: string;
  metalness?: number;
  roughness?: number;
  opacity?: number;
}) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} transparent={opacity < 1} opacity={opacity} />
    </mesh>
  );
}

function Tree({ position, scale = 1, variant = 0 }: { position: Vec3; scale?: number; variant?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.38, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.15, 0.76, 10]} />
        <meshStandardMaterial color="#66513c" roughness={1} />
      </mesh>
      {variant % 2 === 0 ? (
        <>
          <mesh position={[0, 1.0, 0]} castShadow>
            <coneGeometry args={[0.62, 1.25, 12]} />
            <meshStandardMaterial color="#315d49" roughness={1} />
          </mesh>
          <mesh position={[0, 1.45, 0]} castShadow>
            <coneGeometry args={[0.43, 0.9, 12]} />
            <meshStandardMaterial color="#47765a" roughness={1} />
          </mesh>
        </>
      ) : (
        <>
          <mesh position={[0, 1.2, 0]} castShadow>
            <sphereGeometry args={[0.58, 18, 14]} />
            <meshStandardMaterial color="#426d52" roughness={1} />
          </mesh>
          <mesh position={[0.26, 1.35, -0.12]} castShadow>
            <sphereGeometry args={[0.34, 16, 12]} />
            <meshStandardMaterial color="#527e60" roughness={1} />
          </mesh>
        </>
      )}
    </group>
  );
}

function Road({ from, to, bridge = false }: { from: Vec3; to: Vec3; bridge?: boolean }) {
  const road = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const length = a.distanceTo(b);
    const angle = Math.atan2(b.z - a.z, b.x - a.x);
    return { mid, length, angle };
  }, [from, to]);

  return (
    <group position={[road.mid.x, bridge ? 0.34 : 0.12, road.mid.z]} rotation={[0, -road.angle, 0]}>
      <mesh receiveShadow>
        <boxGeometry args={[road.length, 0.08, bridge ? 0.52 : 0.34]} />
        <meshStandardMaterial color={bridge ? "#667d88" : "#374650"} roughness={0.92} />
      </mesh>
      {bridge && (
        <>
          <mesh position={[0, 0.18, -0.29]}>
            <boxGeometry args={[road.length, 0.25, 0.08]} />
            <meshStandardMaterial color="#647c87" metalness={0.35} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.18, 0.29]}>
            <boxGeometry args={[road.length, 0.25, 0.08]} />
            <meshStandardMaterial color="#647c87" metalness={0.35} roughness={0.55} />
          </mesh>
        </>
      )}
      <mesh position={[0, 0.045, 0]}>
        <boxGeometry args={[road.length * 0.96, 0.012, 0.025]} />
        <meshStandardMaterial color="#d6c59b" roughness={1} />
      </mesh>
    </group>
  );
}

function HQArchitecture() {
  return (
    <group>
      <Box position={[0, 0.25, 0]} size={[4.0, 0.28, 3.4]} color="#7b8584" />
      <Box position={[0, 0.94, 0]} size={[3.25, 1.18, 2.7]} color="#526d78" opacity={0.88} roughness={0.26} metalness={0.34} />
      <Box position={[0, 1.62, -0.05]} size={[2.45, 0.55, 2.1]} color="#71828a" opacity={0.92} roughness={0.3} metalness={0.28} />
      <Box position={[0, 1.94, -0.05]} size={[2.62, 0.11, 2.25]} color="#263b47" metalness={0.52} roughness={0.32} />
      <Box position={[0, 0.8, 1.37]} size={[2.75, 0.34, 0.06]} color="#e4ad68" metalness={0.18} roughness={0.38} />
      <Box position={[-1.52, 1.15, 0]} size={[0.12, 1.05, 2.65]} color="#b3c4c7" metalness={0.48} roughness={0.3} />
      <Box position={[1.52, 1.15, 0]} size={[0.12, 1.05, 2.65]} color="#b3c4c7" metalness={0.48} roughness={0.3} />
      <Box position={[0, 2.02, 0.58]} size={[0.9, 0.16, 0.82]} color="#3b7258" />
      <Tree position={[-0.8, 2.08, -0.65]} scale={0.48} variant={1} />
      <Tree position={[0.78, 2.08, -0.6]} scale={0.44} variant={0} />
      <mesh position={[1.75, 0.43, 1.18]} castShadow>
        <cylinderGeometry args={[0.43, 0.5, 0.18, 32]} />
        <meshStandardMaterial color="#8b9da1" metalness={0.35} roughness={0.32} />
      </mesh>
      <mesh position={[1.75, 0.62, 1.18]}>
        <cylinderGeometry args={[0.29, 0.36, 0.16, 32]} />
        <meshStandardMaterial color="#51cce0" emissive="#137f91" emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[1.75, 0.78, 1.18]}>
        <sphereGeometry args={[0.09, 16, 12]} />
        <meshStandardMaterial color="#dffcff" emissive="#51ddf2" emissiveIntensity={1.1} />
      </mesh>
    </group>
  );
}

function ConvoxBuilding() {
  return (
    <group>
      <Box position={[0, 0.38, 0]} size={[1.65, 0.76, 1.45]} color="#415d6c" />
      <Box position={[0, 0.9, 0]} size={[1.42, 0.32, 1.2]} color="#7d9398" metalness={0.4} />
      <Box position={[0, 0.55, 0.74]} size={[1.24, 0.3, 0.045]} color="#e5ad69" />
      <mesh position={[-0.42, 1.08, -0.36]} rotation={[0.22, 0, 0.35]}>
        <cylinderGeometry args={[0.3, 0.3, 0.1, 32]} />
        <meshStandardMaterial color="#a5b7c0" metalness={0.65} roughness={0.28} />
      </mesh>
      <mesh position={[0.42, 1.08, -0.36]} rotation={[0.22, 0, -0.35]}>
        <cylinderGeometry args={[0.24, 0.24, 0.09, 32]} />
        <meshStandardMaterial color="#a5b7c0" metalness={0.65} roughness={0.28} />
      </mesh>
      <mesh position={[0, 1.5, -0.52]}>
        <torusGeometry args={[0.28, 0.045, 8, 28]} />
        <meshStandardMaterial color="#51cde2" emissive="#126878" emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}

function AuraBuilding() {
  return (
    <group>
      <mesh position={[0, 0.63, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.83, 1.02, 1.18, 48]} />
        <meshStandardMaterial color="#6e8490" metalness={0.34} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.26, 0]} castShadow>
        <cylinderGeometry args={[0.72, 0.84, 0.15, 48]} />
        <meshStandardMaterial color="#253e4b" metalness={0.42} roughness={0.25} />
      </mesh>
      <mesh position={[0, 1.33, 0]}>
        <torusGeometry args={[0.68, 0.055, 10, 48]} />
        <meshStandardMaterial color="#51ddf2" emissive="#16889a" emissiveIntensity={0.42} />
      </mesh>
      <Box position={[0, 0.68, 0.84]} size={[0.9, 0.26, 0.035]} color="#e7b36f" />
    </group>
  );
}

function SpamBuilding() {
  return (
    <group>
      <Box position={[0, 0.55, 0]} size={[1.5, 1.1, 1.25]} color="#485662" metalness={0.48} roughness={0.36} />
      <Box position={[0, 1.16, 0]} size={[1.62, 0.15, 1.37]} color="#243b4a" metalness={0.6} />
      <Box position={[0, 0.57, 0.64]} size={[1.16, 0.27, 0.045]} color="#d8a363" />
      <Box position={[-0.52, 0.98, 0.65]} size={[0.08, 0.42, 0.04]} color="#51ddf2" />
      <Box position={[0.52, 0.98, 0.65]} size={[0.08, 0.42, 0.04]} color="#51ddf2" />
    </group>
  );
}

function CalculatorBuilding() {
  return (
    <group>
      <Box position={[0, 0.48, 0]} size={[1.48, 0.95, 1.35]} color="#596f79" />
      <mesh position={[0, 1.08, 0]} castShadow>
        <sphereGeometry args={[0.72, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#9aabb2" roughness={0.28} metalness={0.24} clearcoat={0.5} />
      </mesh>
      <mesh position={[0, 1.12, 0]}>
        <torusGeometry args={[0.7, 0.045, 10, 48]} />
        <meshStandardMaterial color="#51ddf2" emissive="#16889a" emissiveIntensity={0.32} />
      </mesh>
    </group>
  );
}

function WorkshopArchitecture() {
  return (
    <group>
      <Box position={[0, 0.27, 0]} size={[3.7, 0.24, 2.5]} color="#748384" />
      <Box position={[0, 0.92, 0]} size={[3.15, 1.12, 2.0]} color="#577984" opacity={0.46} metalness={0.4} roughness={0.2} />
      <Box position={[0, 1.55, 0]} size={[3.55, 0.14, 2.42]} color="#253d4a" metalness={0.62} roughness={0.28} />
      <Box position={[-0.78, 1.67, -0.15]} size={[0.88, 0.08, 1.68]} color="#1d4053" metalness={0.68} roughness={0.25} />
      <Box position={[0.28, 1.67, -0.15]} size={[0.88, 0.08, 1.68]} color="#1d4053" metalness={0.68} roughness={0.25} />
      <Box position={[1.1, 0.55, 1.07]} size={[0.95, 0.36, 0.045]} color="#e5ad69" />
      <Box position={[-1.43, 0.95, 0]} size={[0.08, 1.1, 0.08]} color="#b8c8c9" />
      <Box position={[1.43, 0.95, 0]} size={[0.08, 1.1, 0.08]} color="#b8c8c9" />
    </group>
  );
}

function CareerArchitecture() {
  return (
    <group>
      <group position={[-1.65, 0, 0]}>
        <Box position={[0, 0.42, 0]} size={[1.24, 0.84, 1.12]} color="#607783" />
        <Box position={[0, 0.9, 0]} size={[1.34, 0.12, 1.2]} color="#273e4c" />
        <Box position={[0, 0.47, 0.58]} size={[0.88, 0.24, 0.04]} color="#e1aa68" />
      </group>
      <group position={[0, 0, -0.32]}>
        <Box position={[0, 0.52, 0]} size={[1.42, 1.04, 1.26]} color="#6c7f85" />
        <Box position={[0, 1.12, 0]} size={[1.52, 0.14, 1.36]} color="#263f4b" />
        <Box position={[0, 0.56, 0.65]} size={[1.04, 0.26, 0.04]} color="#d7a463" />
      </group>
      <group position={[1.65, 0, 0]}>
        <Box position={[0, 0.56, 0]} size={[1.44, 1.12, 1.3]} color="#536d78" />
        <Box position={[0, 1.22, 0]} size={[1.62, 0.16, 1.44]} color="#283d49" />
        <Box position={[0, 0.56, 0.67]} size={[1.02, 0.28, 0.04]} color="#e3b06d" />
        <Box position={[0, 1.35, 0]} size={[0.5, 0.14, 0.48]} color="#3a725a" />
      </group>
      <Box position={[0, 0.2, 1.35]} size={[4.9, 0.16, 0.25]} color="#657b82" />
    </group>
  );
}

function AchievementArchitecture() {
  return (
    <group>
      <Box position={[0, 0.2, 0]} size={[3.25, 0.28, 2.7]} color="#8d897c" />
      <Box position={[0, 0.88, -0.1]} size={[2.72, 1.14, 2.1]} color="#8b8c86" />
      <Box position={[0, 1.5, -0.1]} size={[3.0, 0.14, 2.3]} color="#c1ad8e" />
      <Box position={[0, 0.62, 0.98]} size={[1.12, 0.72, 0.05]} color="#273e4a" />
      {[-1.03, -0.34, 0.34, 1.03].map((x) => (
        <mesh key={x} position={[x, 0.83, 1.22]} castShadow>
          <cylinderGeometry args={[0.11, 0.14, 1.17, 20]} />
          <meshStandardMaterial color="#d1c4a7" roughness={0.6} />
        </mesh>
      ))}
      <Box position={[0, 1.52, 1.02]} size={[2.5, 0.16, 0.32]} color="#d4c2a1" />
      <Box position={[0, 2.0, -0.1]} size={[1.0, 0.08, 0.84]} color="#3e7057" />
    </group>
  );
}

function ResearchArchitecture() {
  return (
    <group>
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[1.65, 1.9, 0.42, 48]} />
        <meshStandardMaterial color="#5d7078" roughness={0.68} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.56, 0]} castShadow>
        <cylinderGeometry args={[1.18, 1.38, 0.2, 48]} />
        <meshStandardMaterial color="#243d4a" metalness={0.55} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.16, 0]} castShadow>
        <sphereGeometry args={[1.16, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#657e8b" roughness={0.24} metalness={0.34} clearcoat={0.75} />
      </mesh>
      <mesh position={[0, 1.19, 0]}>
        <torusGeometry args={[1.16, 0.055, 10, 64]} />
        <meshStandardMaterial color="#51ddf2" emissive="#1ba0b5" emissiveIntensity={0.65} />
      </mesh>
      <mesh position={[0, 0.48, 1.18]}>
        <boxGeometry args={[0.8, 0.12, 0.7]} />
        <meshStandardMaterial color="#b7c2c4" metalness={0.28} roughness={0.42} />
      </mesh>
    </group>
  );
}

function ContactArchitecture() {
  return (
    <group>
      <mesh position={[0, 0.18, 0]} castShadow>
        <cylinderGeometry args={[1.8, 2.0, 0.28, 40]} />
        <meshStandardMaterial color="#6a7e7f" roughness={0.78} />
      </mesh>
      <group position={[0.45, 0.34, -0.1]}>
        <mesh position={[0, 0.48, 0]} castShadow>
          <cylinderGeometry args={[0.4, 0.56, 1.15, 32]} />
          <meshStandardMaterial color="#e1e2d8" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.32, 0]}>
          <cylinderGeometry args={[0.57, 0.57, 0.22, 32]} />
          <meshStandardMaterial color="#4d6879" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.7, 0]}>
          <cylinderGeometry args={[0.48, 0.48, 0.18, 32]} />
          <meshStandardMaterial color="#4d6879" roughness={0.55} />
        </mesh>
        <mesh position={[0, 1.0, 0]}>
          <cylinderGeometry args={[0.29, 0.35, 0.34, 24]} />
          <meshStandardMaterial color="#d6a66a" emissive="#9c612b" emissiveIntensity={0.2} />
        </mesh>
        <mesh position={[0, 1.23, 0]}>
          <sphereGeometry args={[0.18, 20, 16]} />
          <meshStandardMaterial color="#fff0cc" emissive="#e5a85f" emissiveIntensity={1.2} />
        </mesh>
        <mesh position={[0, 1.45, 0]}>
          <coneGeometry args={[0.5, 0.28, 24]} />
          <meshStandardMaterial color="#334c5c" metalness={0.45} roughness={0.3} />
        </mesh>
      </group>
      <Box position={[-0.6, 0.28, 1.42]} size={[2.3, 0.16, 0.42]} color="#617b86" />
      <Box position={[-0.6, 0.28, 1.86]} size={[2.3, 0.16, 0.42]} color="#617b86" />
      <Box position={[-0.6, 0.44, 1.42]} size={[2.3, 0.08, 0.06]} color="#d7a86e" />
      <Box position={[-0.6, 0.44, 1.86]} size={[2.3, 0.08, 0.06]} color="#d7a86e" />
      <mesh position={[-1.35, 0.44, 2.45]} rotation={[0, 0.35, 0.08]}>
        <boxGeometry args={[0.72, 0.18, 0.28]} />
        <meshStandardMaterial color="#d9e0df" roughness={0.45} metalness={0.22} />
      </mesh>
    </group>
  );
}

function SelectionRing({ radius = 1.5, active = false }: { radius?: number; active?: boolean }) {
  return (
    <mesh position={[0, 0.24, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[radius * 0.76, radius, 64]} />
      <meshBasicMaterial color={active ? "#55e4f4" : "#51b9d0"} transparent opacity={active ? 0.8 : 0.38} side={THREE.DoubleSide} />
    </mesh>
  );
}

function DistrictLabel({
  id,
  active,
  hovered,
  onSelect,
}: {
  id: DistrictId;
  active: boolean;
  hovered: boolean;
  onSelect: (id: DistrictId) => void;
}) {
  const label = DISTRICT_LABELS[id];
  return (
    <Html position={[0, 2.9, 0]} center distanceFactor={16} zIndexRange={[80, 0]}>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onSelect(id);
        }}
        className={`pointer-events-auto min-w-max rounded-md border px-3 py-2 text-left shadow-2xl backdrop-blur-xl transition-all duration-300 ${active || hovered ? "border-[#51ddf2] bg-[#0b1c2b]/95 shadow-[0_0_24px_rgba(81,221,242,0.18)]" : "border-[#6ba0b8]/35 bg-[#081521]/85 hover:border-[#51ddf2]/70"}`}
      >
        <span className="block font-mono-hud text-[9px] tracking-[0.2em] text-[#51ddf2]">{label.code} // DISTRICT</span>
        <span className="block text-[11px] font-semibold tracking-[0.08em] text-[#edf5f7]">{label.title}</span>
        <span className="mt-0.5 block font-mono-hud text-[8px] tracking-[0.12em] text-[#9aabb9]">{label.subtitle}</span>
      </button>
    </Html>
  );
}

function DistrictZone({
  id,
  position,
  activeDistrict,
  hoveredDistrict,
  radius,
  onSelectDistrict,
  onHoverDistrict,
  children,
}: {
  id: DistrictId;
  position: Vec3;
  activeDistrict: DistrictId | null;
  hoveredDistrict: DistrictId | null;
  radius: number;
  onSelectDistrict: (id: DistrictId) => void;
  onHoverDistrict: (id: DistrictId | null) => void;
  children: React.ReactNode;
}) {
  const active = activeDistrict === id;
  const hovered = hoveredDistrict === id;
  return (
    <group
      position={position}
      onClick={(event: ThreeEvent<MouseEvent>) => {
        event.stopPropagation();
        onSelectDistrict(id);
      }}
      onPointerOver={(event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation();
        onHoverDistrict(id);
      }}
      onPointerOut={(event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation();
        onHoverDistrict(null);
      }}
    >
      {children}
      {(active || hovered) && <SelectionRing radius={radius} active={active} />}
      <DistrictLabel id={id} active={active} hovered={hovered} onSelect={onSelectDistrict} />
    </group>
  );
}

function ProjectBuilding({
  id,
  position,
  selected,
  onSelect,
  onHover,
  children,
}: {
  id: string;
  position: Vec3;
  selected: boolean;
  onSelect: (id: string) => void;
  onHover: () => void;
  children: React.ReactNode;
}) {
  return (
    <group
      position={position}
      onClick={(event: ThreeEvent<MouseEvent>) => {
        event.stopPropagation();
        onSelect(id);
      }}
      onPointerOver={(event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation();
        onHover();
      }}
    >
      {children}
      {selected && <SelectionRing radius={1.08} active />}
    </group>
  );
}

function ProjectArchitecture({
  selectedProjectId,
  onSelectProject,
  onHoverDistrict,
}: {
  selectedProjectId: string;
  onSelectProject: (id: string) => void;
  onHoverDistrict: (id: DistrictId | null) => void;
}) {
  return (
    <group>
      <ProjectBuilding id="convox" position={[-1.55, 0.16, -0.35]} selected={selectedProjectId === "convox"} onSelect={onSelectProject} onHover={() => onHoverDistrict("projects")}>
        <WorldModelSlot asset="convox" fallback={<ConvoxBuilding />} />
      </ProjectBuilding>
      <ProjectBuilding id="aura" position={[0.35, 0.16, -1.35]} selected={selectedProjectId === "aura"} onSelect={onSelectProject} onHover={() => onHoverDistrict("projects")}>
        <WorldModelSlot asset="aura" fallback={<AuraBuilding />} />
      </ProjectBuilding>
      <ProjectBuilding id="spam-manager" position={[1.65, 0.16, 0.45]} selected={selectedProjectId === "spam-manager"} onSelect={onSelectProject} onHover={() => onHoverDistrict("projects")}>
        <WorldModelSlot asset="spamManager" fallback={<SpamBuilding />} />
      </ProjectBuilding>
      <ProjectBuilding id="calculator" position={[-0.4, 0.16, 1.25]} selected={selectedProjectId === "calculator"} onSelect={onSelectProject} onHover={() => onHoverDistrict("projects")}>
        <WorldModelSlot asset="calculator" fallback={<CalculatorBuilding />} />
      </ProjectBuilding>
    </group>
  );
}

function Vegetation() {
  const trees: Array<{ position: Vec3; scale: number; variant: number }> = [
    { position: [-9.0, 0.18, -2.0], scale: 0.76, variant: 0 },
    { position: [-8.7, 0.18, 3.5], scale: 0.78, variant: 1 },
    { position: [-7.2, 0.18, -5.4], scale: 0.68, variant: 0 },
    { position: [-3.1, 0.18, -6.6], scale: 0.72, variant: 1 },
    { position: [0.8, 0.18, -6.8], scale: 0.76, variant: 0 },
    { position: [3.1, 0.18, -6.6], scale: 0.64, variant: 1 },
    { position: [8.0, 0.18, -4.0], scale: 0.72, variant: 0 },
    { position: [8.8, 0.18, 2.2], scale: 0.7, variant: 1 },
    { position: [5.0, 0.18, 6.3], scale: 0.65, variant: 0 },
    { position: [-4.4, 0.18, 5.9], scale: 0.7, variant: 1 },
    { position: [-7.5, 0.18, 5.0], scale: 0.62, variant: 0 },
    { position: [2.9, 0.18, 3.0], scale: 0.54, variant: 1 },
    { position: [3.5, 0.18, -1.8], scale: 0.52, variant: 0 },
    { position: [-2.7, 0.18, 2.8], scale: 0.5, variant: 1 },
  ];
  return <>{trees.map((tree, index) => <Tree key={index} {...tree} />)}</>;
}

function DistrictLighting() {
  return (
    <>
      <pointLight position={[0, 2.5, 1.4]} color="#e5a85f" intensity={0.55} distance={5} />
      <pointLight position={[-6.0, 2.0, 0.6]} color="#d99e5e" intensity={0.3} distance={4} />
      <pointLight position={[5.0, 2.0, -4.7]} color="#51ddf2" intensity={0.38} distance={5} />
      <pointLight position={[7.2, 1.8, 4.5]} color="#e5a85f" intensity={0.45} distance={4.5} />
    </>
  );
}

function CameraRig({
  activeDistrict,
  zoom,
  orbitFocus,
  resetSignal,
}: {
  activeDistrict: DistrictId | null;
  zoom: number;
  orbitFocus: boolean;
  resetSignal?: number;
}) {
  const { camera, pointer, size, gl } = useThree();
  const desired = useRef(new THREE.Vector3(8, 22, 28));
  const target = useRef(new THREE.Vector3(0, 0.1, 0));
  const orbitAngle = useRef(0);
  const drag = useRef({ active: false, x: 0, y: 0 });
  const dragAngles = useRef({ azimuth: 0, polar: 0 });

  useEffect(() => {
    dragAngles.current = { azimuth: 0, polar: 0 };
    orbitAngle.current = 0;
  }, [resetSignal]);

  useEffect(() => {
    const canvas = gl.domElement;
    const previousTouchAction = canvas.style.touchAction;
    canvas.style.touchAction = "none";
    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      drag.current = { active: true, x: event.clientX, y: event.clientY };
      canvas.style.cursor = "grabbing";
      try { canvas.setPointerCapture(event.pointerId); } catch { /* capture is optional */ }
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!drag.current.active) return;
      const dx = event.clientX - drag.current.x;
      const dy = event.clientY - drag.current.y;
      drag.current.x = event.clientX;
      drag.current.y = event.clientY;
      dragAngles.current.azimuth -= dx / Math.max(size.width, 1) * Math.PI * 1.25;
      dragAngles.current.polar = THREE.MathUtils.clamp(
        dragAngles.current.polar + dy / Math.max(size.height, 1) * Math.PI * 0.7,
        -0.52,
        0.42
      );
    };
    const onPointerUp = (event: PointerEvent) => {
      drag.current.active = false;
      canvas.style.cursor = "grab";
      try {
        if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      } catch { /* capture may already be released */ }
    };
    const onContextMenu = (event: Event) => event.preventDefault();

    canvas.style.cursor = "grab";
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("contextmenu", onContextMenu);
    return () => {
      canvas.style.cursor = "";
      canvas.style.touchAction = previousTouchAction;
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("contextmenu", onContextMenu);
    };
  }, [gl, size.width, size.height]);

  useFrame((_, delta) => {
    const focus = activeDistrict ? DISTRICT_POSITIONS[activeDistrict] : [0, 0, 0] as Vec3;
    const aspect = size.width / Math.max(size.height, 1);
    const fitFactor = aspect < 0.85 ? 1.5 : aspect < 1.25 ? 1.22 : 1;
    const distance = (29 / Math.max(zoom, 1)) * fitFactor;
    const detailed = Boolean(activeDistrict && orbitFocus);

    if (detailed) orbitAngle.current += delta * 0.13;
    else orbitAngle.current = 0;

    // Preserve an overview-safe target while a drawer is open.
    const targetFocus = detailed ? focus : [0, 0, 0] as Vec3;
    target.current.set(targetFocus[0], detailed ? 0.8 : 0.15, targetFocus[2]);

    const baseTheta = Math.atan2(0.25, 0.94);
    const basePolar = Math.acos(0.72 / Math.sqrt(0.25 * 0.25 + 0.72 * 0.72 + 0.94 * 0.94));
    const theta = baseTheta + dragAngles.current.azimuth + orbitAngle.current + pointer.x * 0.035;
    const polar = THREE.MathUtils.clamp(basePolar + dragAngles.current.polar + pointer.y * 0.025, 0.46, 1.32);
    const radius = distance * Math.sqrt(0.25 * 0.25 + 0.72 * 0.72 + 0.94 * 0.94);
    const horizontal = Math.sin(polar) * radius;

    desired.current.set(
      target.current.x + Math.sin(theta) * horizontal,
      target.current.y + Math.cos(polar) * radius,
      target.current.z + Math.cos(theta) * horizontal
    );

    camera.position.lerp(desired.current, 1 - Math.exp(-delta * 3.1));
    camera.lookAt(target.current);
  });

  return null;
}


const WALK_SPEED = 3.25;
const SPRINT_SPEED = 5.1;
const TURN_SPEED = 2.15;
const PLAYER_SPAWN: Vec3 = [0, 0.24, 3.25];

const DISTRICT_COLLIDERS: Array<{ id: DistrictId; radius: number }> = [
  { id: "central", radius: 1.9 },
  { id: "projects", radius: 2.35 },
  { id: "workshop", radius: 1.85 },
  { id: "career", radius: 2.15 },
  { id: "achievements", radius: 1.85 },
  { id: "research", radius: 1.8 },
  { id: "contact", radius: 1.85 },
];

function ProceduralExplorerAvatar() {
  return (
    <group>
      {/* Original neutral explorer avatar; replace with an AI-generated GLB when ready. */}
      <mesh position={[0, 0.92, 0]} castShadow>
        <capsuleGeometry args={[0.28, 0.7, 5, 12]} />
        <meshStandardMaterial color="#d5a56d" roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.63, 0]} castShadow>
        <sphereGeometry args={[0.26, 20, 16]} />
        <meshStandardMaterial color="#d2b08f" roughness={0.78} />
      </mesh>
      <mesh position={[0, 1.78, -0.025]} castShadow>
        <sphereGeometry args={[0.265, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
        <meshStandardMaterial color="#263746" roughness={0.88} />
      </mesh>
      <mesh position={[0, 1.02, 0.29]} castShadow>
        <boxGeometry args={[0.32, 0.46, 0.12]} />
        <meshStandardMaterial color="#315b70" roughness={0.72} />
      </mesh>
      <mesh position={[-0.12, 0.33, 0]} castShadow>
        <capsuleGeometry args={[0.105, 0.38, 4, 8]} />
        <meshStandardMaterial color="#263746" roughness={0.88} />
      </mesh>
      <mesh position={[0.12, 0.33, 0]} castShadow>
        <capsuleGeometry args={[0.105, 0.38, 4, 8]} />
        <meshStandardMaterial color="#263746" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.99, -0.2]} castShadow>
        <boxGeometry args={[0.32, 0.4, 0.13]} />
        <meshStandardMaterial color="#a9855c" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.075, 0]}>
        <cylinderGeometry args={[0.55, 0.55, 0.025, 28]} />
        <meshBasicMaterial color="#51ddf2" transparent opacity={0.28} />
      </mesh>
    </group>
  );
}

function ExplorerAvatar() {
  return (
    <WorldModelSlot
      asset="explorer"
      fallback={<ProceduralExplorerAvatar />}
    />
  );
}

function ExplorerController({
  enabled,
  paused,
  mobileMove,
  mobileJump,
  resetSignal,
  onInteract,
}: {
  enabled: boolean;
  paused: boolean;
  mobileMove: "forward" | "backward" | "left" | "right" | null;
  mobileJump: boolean;
  resetSignal?: number;
  onInteract: (id: DistrictId) => void;
}) {
  const avatar = useRef<THREE.Group>(null);
  const keys = useRef(new Set<string>());
  const yaw = useRef(0);
  const nearbyRef = useRef<DistrictId | null>(null);
  const lookDrag = useRef({ active: false, x: 0 });
  const walkPhase = useRef(0);
  const jumpRequested = useRef(false);
  const verticalVelocity = useRef(0);
  const grounded = useRef(true);
  const mobileMoveRef = useRef<"forward" | "backward" | "left" | "right" | null>(null);
  const [nearbyDistrict, setNearbyDistrict] = useState<DistrictId | null>(null);
  const onInteractRef = useRef(onInteract);
  const { camera, gl } = useThree();

  useEffect(() => {
    onInteractRef.current = onInteract;
  }, [onInteract]);

  useEffect(() => {
    mobileMoveRef.current = mobileMove;
  }, [mobileMove]);

  useEffect(() => {
    if (mobileJump) jumpRequested.current = true;
  }, [mobileJump]);

  useEffect(() => {
    if (!avatar.current) return;
    avatar.current.position.set(...PLAYER_SPAWN);
    yaw.current = 0;
    verticalVelocity.current = 0;
    grounded.current = true;
    jumpRequested.current = false;
  }, [resetSignal]);

  useEffect(() => {
    if (!enabled) {
      keys.current.clear();
      setNearbyDistrict(null);
      nearbyRef.current = null;
      return;
    }

    const canvas = gl.domElement;
    const previousTabIndex = canvas.tabIndex;
    const previousTouchAction = canvas.style.touchAction;
    canvas.tabIndex = 0;
    canvas.style.touchAction = "none";
    canvas.focus();

    const ignoredTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      return Boolean(target.closest("input, textarea, select, button, a, [contenteditable='true']"));
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (paused || ignoredTarget(event.target) || document.activeElement !== canvas) return;
      const key = event.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", "shift", " "].includes(key)) {
        event.preventDefault();
        keys.current.add(key);
      }
      if (key === " " && grounded.current) {
        jumpRequested.current = true;
      }
      if (key === "e" && nearbyRef.current) {
        event.preventDefault();
        onInteractRef.current(nearbyRef.current);
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      keys.current.delete(event.key.toLowerCase());
    };

    const onBlur = () => {
      keys.current.clear();
      lookDrag.current.active = false;
      canvas.style.cursor = "grab";
    };
    const focusCanvas = (event: PointerEvent) => {
      canvas.focus();
      if (event.button !== 0) return;
      lookDrag.current = { active: true, x: event.clientX };
      canvas.style.cursor = "grabbing";
      try { canvas.setPointerCapture(event.pointerId); } catch { /* optional */ }
    };
    const onLookMove = (event: PointerEvent) => {
      if (!lookDrag.current.active) return;
      const deltaX = event.clientX - lookDrag.current.x;
      lookDrag.current.x = event.clientX;
      yaw.current -= deltaX * 0.006;
    };
    const endLook = (event: PointerEvent) => {
      lookDrag.current.active = false;
      canvas.style.cursor = "grab";
      try {
        if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      } catch { /* optional */ }
    };

    canvas.style.cursor = "grab";
    canvas.addEventListener("pointerdown", focusCanvas);
    canvas.addEventListener("pointermove", onLookMove);
    canvas.addEventListener("pointerup", endLook);
    canvas.addEventListener("pointercancel", endLook);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);

    return () => {
      canvas.removeEventListener("pointerdown", focusCanvas);
      canvas.removeEventListener("pointermove", onLookMove);
      canvas.removeEventListener("pointerup", endLook);
      canvas.removeEventListener("pointercancel", endLook);
      canvas.style.touchAction = previousTouchAction;
      canvas.style.cursor = "";
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      canvas.tabIndex = previousTabIndex;
      keys.current.clear();
    };
  }, [enabled, paused, gl]);

  useFrame((_, delta) => {
    if (!enabled || paused || !avatar.current) return;

    const input = keys.current;
    const mobile = mobileMoveRef.current;
    if (input.has("a") || input.has("arrowleft") || mobile === "left") yaw.current += TURN_SPEED * delta;
    if (input.has("d") || input.has("arrowright") || mobile === "right") yaw.current -= TURN_SPEED * delta;

    const forward = new THREE.Vector3(Math.sin(yaw.current), 0, -Math.cos(yaw.current));
    const backward = forward.clone().negate();
    const direction = new THREE.Vector3();

    if (input.has("w") || input.has("arrowup") || mobile === "forward") direction.add(forward);
    if (input.has("s") || input.has("arrowdown") || mobile === "backward") direction.add(backward);

    if (direction.lengthSq() > 0) {
      direction.normalize();
      const speed = input.has("shift") ? SPRINT_SPEED : WALK_SPEED;
      const nextX = avatar.current.position.x + direction.x * speed * delta;
      const nextZ = avatar.current.position.z + direction.z * speed * delta;

      // Elliptical walkable boundary keeps the explorer on the miniature island.
      const insideIsland = (nextX * nextX) / 105 + (nextZ * nextZ) / 67 < 0.91;
      const insideBuilding = DISTRICT_COLLIDERS.some(({ id, radius }) => {
        const p = DISTRICT_POSITIONS[id];
        return Math.hypot(nextX - p[0], nextZ - p[2]) < radius;
      });

      if (insideIsland && !insideBuilding) {
        avatar.current.position.x = nextX;
        avatar.current.position.z = nextZ;
      }
    }

    if (jumpRequested.current && grounded.current) {
      verticalVelocity.current = 5.15;
      grounded.current = false;
      jumpRequested.current = false;
    }

    if (!grounded.current) {
      avatar.current.position.y += verticalVelocity.current * delta;
      verticalVelocity.current -= 12.5 * delta;
      if (avatar.current.position.y <= PLAYER_SPAWN[1]) {
        avatar.current.position.y = PLAYER_SPAWN[1];
        verticalVelocity.current = 0;
        grounded.current = true;
      }
    }

    const moving = direction.lengthSq() > 0;
    if (moving) walkPhase.current += delta * 11;
    else walkPhase.current = THREE.MathUtils.damp(walkPhase.current, 0, 3.5, delta);

    const visual = avatar.current.children[0];
    if (visual) {
      const bob = moving ? Math.sin(walkPhase.current) * 0.045 : 0;
      visual.position.y = THREE.MathUtils.damp(visual.position.y, bob, moving ? 11 : 4, delta);
      visual.rotation.z = THREE.MathUtils.damp(
        visual.rotation.z,
        moving ? Math.sin(walkPhase.current * 0.5) * 0.035 : 0,
        5,
        delta
      );
    }

    avatar.current.rotation.y = yaw.current;

    const playerPosition = avatar.current.position;
    let nearest: DistrictId | null = null;
    let nearestDistance = Number.POSITIVE_INFINITY;

    (Object.keys(DISTRICT_POSITIONS) as DistrictId[]).forEach((id) => {
      const p = DISTRICT_POSITIONS[id];
      const distance = Math.hypot(playerPosition.x - p[0], playerPosition.z - p[2]);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = id;
      }
    });

    const nextNearby = nearestDistance < 3.7 ? nearest : null;
    if (nextNearby !== nearbyRef.current) {
      nearbyRef.current = nextNearby;
      setNearbyDistrict(nextNearby);
    }

    // Third-person follow camera with a smooth shoulder-height offset.
    const behind = forward.clone().multiplyScalar(-5.6);
    const desiredCamera = new THREE.Vector3(
      playerPosition.x + behind.x,
      playerPosition.y + 3.25,
      playerPosition.z + behind.z
    );
    camera.position.lerp(desiredCamera, 1 - Math.exp(-delta * 4.2));
    const lookTarget = new THREE.Vector3(
      playerPosition.x + forward.x * 1.8,
      playerPosition.y + 1.15,
      playerPosition.z + forward.z * 1.8
    );
    camera.lookAt(lookTarget);
  });

  return (
    <group ref={avatar} position={PLAYER_SPAWN} visible={enabled}>
      <ExplorerAvatar />
      {nearbyDistrict && (
        <Html position={[0, 2.55, 0]} center distanceFactor={13} zIndexRange={[90, 0]}>
          <div className="pointer-events-none whitespace-nowrap rounded-md border border-[#51ddf2]/55 bg-[#081725]/95 px-3 py-2 text-center shadow-[0_0_26px_rgba(81,221,242,0.18)] backdrop-blur-xl">
            <span className="block font-mono-hud text-[9px] tracking-[0.17em] text-[#51ddf2]">
              NEARBY DISTRICT
            </span>
            <span className="mt-0.5 block text-[11px] font-semibold text-[#edf5f7]">
              {DISTRICT_LABELS[nearbyDistrict].title}
            </span>
            <span className="mt-1 block font-mono-hud text-[9px] tracking-[0.12em] text-[#e5a85f]">
              PRESS E TO INTERACT
            </span>
          </div>
        </Html>
      )}
    </group>
  );
}

function WorldContents({
  activeDistrict,
  hoveredDistrict,
  zoom,
  autoRotate,
  orbitFocus,
  explorationMode,
  mobileMove,
  mobileJump,
  selectedProjectId,
  resetSignal,
  onSelectDistrict,
  onSelectProject,
  onHoverDistrict,
  onInteract,
}: ZeusWorldSceneProps) {
  const world = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!world.current) return;
    if (explorationMode === "character") {
      world.current.rotation.y = THREE.MathUtils.damp(world.current.rotation.y, 0, 3.2, delta);
    } else if (autoRotate && !activeDistrict && !orbitFocus) {
      world.current.rotation.y += delta * 0.006;
    } else {
      world.current.rotation.y = THREE.MathUtils.damp(world.current.rotation.y, 0, 2.2, delta);
    }
  });

  return (
    <>
      <color attach="background" args={["#071321"]} />
      <fog attach="fog" args={["#071321", 28, 58]} />
      <ambientLight intensity={0.62} />
      <hemisphereLight args={["#b9d9e8", "#182a25", 1.05]} />
      <directionalLight
        position={[-8, 18, 12]}
        intensity={2.1}
        color="#e5edf0"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-bias={-0.00018}
      />
      <directionalLight position={[10, 10, -8]} intensity={0.55} color="#4e9db4" />
      <mesh position={[0, -1.28, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#071a2b" metalness={0.36} roughness={0.38} />
      </mesh>
      <OceanWaves />

      <group ref={world}>
        <IslandTerrain />

        <Road from={[0, 0.16, 0]} to={[-5.9, 0.16, 0.9]} bridge />
        <Road from={[0, 0.16, 0]} to={[-4.2, 0.16, -4.55]} />
        <Road from={[0, 0.16, 0]} to={[1.25, 0.16, 4.6]} bridge />
        <Road from={[0, 0.16, 0]} to={[6.0, 0.16, 0.55]} />
        <Road from={[0, 0.16, 0]} to={[5.0, 0.16, -4.75]} bridge />
        <Road from={[1.25, 0.16, 4.6]} to={[7.15, 0.16, 4.55]} />

        <DistrictZone
          id="central"
          position={DISTRICT_POSITIONS.central}
          activeDistrict={activeDistrict}
          hoveredDistrict={hoveredDistrict}
          radius={2.65}
          onSelectDistrict={onSelectDistrict}
          onHoverDistrict={onHoverDistrict}
        >
          <WorldModelSlot asset="central" fallback={<HQArchitecture />} />
        </DistrictZone>

        <DistrictZone
          id="projects"
          position={DISTRICT_POSITIONS.projects}
          activeDistrict={activeDistrict}
          hoveredDistrict={hoveredDistrict}
          radius={2.9}
          onSelectDistrict={onSelectDistrict}
          onHoverDistrict={onHoverDistrict}
        >
          <ProjectArchitecture
            selectedProjectId={selectedProjectId}
            onSelectProject={onSelectProject}
            onHoverDistrict={onHoverDistrict}
          />
        </DistrictZone>

        <DistrictZone
          id="workshop"
          position={DISTRICT_POSITIONS.workshop}
          activeDistrict={activeDistrict}
          hoveredDistrict={hoveredDistrict}
          radius={2.5}
          onSelectDistrict={onSelectDistrict}
          onHoverDistrict={onHoverDistrict}
        >
          <WorldModelSlot asset="workshop" fallback={<WorkshopArchitecture />} />
        </DistrictZone>

        <DistrictZone
          id="career"
          position={DISTRICT_POSITIONS.career}
          activeDistrict={activeDistrict}
          hoveredDistrict={hoveredDistrict}
          radius={3.0}
          onSelectDistrict={onSelectDistrict}
          onHoverDistrict={onHoverDistrict}
        >
          <WorldModelSlot asset="careerAvenue" fallback={<CareerArchitecture />} />
        </DistrictZone>

        <DistrictZone
          id="achievements"
          position={DISTRICT_POSITIONS.achievements}
          activeDistrict={activeDistrict}
          hoveredDistrict={hoveredDistrict}
          radius={2.5}
          onSelectDistrict={onSelectDistrict}
          onHoverDistrict={onHoverDistrict}
        >
          <WorldModelSlot asset="achievementHall" fallback={<AchievementArchitecture />} />
        </DistrictZone>

        <DistrictZone
          id="research"
          position={DISTRICT_POSITIONS.research}
          activeDistrict={activeDistrict}
          hoveredDistrict={hoveredDistrict}
          radius={2.15}
          onSelectDistrict={onSelectDistrict}
          onHoverDistrict={onHoverDistrict}
        >
          <WorldModelSlot asset="researchObservatory" fallback={<ResearchArchitecture />} />
        </DistrictZone>

        <DistrictZone
          id="contact"
          position={DISTRICT_POSITIONS.contact}
          activeDistrict={activeDistrict}
          hoveredDistrict={hoveredDistrict}
          radius={2.35}
          onSelectDistrict={onSelectDistrict}
          onHoverDistrict={onHoverDistrict}
        >
          <WorldModelSlot asset="contactPort" fallback={<ContactArchitecture />} />
        </DistrictZone>

        <Vegetation />
        <DistrictLighting />
        <ExplorerController enabled={explorationMode === "character"} paused={Boolean(activeDistrict)} mobileMove={mobileMove} mobileJump={mobileJump} resetSignal={resetSignal} onInteract={onInteract} />
      </group>
      {explorationMode === "camera" && (
        <CameraRig activeDistrict={activeDistrict} zoom={zoom} orbitFocus={orbitFocus} resetSignal={resetSignal} />
      )}
    </>
  );
}

class WebGLErrorBoundary extends Component<
  { children: ReactNode; onError?: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

export default function ZeusWorldScene(props: ZeusWorldSceneProps) {
  const { onWebGLError } = props;

  return (
    <div className="absolute inset-0 overflow-hidden">
      <WebGLErrorBoundary onError={onWebGLError}>
        <Canvas
          shadows
          dpr={[1, 1.45]}
          camera={{ position: [8, 22, 28], fov: 34, near: 0.1, far: 120 }}
          gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            gl.outputColorSpace = THREE.SRGBColorSpace;
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.12;
            gl.shadowMap.enabled = true;
            gl.shadowMap.type = THREE.PCFSoftShadowMap;
            gl.domElement.addEventListener("webglcontextlost", (event) => {
              event.preventDefault();
              onWebGLError?.();
            });
          }}
          fallback={
            <img
              src="/images/zeus-world-map.jpg"
              alt="ZEUS miniature world with seven portfolio districts"
              className="h-full w-full object-cover"
            />
          }
        >
          <Suspense fallback={null}>
            <WorldContents {...props} />
          </Suspense>
        </Canvas>
      </WebGLErrorBoundary>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_42%,rgba(7,19,33,0.48)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#071321]/55 to-transparent" />
    </div>
  );
}
