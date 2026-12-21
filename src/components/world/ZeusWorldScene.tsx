"use client";

import Image from "next/image";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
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
  quality?: "low" | "medium" | "high";
  onZoomChange?: (nextZoom: number) => void;
  onSelectDistrict: (id: DistrictId) => void;
  onSelectProject: (id: string) => void;
  onHoverDistrict: (id: DistrictId | null) => void;
  onInteract: (id: DistrictId) => void;
  onWebGLError?: () => void;
}

const DISTRICT_POSITIONS: Record<DistrictId, Vec3> = {
  central: [0, 0.2, 0],
  projects: [-5.8, 0.2, 0.85],
  workshop: [-3.9, 0.2, -4.65],
  career: [1.3, 0.2, 4.65],
  achievements: [6.05, 0.2, 0.45],
  research: [4.85, 0.2, -4.65],
  contact: [7.0, 0.2, 4.45],
};

const DISTRICT_LABELS: Record<
  DistrictId,
  { code: string; title: string; subtitle: string; height: number }
> = {
  central: {
    code: "01",
    title: "ZEUS CENTRAL",
    subtitle: "About the Developer",
    height: 3.45,
  },
  projects: {
    code: "02",
    title: "PROJECT DISTRICT",
    subtitle: "Featured Projects",
    height: 2.55,
  },
  workshop: {
    code: "03",
    title: "TECHNOLOGY WORKSHOP",
    subtitle: "Skills & Stack",
    height: 2.7,
  },
  career: {
    code: "04",
    title: "CAREER AVENUE",
    subtitle: "Experience & Education",
    height: 2.35,
  },
  achievements: {
    code: "05",
    title: "ACHIEVEMENT HALL",
    subtitle: "Achievements & Certifications",
    height: 2.65,
  },
  research: {
    code: "06",
    title: "RESEARCH OBSERVATORY",
    subtitle: "Publication",
    height: 4.15,
  },
  contact: {
    code: "07",
    title: "CONTACT PORT",
    subtitle: "Contact & Socials",
    height: 2.95,
  },
};

function makeIslandShape() {
  const points = [
    [-10.4, -4.6],
    [-9.3, -6.7],
    [-6.3, -8.1],
    [-2.5, -8.5],
    [1.1, -8.25],
    [4.8, -7.5],
    [8.2, -5.85],
    [10.2, -3.0],
    [10.65, 0.45],
    [9.45, 4.0],
    [7.2, 6.45],
    [4.15, 7.9],
    [0.8, 8.45],
    [-3.0, 7.9],
    [-6.55, 6.4],
    [-9.05, 3.85],
    [-10.55, 0.45],
  ];
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) {
    shape.lineTo(points[i][0], points[i][1]);
  }
  shape.closePath();
  return shape;
}

/** Procedural compass turntable texture matching the 2D reference 360° degree ring. */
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

  // Outer fine cyan ring
  ctx.strokeStyle = "rgba(81, 221, 242, 0.52)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 468, 0, Math.PI * 2);
  ctx.stroke();

  // Inner subtle ring
  ctx.strokeStyle = "rgba(81, 221, 242, 0.2)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 444, 0, Math.PI * 2);
  ctx.stroke();

  // Degree tick marks
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const isMajor = deg % 90 === 0;
    const isMid = deg % 30 === 0;
    const rInner = isMajor ? 430 : isMid ? 438 : 446;
    const rOuter = 468;
    ctx.strokeStyle = isMajor
      ? "rgba(81, 221, 242, 0.9)"
      : isMid
      ? "rgba(81, 221, 242, 0.55)"
      : "rgba(81, 221, 242, 0.26)";
    ctx.lineWidth = isMajor ? 3.5 : isMid ? 2 : 1.2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * rInner, cy + Math.sin(rad) * rInner);
    ctx.lineTo(cx + Math.cos(rad) * rOuter, cy + Math.sin(rad) * rOuter);
    ctx.stroke();
  }

  // Cardinal degree labels
  ctx.fillStyle = "rgba(233, 240, 245, 0.78)";
  ctx.font = "600 22px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const labels = [
    { deg: -90, text: "0°" },
    { deg: 0, text: "90°" },
    { deg: 90, text: "180°" },
    { deg: 180, text: "270°" },
  ];
  labels.forEach(({ deg, text }) => {
    const rad = (deg * Math.PI) / 180;
    ctx.fillText(text, cx + Math.cos(rad) * 492, cy + Math.sin(rad) * 492);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function Box({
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

function StreetLamp({ position }: { position: Vec3 }) {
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
          emissive="#e5a85f"
          emissiveIntensity={1.6}
        />
      </mesh>
    </group>
  );
}

function RockCluster({
  position,
  scale = 1,
  rotation = 0,
}: {
  position: Vec3;
  scale?: number;
  rotation?: number;
}) {
  return (
    <group position={position} scale={scale} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.42, 0]} />
        <meshStandardMaterial color="#424d56" roughness={0.94} metalness={0.08} />
      </mesh>
      <mesh position={[0.32, 0.12, 0.18]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.26, 0]} />
        <meshStandardMaterial color="#515c66" roughness={0.96} metalness={0.06} />
      </mesh>
      <mesh position={[-0.26, 0.14, -0.14]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.22, 0]} />
        <meshStandardMaterial color="#37414a" roughness={0.95} metalness={0.08} />
      </mesh>
    </group>
  );
}

function Tree({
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

function Sailboat({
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
    <group
      ref={ref}
      position={position}
      rotation={[0, rotation, 0]}
      scale={scale}
    >
      {/* Hull */}
      <mesh position={[0, 0.08, 0]} castShadow>
        <boxGeometry args={[0.42, 0.14, 1.05]} />
        <meshStandardMaterial color="#dde6ec" roughness={0.35} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.17, -0.05]} castShadow>
        <boxGeometry args={[0.32, 0.1, 0.56]} />
        <meshStandardMaterial color="#274052" roughness={0.4} metalness={0.35} />
      </mesh>
      {/* Cabin light */}
      <mesh position={[0, 0.18, 0.24]}>
        <boxGeometry args={[0.24, 0.045, 0.03]} />
        <meshStandardMaterial
          color="#ffe6b5"
          emissive="#e5a85f"
          emissiveIntensity={0.9}
        />
      </mesh>
      {/* Mast */}
      <mesh position={[0, 0.56, 0.06]} castShadow>
        <cylinderGeometry args={[0.015, 0.02, 0.85, 8]} />
        <meshStandardMaterial color="#9fb0bd" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Sail */}
      <mesh position={[0, 0.56, -0.14]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <coneGeometry args={[0.26, 0.72, 3]} />
        <meshStandardMaterial color="#e8f1f6" roughness={0.72} />
      </mesh>
    </group>
  );
}

