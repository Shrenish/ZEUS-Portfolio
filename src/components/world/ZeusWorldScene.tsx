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
import { OceanSurface } from "@/components/world/scene/OceanSurface";
import { CoastalTerrain } from "@/components/world/scene/CoastalTerrain";
import { WorldLighting } from "@/components/world/scene/WorldLighting";
import { ViaductNetwork } from "@/components/world/scene/ViaductNetwork";
import { SkyDome } from "@/components/world/scene/SkyDome";
import { Tree } from "@/components/world/architecture/SharedProps";
import {
  AchievementArchitecture,
  AuraBuilding,
  CalculatorBuilding,
  CareerArchitecture,
  ContactArchitecture,
  ConvoxBuilding,
  HQArchitecture,
  ResearchArchitecture,
  SpamBuilding,
  WorkshopArchitecture,
} from "@/components/world/architecture/DistrictStructures";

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

// makeIslandShape and createCompassTexture moved to OceanSurface / CoastalTerrain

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
      <mesh position={[0, 0.046, 0]}>
        <boxGeometry args={[road.length * 0.92, 0.01, 0.028]} />
        <meshStandardMaterial color="#cfd8df" roughness={0.9} />
      </mesh>
      {bridge && (
        <>
          <mesh position={[0, 0.17, -0.3]}>
            <boxGeometry args={[road.length, 0.22, 0.07]} />
            <meshStandardMaterial color="#7a8d9a" metalness={0.42} roughness={0.42} />
          </mesh>
          <mesh position={[0, 0.17, 0.3]}>
            <boxGeometry args={[road.length, 0.22, 0.07]} />
            <meshStandardMaterial color="#7a8d9a" metalness={0.42} roughness={0.42} />
          </mesh>
          <mesh position={[0, 0.29, -0.3]}>
            <boxGeometry args={[road.length, 0.03, 0.05]} />
            <meshStandardMaterial color="#35d7ff" emissive="#35d7ff" emissiveIntensity={0.85} />
          </mesh>
          <mesh position={[0, 0.29, 0.3]}>
            <boxGeometry args={[road.length, 0.03, 0.05]} />
            <meshStandardMaterial color="#35d7ff" emissive="#35d7ff" emissiveIntensity={0.85} />
          </mesh>
        </>
      )}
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
  const expanded = active || hovered;
  return (
    <Html
      position={[0, label.height, 0]}
      center
      distanceFactor={22}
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
          className={`min-w-max rounded border px-2 py-1 text-left backdrop-blur-md transition-all duration-300 ${
            expanded
              ? "border-[#35d7ff] bg-[#081626]/95 shadow-[0_0_20px_rgba(53,215,255,0.28)]"
              : "border-[rgba(104,174,205,0.38)] bg-[#061220]/82 hover:border-[#35d7ff]"
          }`}
        >
          <span className="flex items-center gap-1.5 whitespace-nowrap font-mono-hud text-[9px] font-semibold tracking-[0.08em] text-[#e6edf5]">
            <span className="text-[#35d7ff]">{label.code}</span>
            <span>{label.title}</span>
          </span>
          {expanded && (
            <span className="mt-0.5 block whitespace-nowrap text-[8px] text-[#9aabb9]">
              {label.subtitle}
            </span>
          )}
        </div>
        <span className="h-2.5 w-px bg-[#35d7ff]/65" />
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            active ? "bg-[#f3b76a]" : "bg-[#35d7ff]"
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
  onZoomChange,
}: {
  activeDistrict: DistrictId | null;
  zoom: number;
  orbitFocus: boolean;
  resetSignal?: number;
  onZoomChange?: (nextZoom: number) => void;
}) {
  const { camera, pointer, size, gl } = useThree();
  const desired = useRef(new THREE.Vector3(8, 22, 28));
  const target = useRef(new THREE.Vector3(0, 0.1, 0));
  const orbitAngle = useRef(0);
  const drag = useRef({ active: false, x: 0, y: 0 });
  const dragAngles = useRef({ azimuth: 0, polar: 0 });
  const zoomRef = useRef(zoom);
  const onZoomChangeRef = useRef(onZoomChange);

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  useEffect(() => {
    onZoomChangeRef.current = onZoomChange;
  }, [onZoomChange]);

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
    const onWheel = (event: WheelEvent) => {
      if (!onZoomChangeRef.current) return;
      event.preventDefault();
      const delta = event.deltaY > 0 ? -0.12 : 0.12;
      const next = THREE.MathUtils.clamp(
        Number((zoomRef.current + delta).toFixed(2)),
        0.65,
        2.2
      );
      onZoomChangeRef.current(next);
    };

    setCanvasStyle(canvas, { cursor: "grab" });
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("contextmenu", onContextMenu);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      setCanvasStyle(canvas, { cursor: "", touchAction: previousTouchAction });
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("contextmenu", onContextMenu);
      canvas.removeEventListener("wheel", onWheel);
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

    const baseTheta = Math.atan2(0.2, 0.96);
    const basePolar = Math.acos(
      0.46 / Math.sqrt(0.2 * 0.2 + 0.46 * 0.46 + 0.96 * 0.96)
    );
    const theta =
      baseTheta +
      dragAngles.current.azimuth +
      orbitAngle.current +
      pointer.x * 0.03;
    const polar = THREE.MathUtils.clamp(
      basePolar + dragAngles.current.polar + pointer.y * 0.02,
      0.42,
      1.34
    );
    const radius =
      distance * Math.sqrt(0.2 * 0.2 + 0.46 * 0.46 + 0.96 * 0.96);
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
  onZoomChange,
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
      <WorldLighting />
      <SkyDome />

      <group ref={world}>
        <OceanSurface />
        <CoastalTerrain />
        <ViaductNetwork />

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
          onZoomChange={onZoomChange}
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
          camera={{ position: [6, 13.5, 29], fov: 35, near: 0.1, far: 160 }}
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