function IslandTerrain() {
  const geometries = useMemo(() => {
    const shape = makeIslandShape();
    const rock = new THREE.ExtrudeGeometry(shape, {
      depth: 1.4,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.34,
      bevelThickness: 0.28,
      curveSegments: 10,
    });
    rock.rotateX(-Math.PI / 2);
    // depth (1.4) + top bevel (0.28) = 1.68 -> top sits cleanly at y = +0.14
    rock.translate(0, -1.54, 0);

    const beachShape = makeIslandShape();
    const beach = new THREE.ShapeGeometry(beachShape, 14);
    beach.scale(0.985, 0.985, 1);
    beach.rotateX(-Math.PI / 2);
    beach.translate(0, 0.18, 0);

    const grassShape = makeIslandShape();
    const grass = new THREE.ShapeGeometry(grassShape, 14);
    grass.scale(0.935, 0.935, 1);
    grass.rotateX(-Math.PI / 2);
    grass.translate(0, 0.22, 0);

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
      {/* Basalt coastal rock base */}
      <mesh geometry={geometries.rock} castShadow receiveShadow>
        <meshStandardMaterial color="#374550" roughness={0.93} metalness={0.08} />
      </mesh>
      {/* Sandy coves & shoreline */}
      <mesh geometry={geometries.beach} receiveShadow>
        <meshStandardMaterial color="#b39c78" roughness={0.95} />
      </mesh>
      {/* Lush dark-emerald terrain */}
      <mesh geometry={geometries.grass} receiveShadow>
        <meshStandardMaterial color="#325041" roughness={0.98} />
      </mesh>
      {/* Subtle central raised plateau */}
      <mesh position={[0, 0.21, 0]} receiveShadow>
        <cylinderGeometry args={[3.15, 3.55, 0.16, 48]} />
        <meshStandardMaterial color="#3a5948" roughness={0.95} />
      </mesh>
      {/* Rocky cliff headland for Research Observatory */}
      <mesh position={[4.85, 0.45, -4.65]} castShadow receiveShadow>
        <cylinderGeometry args={[1.95, 2.55, 0.9, 10]} />
        <meshStandardMaterial color="#455059" roughness={0.95} metalness={0.08} />
      </mesh>
      {/* Coastal rocks around island edge */}
      <RockCluster position={[-9.2, -0.35, -3.5]} scale={1.45} rotation={0.5} />
      <RockCluster position={[-8.6, -0.45, 5.2]} scale={1.2} rotation={1.7} />
      <RockCluster position={[-2.2, -0.5, 7.6]} scale={1.1} rotation={2.3} />
      <RockCluster position={[7.4, -0.45, -5.8]} scale={1.35} rotation={0.9} />
      <RockCluster position={[9.4, -0.4, 2.0]} scale={1.2} rotation={2.9} />
      <RockCluster position={[3.2, -0.5, -7.4]} scale={1.15} rotation={1.2} />
      {/* Coastal waterfalls cascading into the ocean */}
      <mesh position={[-3.2, -0.5, 7.65]} rotation={[-0.12, 0, 0]}>
        <boxGeometry args={[0.72, 1.38, 0.12]} />
        <meshStandardMaterial
          color="#8fe8ff"
          emissive="#39b8d4"
          emissiveIntensity={0.65}
          transparent
          opacity={0.78}
        />
      </mesh>
      <mesh position={[5.95, -0.35, -3.55]} rotation={[0.12, 0.85, 0]}>
        <boxGeometry args={[0.58, 1.28, 0.1]} />
        <meshStandardMaterial
          color="#8fe8ff"
          emissive="#39b8d4"
          emissiveIntensity={0.65}
          transparent
          opacity={0.76}
        />
      </mesh>
      {/* Coastal shallow-water foam halo */}
      <mesh position={[0, -1.19, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[9.95, 10.65, 96]} />
        <meshStandardMaterial
          color="#3a7c8c"
          transparent
          opacity={0.32}
          roughness={0.5}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

function OceanTurntable() {
  const compassTexture = useMemo(() => createCompassTexture(), []);
  const rings = [
    useRef<THREE.Mesh>(null),
    useRef<THREE.Mesh>(null),
    useRef<THREE.Mesh>(null),
  ];

  useEffect(() => {
    return () => {
      compassTexture?.dispose();
    };
  }, [compassTexture]);

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    rings.forEach((ring, index) => {
      const mesh = ring.current;
      if (!mesh) return;
      const phase = (elapsed * 0.065 + index / rings.length) % 1;
      mesh.scale.setScalar(1 + phase * 0.16);
      const material = mesh.material as THREE.MeshBasicMaterial;
      material.opacity = (1 - phase) * 0.14;
    });
  });

  return (
    <group>
      {/* Circular turntable pedestal rim */}
      <mesh position={[0, -1.42, 0]} receiveShadow>
        <cylinderGeometry args={[12.85, 13.15, 0.24, 96]} />
        <meshStandardMaterial color="#0b1826" metalness={0.62} roughness={0.36} />
      </mesh>
      <mesh position={[0, -1.29, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[12.65, 12.86, 128]} />
        <meshBasicMaterial
          color="#51ddf2"
          transparent
          opacity={0.35}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 360° compass degree ring matching the reference images */}
      {compassTexture && (
        <mesh position={[0, -1.22, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[28.5, 28.5]} />
          <meshBasicMaterial
            map={compassTexture}
            transparent
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Animated shoreline ripple rings */}
      {[10.75, 11.4, 12.0].map((radius, index) => (
        <mesh
          key={radius}
          ref={rings[index]}
          position={[0, -1.24, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          renderOrder={1}
        >
          <ringGeometry args={[radius, radius + 0.09, 128]} />
          <meshBasicMaterial
            color="#51ddf2"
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

function Road({
  from,
  to,
  bridge = false,
}: {
  from: Vec3;
  to: Vec3;
  bridge?: boolean;
}) {
  const road = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const length = a.distanceTo(b);
    const angle = Math.atan2(b.z - a.z, b.x - a.x);
    return { mid, length, angle };
  }, [from, to]);

  return (
    <group
      position={[road.mid.x, bridge ? 0.36 : 0.24, road.mid.z]}
      rotation={[0, -road.angle, 0]}
    >
      <mesh receiveShadow>
        <boxGeometry args={[road.length, 0.08, bridge ? 0.58 : 0.44]} />
        <meshStandardMaterial
          color={bridge ? "#566a78" : "#2d3740"}
          roughness={0.88}
        />
      </mesh>
      {/* Subtle lane center line */}
      <mesh position={[0, 0.046, 0]}>
        <boxGeometry args={[road.length * 0.92, 0.01, 0.028]} />
        <meshStandardMaterial color="#cfd8df" roughness={0.9} />
      </mesh>
      {bridge && (
        <>
          <mesh position={[0, 0.17, -0.3]}>
            <boxGeometry args={[road.length, 0.22, 0.07]} />
            <meshStandardMaterial
              color="#7a8d9a"
              metalness={0.42}
              roughness={0.42}
            />
          </mesh>
          <mesh position={[0, 0.17, 0.3]}>
            <boxGeometry args={[road.length, 0.22, 0.07]} />
            <meshStandardMaterial
              color="#7a8d9a"
              metalness={0.42}
              roughness={0.42}
            />
          </mesh>
          {/* Glowing cyan bridge edge strips */}
          <mesh position={[0, 0.29, -0.3]}>
            <boxGeometry args={[road.length, 0.03, 0.05]} />
            <meshStandardMaterial
              color="#51ddf2"
              emissive="#51ddf2"
              emissiveIntensity={0.85}
            />
          </mesh>
          <mesh position={[0, 0.29, 0.3]}>
            <boxGeometry args={[road.length, 0.03, 0.05]} />
            <meshStandardMaterial
              color="#51ddf2"
              emissive="#51ddf2"
              emissiveIntensity={0.85}
            />
          </mesh>
        </>
      )}
    </group>
  );
}

/** 01 — ZEUS Central HQ matching the reference multi-tiered glass HQ with cyan pyramid skylight & fountain. */
function HQArchitecture() {
  return (
    <group>
      {/* Stepped stone plaza base */}
      <Box position={[0, 0.18, 0]} size={[4.4, 0.24, 3.8]} color="#88939a" roughness={0.78} />
      <Box position={[0, 0.32, 0]} size={[3.95, 0.14, 3.35]} color="#9aa4ab" roughness={0.7} />

      {/* Lower main glass & limestone tier */}
      <Box
        position={[0, 0.88, -0.1]}
        size={[3.2, 1.0, 2.55]}
        color="#47667c"
        metalness={0.55}
        roughness={0.22}
      />
      {/* Warm amber lobby entrance */}
      <Box
        position={[0, 0.62, 1.19]}
        size={[1.35, 0.44, 0.06]}
        color="#ffe5b4"
        emissive="#e5a85f"
        emissiveIntensity={1.05}
      />
      {/* Violet-blue architectural side glass bands */}
      <Box
        position={[-1.08, 0.9, 1.19]}
        size={[0.68, 0.52, 0.04]}
        color="#9d99f5"
        emissive="#7e7be8"
        emissiveIntensity={0.68}
      />
      <Box
        position={[1.08, 0.9, 1.19]}
        size={[0.68, 0.52, 0.04]}
        color="#9d99f5"
        emissive="#7e7be8"
        emissiveIntensity={0.68}
      />
      {/* Concrete corner columns */}
      {[
        [-1.56, 0.92, 1.14],
        [1.56, 0.92, 1.14],
        [-1.56, 0.92, -1.32],
        [1.56, 0.92, -1.32],
      ].map((pos, idx) => (
        <Box
          key={idx}
          position={pos as Vec3}
          size={[0.18, 1.08, 0.18]}
          color="#cbd4da"
          roughness={0.5}
        />
      ))}

      {/* Cyan cornice trim around tier 1 */}
      <Box
        position={[0, 1.4, -0.1]}
        size={[3.36, 0.06, 2.7]}
        color="#51ddf2"
        emissive="#51ddf2"
        emissiveIntensity={0.55}
      />

      {/* Second stepped tier */}
      <Box
        position={[0, 1.76, -0.12]}
        size={[2.45, 0.68, 1.96]}
        color="#587b94"
        metalness={0.58}
        roughness={0.2}
      />
      {/* Front glass atrium glow */}
      <Box
        position={[0, 1.76, 0.87]}
        size={[1.45, 0.44, 0.04]}
        color="#85e9ff"
        emissive="#51ddf2"
        emissiveIntensity={0.65}
      />
      {/* Upper rim slab */}
      <Box
        position={[0, 2.14, -0.12]}
        size={[2.65, 0.1, 2.15]}
        color="#d1d9df"
        metalness={0.35}
        roughness={0.42}
      />

      {/* Signature Glowing Cyan Pyramid Skylight */}
      <mesh position={[0, 2.52, -0.12]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[1.05, 0.72, 4]} />
        <meshPhysicalMaterial
          color="#5ae3f7"
          emissive="#25b7cf"
          emissiveIntensity={0.75}
          metalness={0.35}
          roughness={0.14}
          transmission={0.2}
          transparent
          opacity={0.9}
        />
      </mesh>
      <mesh position={[0, 2.22, -0.12]}>
        <boxGeometry args={[1.55, 0.08, 1.55]} />
        <meshStandardMaterial color="#344a59" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Rooftop garden planters & trees */}
      <Box position={[-1.08, 1.48, 0.62]} size={[0.52, 0.12, 0.5]} color="#3b6e52" />
      <Box position={[1.08, 1.48, 0.62]} size={[0.52, 0.12, 0.5]} color="#3b6e52" />
      <Tree position={[-1.08, 1.52, 0.62]} scale={0.32} variant={1} />
      <Tree position={[1.08, 1.52, 0.62]} scale={0.3} variant={0} />

      {/* Circular front fountain plaza */}
      <mesh position={[0, 0.36, 1.62]} castShadow receiveShadow>
        <cylinderGeometry args={[0.58, 0.64, 0.14, 32]} />
        <meshStandardMaterial color="#b4c0c7" roughness={0.45} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.44, 1.62]}>
        <cylinderGeometry args={[0.45, 0.45, 0.06, 32]} />
        <meshStandardMaterial
          color="#51ddf2"
          emissive="#29b8cf"
          emissiveIntensity={0.9}
          roughness={0.15}
        />
      </mesh>
      <mesh position={[0, 0.64, 1.62]}>
        <coneGeometry args={[0.14, 0.36, 16]} />
        <meshStandardMaterial
          color="#c8f7ff"
          emissive="#51ddf2"
          emissiveIntensity={1.25}
          transparent
          opacity={0.85}
        />
      </mesh>

      <StreetLamp position={[-1.55, 0.35, 1.58]} />
      <StreetLamp position={[1.55, 0.35, 1.58]} />
    </group>
  );
}

/** 02A — CONVOX: Audio studio with dual satellite dishes & cyan waveform facade. */
function ConvoxBuilding() {
  return (
    <group>
      <Box position={[0, 0.42, 0]} size={[1.7, 0.78, 1.45]} color="#3a5568" metalness={0.48} roughness={0.3} />
      <Box position={[0, 0.88, 0]} size={[1.5, 0.24, 1.26]} color="#b4c0c7" metalness={0.4} roughness={0.38} />
      {/* Warm amber ground window */}
      <Box
        position={[0, 0.38, 0.74]}
        size={[1.18, 0.26, 0.04]}
        color="#ffe2ad"
        emissive="#e5a85f"
        emissiveIntensity={0.85}
      />
      {/* Cyan acoustic waveform accent bar */}
      <Box
        position={[0, 0.64, 0.74]}
        size={[1.45, 0.06, 0.04]}
        color="#51ddf2"
        emissive="#51ddf2"
        emissiveIntensity={0.95}
      />
      {/* Dual satellite dishes */}
      <group position={[-0.42, 1.12, -0.25]} rotation={[0.32, 0.25, 0.32]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.3, 0.14, 0.14, 24]} />
          <meshStandardMaterial color="#cfd9df" metalness={0.7} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshStandardMaterial color="#51ddf2" emissive="#51ddf2" emissiveIntensity={1.1} />
        </mesh>
      </group>
      <group position={[0.42, 1.1, -0.28]} rotation={[0.25, -0.2, -0.35]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.24, 0.12, 0.12, 24]} />
          <meshStandardMaterial color="#cfd9df" metalness={0.7} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshStandardMaterial color="#51ddf2" emissive="#51ddf2" emissiveIntensity={1.1} />
        </mesh>
      </group>
    </group>
  );
}

/** 02B — AURA: Curved glass wearable-technology lab with glowing cyan halo ring. */
function AuraBuilding() {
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
        <meshStandardMaterial
          color="#51ddf2"
          emissive="#51ddf2"
          emissiveIntensity={0.85}
        />
      </mesh>
      <mesh position={[0, 1.24, 0]}>
        <torusGeometry args={[0.74, 0.045, 10, 48]} />
        <meshStandardMaterial
          color="#51ddf2"
          emissive="#51ddf2"
          emissiveIntensity={0.95}
        />
      </mesh>
      <Box
        position={[0, 0.42, 0.92]}
        size={[0.86, 0.28, 0.04]}
        color="#ffe2ad"
        emissive="#e5a85f"
        emissiveIntensity={0.85}
      />
    </group>
  );
}

/** 02C — Spam Manager: Angular dark-metal cybersecurity tower with vertical fins. */
function SpamBuilding() {
  return (
    <group>
      <Box position={[0, 0.62, 0]} size={[1.48, 1.22, 1.24]} color="#2b3844" metalness={0.62} roughness={0.32} />
      <Box position={[0, 1.28, 0]} size={[1.6, 0.14, 1.36]} color="#1d2b36" metalness={0.72} roughness={0.28} />
      <Box
        position={[0, 0.45, 0.64]}
        size={[1.05, 0.28, 0.04]}
        color="#e5b06e"
        emissive="#c9853b"
        emissiveIntensity={0.72}
      />
      {/* Vertical glowing security fins */}
      {[-0.56, 0, 0.56].map((x) => (
        <Box
          key={x}
          position={[x, 0.86, 0.64]}
          size={[0.06, 0.68, 0.04]}
          color="#51ddf2"
          emissive="#51ddf2"
          emissiveIntensity={0.9}
        />
      ))}
    </group>
  );
}

/** 02D — Scientific Calculator: Stone & metal math lab with geodesic glass dome. */
function CalculatorBuilding() {
  return (
    <group>
      <Box position={[0, 0.44, 0]} size={[1.46, 0.86, 1.32]} color="#6f808b" roughness={0.5} metalness={0.25} />
      <Box
        position={[0, 0.44, 0.67]}
        size={[1.0, 0.26, 0.04]}
        color="#ffe2ad"
        emissive="#e5a85f"
        emissiveIntensity={0.8}
      />
      <mesh position={[0, 0.96, 0]} castShadow>
        <sphereGeometry args={[0.72, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial
          color="#9cc6d6"
          emissive="#256d80"
          emissiveIntensity={0.28}
          roughness={0.18}
          metalness={0.45}
          wireframe={false}
          clearcoat={0.7}
        />
      </mesh>
      <mesh position={[0, 0.96, 0]}>
        <sphereGeometry args={[0.735, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshBasicMaterial color="#51ddf2" wireframe transparent opacity={0.42} />
      </mesh>
    </group>
  );
}

/** 03 — Technology Workshop: Timber-and-glass solar pavilion with angled solar roof array. */
function WorkshopArchitecture() {
  return (
    <group>
      <Box position={[0, 0.2, 0]} size={[4.1, 0.24, 2.85]} color="#68747d" roughness={0.78} />
      {/* Warm glowing interior visible behind glass walls */}
      <Box
        position={[0, 0.82, 0]}
        size={[3.15, 0.95, 1.95]}
        color="#f5c682"
        emissive="#d69445"
        emissiveIntensity={0.78}
        opacity={0.78}
      />
      {/* Glass outer curtain shell */}
      <Box
        position={[0, 0.85, 0]}
        size={[3.42, 1.05, 2.18]}
        color="#5f869c"
        metalness={0.6}
        roughness={0.15}
        opacity={0.48}
      />
      {/* Timber structural frame pillars */}
      {[-1.68, -0.56, 0.56, 1.68].map((x) => (
        <Box
          key={x}
          position={[x, 0.86, 1.1]}
          size={[0.09, 1.12, 0.09]}
          color="#a67c52"
          roughness={0.7}
        />
      ))}
      {/* Roof frame */}
      <Box position={[0, 1.44, 0]} size={[3.72, 0.12, 2.48]} color="#283a47" metalness={0.65} roughness={0.3} />
      {/* Angled solar panel array */}
      {[-1.2, -0.4, 0.4, 1.2].map((x) => (
        <group key={x} position={[x, 1.62, -0.15]} rotation={[0.3, 0, 0]}>
          <Box position={[0, 0, 0]} size={[0.68, 0.05, 1.75]} color="#c4d1da" metalness={0.6} roughness={0.3} />
          <Box
            position={[0, 0.03, 0]}
            size={[0.62, 0.03, 1.65]}
            color="#1b4d73"
            metalness={0.85}
            roughness={0.14}
            emissive="#1a5c8a"
            emissiveIntensity={0.3}
          />
        </group>
      ))}
      <StreetLamp position={[-1.78, 0.3, 1.26]} />
      <StreetLamp position={[1.78, 0.3, 1.26]} />
    </group>
  );
}

/** 04 — Career Avenue: Three distinct institutional low-rise buildings along a coastal boulevard. */
function CareerArchitecture() {
  const buildings = [
    { x: -1.65, w: 1.28, h: 0.92, d: 1.16, color: "#5d7180", accent: "#51ddf2" },
    { x: 0, w: 1.44, h: 1.16, d: 1.26, color: "#6c7f8a", accent: "#e5a85f" },
    { x: 1.65, w: 1.38, h: 1.26, d: 1.24, color: "#536978", accent: "#8a88e8" },
  ];

  return (
    <group>
      <Box position={[0, 0.16, 0.25]} size={[5.15, 0.16, 2.35]} color="#4e5c66" roughness={0.86} />
      {buildings.map((b) => (
        <group key={b.x} position={[b.x, 0, 0]}>
          <Box position={[0, b.h / 2 + 0.22, 0]} size={[b.w, b.h, b.d]} color={b.color} roughness={0.55} />
          <Box position={[0, b.h + 0.28, 0]} size={[b.w + 0.12, 0.12, b.d + 0.12]} color="#263845" metalness={0.55} />
          {/* Warm window bands */}
          <Box
            position={[0, 0.56, b.d / 2 + 0.02]}
            size={[b.w * 0.78, 0.2, 0.03]}
            color="#ffe3b0"
            emissive="#e5a85f"
            emissiveIntensity={0.85}
          />
          <Box
            position={[0, 0.9, b.d / 2 + 0.02]}
            size={[b.w * 0.78, 0.16, 0.03]}
            color="#ffe3b0"
            emissive="#e5a85f"
            emissiveIntensity={0.65}
          />
          {/* Roof accent sign strip */}
          <Box
            position={[0, b.h + 0.36, b.d / 2 + 0.02]}
            size={[b.w * 0.55, 0.08, 0.04]}
            color={b.accent}
            emissive={b.accent}
            emissiveIntensity={0.75}
          />
        </group>
      ))}
      <StreetLamp position={[-2.2, 0.24, 1.18]} />
      <StreetLamp position={[-0.75, 0.24, 1.18]} />
      <StreetLamp position={[0.75, 0.24, 1.18]} />
      <StreetLamp position={[2.2, 0.24, 1.18]} />
    </group>
  );
}

/** 05 — Achievement Hall: Neoclassical-modern museum with stone colonnade, pediment & glass atrium skylight. */
function AchievementArchitecture() {
  return (
    <group>
      {/* Grand stepped plinth */}
      <Box position={[0, 0.18, 0]} size={[3.65, 0.24, 2.95]} color="#9d9689" roughness={0.75} />
      <Box position={[0, 0.32, 0.05]} size={[3.3, 0.14, 2.65]} color="#b4ac9c" roughness={0.7} />

      {/* Main museum hall */}
      <Box position={[0, 0.92, -0.15]} size={[2.95, 1.1, 2.15]} color="#918e85" roughness={0.62} />
      {/* Warm amber interior glow visible behind entrance */}
      <Box
        position={[0, 0.78, 0.94]}
        size={[1.85, 0.65, 0.04]}
        color="#ffe2ad"
        emissive="#e5a85f"
        emissiveIntensity={0.82}
      />

      {/* Six classical stone colonnade columns */}
      {[-1.25, -0.75, -0.25, 0.25, 0.75, 1.25].map((x) => (
        <mesh key={x} position={[x, 0.9, 1.15]} castShadow>
          <cylinderGeometry args={[0.1, 0.12, 1.08, 18]} />
          <meshStandardMaterial color="#d8cfbd" roughness={0.58} />
        </mesh>
      ))}

      {/* Entablature & cornice */}
      <Box position={[0, 1.5, 0.15]} size={[3.18, 0.18, 2.45]} color="#c9bfa9" roughness={0.6} />
      {/* Pediment peak */}
      <mesh position={[0, 1.76, 1.18]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[1.15, 0.44, 4]} />
        <meshStandardMaterial color="#cfc5b0" roughness={0.62} />
      </mesh>
      {/* Glowing blue-cyan glass atrium skylight */}
      <Box
        position={[0, 1.68, -0.25]}
        size={[2.05, 0.24, 1.2]}
        color="#6ad8ee"
        emissive="#32a4bc"
        emissiveIntensity={0.55}
        metalness={0.5}
        roughness={0.18}
      />
      {/* Cyan architectural rim accent */}
      <Box
        position={[0, 1.44, 1.29]}
        size={[2.75, 0.04, 0.04]}
        color="#51ddf2"
        emissive="#51ddf2"
        emissiveIntensity={0.75}
      />
      <StreetLamp position={[-1.48, 0.3, 1.38]} />
      <StreetLamp position={[1.48, 0.3, 1.38]} />
    </group>
  );
}

/** 06 — Research Observatory: Cliffside dome with glowing cyan ring & vertical sky beacon. */
function ResearchArchitecture() {
  return (
    <group position={[0, 0.72, 0]}>
      {/* Circular terraced platform */}
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.52, 1.72, 0.26, 48]} />
        <meshStandardMaterial color="#586772" roughness={0.7} metalness={0.25} />
      </mesh>
      {/* Glowing cyan platform halo ring */}
      <mesh position={[0, 0.26, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.38, 1.5, 64]} />
        <meshBasicMaterial color="#51ddf2" transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>
      {/* Cylindrical observatory base */}
      <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.05, 1.15, 0.76, 40]} />
        <meshStandardMaterial color="#cfd8df" roughness={0.48} metalness={0.28} />
      </mesh>
      {/* Warm amber slit window */}
      <Box
        position={[0, 0.62, 1.08]}
        size={[0.38, 0.3, 0.06]}
        color="#ffe2ad"
        emissive="#e5a85f"
        emissiveIntensity={0.95}
      />
      {/* Astronomical hemisphere dome */}
      <mesh position={[0, 1.02, 0]} castShadow>
        <sphereGeometry args={[1.04, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial
          color="#dce5ec"
          roughness={0.26}
          metalness={0.42}
          clearcoat={0.65}
        />
      </mesh>
      {/* Dome glowing cyan collar ring */}
      <mesh position={[0, 1.03, 0]}>
        <torusGeometry args={[1.05, 0.048, 10, 64]} />
        <meshStandardMaterial
          color="#51ddf2"
          emissive="#51ddf2"
          emissiveIntensity={0.95}
        />
      </mesh>
      {/* Subtle vertical cyan sky beacon */}
      <mesh position={[0, 3.6, 0]}>
        <cylinderGeometry args={[0.04, 0.16, 4.4, 16, 1, true]} />
        <meshBasicMaterial
          color="#51ddf2"
          transparent
          opacity={0.2}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

/** 07 — Contact Port: Harbour quay, piers, red-and-white lighthouse with rotating lantern beam, and sailboats. */
function ContactArchitecture() {
  const beamRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (beamRef.current) {
      beamRef.current.rotation.y = clock.getElapsedTime() * 0.55;
    }
  });

  return (
    <group>
      {/* Harbour stone quay */}
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.85, 2.05, 0.3, 36]} />
        <meshStandardMaterial color="#677780" roughness={0.82} />
      </mesh>

      {/* Harbour control office */}
      <Box position={[-0.75, 0.58, -0.35]} size={[1.15, 0.56, 0.92]} color="#536b7c" roughness={0.5} />
      <Box
        position={[-0.75, 0.54, 0.12]}
        size={[0.85, 0.22, 0.04]}
        color="#ffe2ad"
        emissive="#e5a85f"
        emissiveIntensity={0.9}
      />

      {/* Signature Red-and-White Striped Lighthouse */}
      <group position={[0.55, 0.3, -0.15]}>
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
        {/* Lantern room */}
        <mesh position={[0, 1.46, 0]}>
          <cylinderGeometry args={[0.26, 0.3, 0.28, 24]} />
          <meshStandardMaterial
            color="#fff0c4"
            emissive="#f5b864"
            emissiveIntensity={1.6}
          />
        </mesh>
        {/* Rotating warm lantern beam */}
        <group ref={beamRef} position={[0, 1.46, 0]}>
          <mesh position={[1.45, -0.08, 0]} rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.46, 2.8, 20, 1, true]} />
            <meshBasicMaterial
              color="#f5c982"
              transparent
              opacity={0.18}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
        {/* Roof cone */}
        <mesh position={[0, 1.72, 0]} castShadow>
          <coneGeometry args={[0.4, 0.28, 24]} />
          <meshStandardMaterial color="#b33631" roughness={0.48} />
        </mesh>
      </group>

      {/* Wooden docking piers */}
      <Box position={[-0.65, 0.22, 1.65]} size={[0.46, 0.1, 1.6]} color="#6f5841" roughness={0.9} />
      <Box position={[0.45, 0.22, 1.7]} size={[0.46, 0.1, 1.55]} color="#6f5841" roughness={0.9} />
      <StreetLamp position={[-0.65, 0.28, 2.25]} />
      <StreetLamp position={[0.45, 0.28, 2.25]} />

      {/* Gently bobbing sailboats in the harbour */}
      <Sailboat position={[-1.4, -1.2, 2.3]} rotation={0.55} scale={0.95} phase={0.3} />
      <Sailboat position={[1.55, -1.2, 2.1]} rotation={-0.35} scale={0.85} phase={2.1} />
    </group>
  );
}

function SelectionRing({
  radius = 1.6,
  active = false,
}: {
  radius?: number;
  active?: boolean;
}) {
  return (
    <mesh position={[0, 0.28, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[radius * 0.84, radius, 64]} />
      <meshBasicMaterial
        color={active ? "#51ddf2" : "#6ec7db"}
        transparent
        opacity={active ? 0.88 : 0.42}
        side={THREE.DoubleSide}
      />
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
    <Html
      position={[0, label.height, 0]}
      center
      distanceFactor={20}
      zIndexRange={[80, 0]}
    >
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onSelect(id);
        }}
        className="group pointer-events-auto flex flex-col items-center focus:outline-none"
      >
        <div
          className={`min-w-max rounded-md border px-2.5 py-1.5 text-left backdrop-blur-xl transition-all duration-300 ${
            active || hovered
              ? "border-[#51ddf2] bg-[#0a1d2f]/95 shadow-[0_0_24px_rgba(81,221,242,0.28)]"
              : "border-[rgba(104,174,205,0.42)] bg-[#071523]/88 hover:border-[#51ddf2]"
          }`}
        >
          <span className="block font-mono-hud text-[9px] tracking-[0.18em] text-[#51ddf2]">
            {label.code} {"//"}
          </span>
          <span className="block text-[10px] font-semibold tracking-[0.06em] text-[#eef6ff]">
            {label.title}
          </span>
          <span className="block text-[8px] text-[#9aabb9]">
            {label.subtitle}
          </span>
        </div>
        <span className="h-3.5 w-px bg-[#51ddf2]/65" />
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            active ? "bg-[#e5a85f]" : "bg-[#51ddf2]"
          }`}
        />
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
      <DistrictLabel
        id={id}
        active={active}
        hovered={hovered}
        onSelect={onSelectDistrict}
      />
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
      <ProjectBuilding
        id="convox"
        position={[-1.55, 0.16, -0.35]}
        selected={selectedProjectId === "convox"}
        onSelect={onSelectProject}
        onHover={() => onHoverDistrict("projects")}
      >
        <WorldModelSlot asset="convox" fallback={<ConvoxBuilding />} />
      </ProjectBuilding>
      <ProjectBuilding
        id="aura"
        position={[0.35, 0.16, -1.35]}
        selected={selectedProjectId === "aura"}
        onSelect={onSelectProject}
        onHover={() => onHoverDistrict("projects")}
      >
        <WorldModelSlot asset="aura" fallback={<AuraBuilding />} />
      </ProjectBuilding>
      <ProjectBuilding
        id="spam-manager"
        position={[1.65, 0.16, 0.45]}
        selected={selectedProjectId === "spam-manager"}
        onSelect={onSelectProject}
        onHover={() => onHoverDistrict("projects")}
      >
        <WorldModelSlot asset="spamManager" fallback={<SpamBuilding />} />
      </ProjectBuilding>
      <ProjectBuilding
        id="calculator"
        position={[-0.4, 0.16, 1.25]}
        selected={selectedProjectId === "calculator"}
        onSelect={onSelectProject}
        onHover={() => onHoverDistrict("projects")}
      >
        <WorldModelSlot asset="calculator" fallback={<CalculatorBuilding />} />
      </ProjectBuilding>
    </group>
  );
}

function Vegetation() {
  const trees: Array<{ position: Vec3; scale: number; variant: number }> = [
    { position: [-9.0, 0.22, -2.0], scale: 0.8, variant: 0 },
    { position: [-8.7, 0.22, 3.5], scale: 0.82, variant: 1 },
    { position: [-7.2, 0.22, -5.4], scale: 0.72, variant: 0 },
    { position: [-3.1, 0.22, -6.7], scale: 0.76, variant: 1 },
    { position: [0.8, 0.22, -6.8], scale: 0.8, variant: 0 },
    { position: [2.8, 0.22, -6.5], scale: 0.68, variant: 1 },
    { position: [8.0, 0.22, -3.9], scale: 0.76, variant: 0 },
    { position: [8.8, 0.22, 2.2], scale: 0.72, variant: 1 },
    { position: [4.9, 0.22, 6.4], scale: 0.7, variant: 0 },
    { position: [-4.4, 0.22, 5.9], scale: 0.74, variant: 1 },
    { position: [-7.5, 0.22, 5.0], scale: 0.66, variant: 0 },
    { position: [2.9, 0.22, 3.0], scale: 0.56, variant: 1 },
    { position: [3.5, 0.22, -1.8], scale: 0.54, variant: 0 },
    { position: [-2.7, 0.22, 2.8], scale: 0.52, variant: 1 },
    { position: [-1.4, 0.22, -3.6], scale: 0.56, variant: 0 },
    { position: [2.4, 0.22, -3.2], scale: 0.58, variant: 1 },
  ];
  return (
    <>
      {trees.map((tree, index) => (
        <Tree key={index} {...tree} />
      ))}
    </>
  );
}

function DistrictLighting() {
  return (
    <>
      <pointLight position={[0, 3.2, 1.5]} color="#51ddf2" intensity={1.1} distance={6.5} />
      <pointLight position={[0, 1.6, 1.8]} color="#e5a85f" intensity={0.85} distance={4.5} />
      <pointLight position={[-5.8, 2.0, 0.85]} color="#51ddf2" intensity={0.65} distance={5.5} />
      <pointLight position={[-3.9, 1.9, -4.65]} color="#e5a85f" intensity={0.95} distance={5.5} />
      <pointLight position={[6.05, 2.1, 0.45]} color="#e5a85f" intensity={0.75} distance={5} />
      <pointLight position={[4.85, 2.8, -4.65]} color="#51ddf2" intensity={1.15} distance={6.5} />
      <pointLight position={[7.0, 2.0, 4.45]} color="#f5b864" intensity={0.95} distance={5.5} />
    </>
  );
}

function setCanvasStyle(
  canvas: HTMLCanvasElement,
  styles: { touchAction?: string; cursor?: string; tabIndex?: number }
) {
  if (styles.touchAction !== undefined) canvas.style.touchAction = styles.touchAction;
  if (styles.cursor !== undefined) canvas.style.cursor = styles.cursor;
  if (styles.tabIndex !== undefined) canvas.tabIndex = styles.tabIndex;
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
    setCanvasStyle(canvas, { touchAction: "none" });
    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      drag.current = { active: true, x: event.clientX, y: event.clientY };
      setCanvasStyle(canvas, { cursor: "grabbing" });
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        /* capture is optional */
      }
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!drag.current.active) return;
      const dx = event.clientX - drag.current.x;
      const dy = event.clientY - drag.current.y;
      drag.current.x = event.clientX;
      drag.current.y = event.clientY;
      dragAngles.current.azimuth -=
        (dx / Math.max(size.width, 1)) * Math.PI * 1.25;
      dragAngles.current.polar = THREE.MathUtils.clamp(
        dragAngles.current.polar +
          (dy / Math.max(size.height, 1)) * Math.PI * 0.7,
        -0.52,
        0.42
      );
    };
    const onPointerUp = (event: PointerEvent) => {
      drag.current.active = false;
      setCanvasStyle(canvas, { cursor: "grab" });
      try {
        if (canvas.hasPointerCapture(event.pointerId)) {
          canvas.releasePointerCapture(event.pointerId);
        }
      } catch {
        /* capture may already be released */
      }
    };
    const onContextMenu = (event: Event) => event.preventDefault();

    setCanvasStyle(canvas, { cursor: "grab" });
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("contextmenu", onContextMenu);
    return () => {
      setCanvasStyle(canvas, { cursor: "", touchAction: previousTouchAction });
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("contextmenu", onContextMenu);
    };
  }, [gl, size.width, size.height]);

  useFrame((_, delta) => {
    const focus = activeDistrict
      ? DISTRICT_POSITIONS[activeDistrict]
      : ([0, 0, 0] as Vec3);
    const aspect = size.width / Math.max(size.height, 1);
    const fitFactor = aspect < 0.85 ? 1.55 : aspect < 1.25 ? 1.24 : 1.05;
    const distance = (30 / Math.max(zoom, 0.65)) * fitFactor;
    const detailed = Boolean(activeDistrict && orbitFocus);

    if (detailed) orbitAngle.current += delta * 0.14;
    else orbitAngle.current = 0;

    const targetFocus = detailed ? focus : ([0, 0, 0] as Vec3);
    target.current.set(targetFocus[0], detailed ? 0.85 : 0.15, targetFocus[2]);

    const baseTheta = Math.atan2(0.18, 0.96);
    const basePolar = Math.acos(
      0.66 / Math.sqrt(0.18 * 0.18 + 0.66 * 0.66 + 0.96 * 0.96)
    );
    const theta =
      baseTheta +
      dragAngles.current.azimuth +
      orbitAngle.current +
      pointer.x * 0.03;
    const polar = THREE.MathUtils.clamp(
      basePolar + dragAngles.current.polar + pointer.y * 0.02,
      0.46,
      1.32
    );
    const radius =
      distance * Math.sqrt(0.18 * 0.18 + 0.66 * 0.66 + 0.96 * 0.96);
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
  { id: "central", radius: 2.0 },
  { id: "projects", radius: 2.35 },
  { id: "workshop", radius: 1.95 },
  { id: "career", radius: 2.2 },
  { id: "achievements", radius: 1.95 },
  { id: "research", radius: 1.85 },
  { id: "contact", radius: 1.9 },
];

function ProceduralExplorerAvatar() {
  return (
    <group>
      <mesh position={[0, 0.92, 0]} castShadow>
        <capsuleGeometry args={[0.28, 0.7, 5, 12]} />
        <meshStandardMaterial color="#d5a56d" roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.63, 0]} castShadow>
        <sphereGeometry args={[0.26, 20, 16]} />
        <meshStandardMaterial color="#d2b08f" roughness={0.78} />
      </mesh>
      <mesh position={[0, 1.78, -0.025]} castShadow>
        <sphereGeometry
          args={[0.265, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52]}
        />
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
  const mobileMoveRef = useRef<"forward" | "backward" | "left" | "right" | null>(
    null
  );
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
    const activeKeys = keys.current;
    if (!enabled) {
      activeKeys.clear();
      nearbyRef.current = null;
      return;
    }

    const canvas = gl.domElement;
    const previousTabIndex = canvas.tabIndex;
    const previousTouchAction = canvas.style.touchAction;
    setCanvasStyle(canvas, { tabIndex: 0, touchAction: "none" });
    canvas.focus();

    const ignoredTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      return Boolean(
        target.closest(
          "input, textarea, select, button, a, [contenteditable='true']"
        )
      );
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        paused ||
        ignoredTarget(event.target) ||
        document.activeElement !== canvas
      ) {
        return;
      }
      const key = event.key.toLowerCase();
      if (
        [
          "w",
          "a",
          "s",
          "d",
          "arrowup",
          "arrowdown",
          "arrowleft",
          "arrowright",
          "shift",
          " ",
        ].includes(key)
      ) {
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
      setCanvasStyle(canvas, { cursor: "grab" });
    };
    const focusCanvas = (event: PointerEvent) => {
      canvas.focus();
      if (event.button !== 0) return;
      lookDrag.current = { active: true, x: event.clientX };
      setCanvasStyle(canvas, { cursor: "grabbing" });
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        /* optional */
      }
    };
    const onLookMove = (event: PointerEvent) => {
      if (!lookDrag.current.active) return;
      const deltaX = event.clientX - lookDrag.current.x;
      lookDrag.current.x = event.clientX;
      yaw.current -= deltaX * 0.006;
    };
    const endLook = (event: PointerEvent) => {
      lookDrag.current.active = false;
      setCanvasStyle(canvas, { cursor: "grab" });
      try {
        if (canvas.hasPointerCapture(event.pointerId)) {
          canvas.releasePointerCapture(event.pointerId);
        }
      } catch {
        /* optional */
      }
    };

    setCanvasStyle(canvas, { cursor: "grab" });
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
      setCanvasStyle(canvas, {
        touchAction: previousTouchAction,
        cursor: "",
        tabIndex: previousTabIndex,
      });
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      activeKeys.clear();
    };
  }, [enabled, paused, gl]);

  useFrame((_, delta) => {
    if (!enabled || paused || !avatar.current) return;

    const input = keys.current;
    const mobile = mobileMoveRef.current;
    if (input.has("a") || input.has("arrowleft") || mobile === "left") {
      yaw.current += TURN_SPEED * delta;
    }
    if (input.has("d") || input.has("arrowright") || mobile === "right") {
      yaw.current -= TURN_SPEED * delta;
    }

    const forward = new THREE.Vector3(
      Math.sin(yaw.current),
      0,
      -Math.cos(yaw.current)
    );
    const backward = forward.clone().negate();
    const direction = new THREE.Vector3();

    if (input.has("w") || input.has("arrowup") || mobile === "forward") {
      direction.add(forward);
    }
    if (input.has("s") || input.has("arrowdown") || mobile === "backward") {
      direction.add(backward);
    }

    if (direction.lengthSq() > 0) {
      direction.normalize();
      const speed = input.has("shift") ? SPRINT_SPEED : WALK_SPEED;
      const nextX = avatar.current.position.x + direction.x * speed * delta;
      const nextZ = avatar.current.position.z + direction.z * speed * delta;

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
      visual.position.y = THREE.MathUtils.damp(
        visual.position.y,
        bob,
        moving ? 11 : 4,
        delta
      );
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
      const distance = Math.hypot(
        playerPosition.x - p[0],
        playerPosition.z - p[2]
      );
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
      {enabled && nearbyDistrict && (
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
      world.current.rotation.y = THREE.MathUtils.damp(
        world.current.rotation.y,
        0,
        3.2,
        delta
      );
    } else if (autoRotate && !activeDistrict && !orbitFocus) {
      world.current.rotation.y += delta * 0.045;
    } else {
      world.current.rotation.y = THREE.MathUtils.damp(
        world.current.rotation.y,
        0,
        2.2,
        delta
      );
    }
  });

  return (
    <>
      <color attach="background" args={["#06111e"]} />
      <fog attach="fog" args={["#06111e", 34, 68]} />
      <ambientLight intensity={0.48} />
      <hemisphereLight args={["#8ab8d4", "#132229", 0.9]} />
      {/* Cool moonlight key light */}
      <directionalLight
        position={[-10, 20, 14]}
        intensity={1.85}
        color="#d8ecf8"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-bias={-0.0002}
      />
      {/* Cyan rim backlight */}
      <directionalLight position={[12, 11, -10]} intensity={0.7} color="#51ddf2" />

      {/* Deep midnight-blue ocean plane */}
      <mesh position={[0, -1.32, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial color="#071829" metalness={0.42} roughness={0.32} />
      </mesh>

      <group ref={world}>
        <OceanTurntable />
        <IslandTerrain />

        {/* Interconnected roads & glowing cyan bridges */}
        <Road from={[0, 0.16, 0]} to={[-5.8, 0.16, 0.85]} bridge />
        <Road from={[0, 0.16, 0]} to={[-3.9, 0.16, -4.65]} bridge />
        <Road from={[0, 0.16, 0]} to={[1.3, 0.16, 4.65]} bridge />
        <Road from={[0, 0.16, 0]} to={[6.05, 0.16, 0.45]} />
        <Road from={[0, 0.16, 0]} to={[4.85, 0.16, -4.65]} bridge />
        <Road from={[1.3, 0.16, 4.65]} to={[7.0, 0.16, 4.45]} />

        <DistrictZone
          id="central"
          position={DISTRICT_POSITIONS.central}
          activeDistrict={activeDistrict}
          hoveredDistrict={hoveredDistrict}
          radius={2.75}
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
          radius={2.95}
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
          radius={2.6}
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
          radius={3.05}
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
          radius={2.55}
          onSelectDistrict={onSelectDistrict}
          onHoverDistrict={onHoverDistrict}
        >
          <WorldModelSlot
            asset="achievementHall"
            fallback={<AchievementArchitecture />}
          />
        </DistrictZone>

        <DistrictZone
          id="research"
          position={DISTRICT_POSITIONS.research}
          activeDistrict={activeDistrict}
          hoveredDistrict={hoveredDistrict}
          radius={2.2}
          onSelectDistrict={onSelectDistrict}
          onHoverDistrict={onHoverDistrict}
        >
          <WorldModelSlot
            asset="researchObservatory"
            fallback={<ResearchArchitecture />}
          />
        </DistrictZone>

        <DistrictZone
          id="contact"
          position={DISTRICT_POSITIONS.contact}
          activeDistrict={activeDistrict}
          hoveredDistrict={hoveredDistrict}
          radius={2.4}
          onSelectDistrict={onSelectDistrict}
          onHoverDistrict={onHoverDistrict}
        >
          <WorldModelSlot asset="contactPort" fallback={<ContactArchitecture />} />
        </DistrictZone>

        <Vegetation />
        <DistrictLighting />
        <ExplorerController
          enabled={explorationMode === "character"}
          paused={Boolean(activeDistrict)}
          mobileMove={mobileMove}
          mobileJump={mobileJump}
          resetSignal={resetSignal}
          onInteract={onInteract}
        />
      </group>
      {explorationMode === "camera" && (
        <CameraRig
          activeDistrict={activeDistrict}
          zoom={zoom}
          orbitFocus={orbitFocus}
          resetSignal={resetSignal}
        />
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
  const { onWebGLError, quality = "medium" } = props;
  const dpr: [number, number] =
    quality === "low" ? [0.75, 1] : quality === "high" ? [1, 2] : [1, 1.5];
  const enableShadows = quality !== "low";

  return (
    <div className="absolute inset-0 overflow-hidden">
      <WebGLErrorBoundary onError={onWebGLError}>
        <Canvas
          shadows={enableShadows}
          dpr={dpr}
          camera={{ position: [8, 22, 29], fov: 35, near: 0.1, far: 140 }}
          gl={{ antialias: quality !== "low", alpha: false, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            gl.outputColorSpace = THREE.SRGBColorSpace;
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.18;
            gl.shadowMap.enabled = enableShadows;
            gl.shadowMap.type = THREE.PCFSoftShadowMap;
            gl.domElement.addEventListener("webglcontextlost", (event) => {
              event.preventDefault();
              onWebGLError?.();
            });
          }}
          fallback={
            <Image
              src="/images/zeus-world-map.jpg"
              alt="ZEUS miniature world with seven portfolio districts"
              fill
              className="object-cover"
            />
          }
        >
          <Suspense fallback={null}>
            <WorldContents {...props} />
          </Suspense>
        </Canvas>
      </WebGLErrorBoundary>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_44%,rgba(6,17,30,0.52)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#06111e]/60 to-transparent" />
    </div>
  );
}
