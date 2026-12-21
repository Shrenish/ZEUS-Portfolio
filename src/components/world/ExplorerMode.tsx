"use client";

import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useEffect, useRef } from "react";
import { DistrictId } from "@/types/zeus";
import { sampleIslandHeight } from "@/components/world/scene/CoastalTerrain";

export type MobileMoveDir = "forward" | "backward" | "left" | "right" | null;

interface ExplorerModeProps {
  enabled: boolean;
  paused: boolean;
  mobileMove: MobileMoveDir;
  mobileJump: boolean;
  resetSignal: number;
  onNearbyChange: (district: DistrictId | null) => void;
  onInteract: (district: DistrictId) => void;
}

const WALK_SPEED = 3.2;
const SPRINT_SPEED = 5.0;
const TURN_SPEED = 2.1;
const GRAVITY = 13.0;
const JUMP_VELOCITY = 5.1;
const SPAWN_POS: [number, number, number] = [0, 0.34, 3.35];

const DISTRICT_COLLIDERS: Array<{
  id: DistrictId;
  x: number;
  z: number;
  radius: number;
}> = [
  { id: "district-01", x: 0, z: 0, radius: 2.1 },
  { id: "district-02", x: -5.8, z: 0.85, radius: 2.45 },
  { id: "district-03", x: -3.9, z: -4.65, radius: 2.0 },
  { id: "district-04", x: 1.3, z: 4.65, radius: 2.2 },
  { id: "district-05", x: 6.05, z: 0.45, radius: 2.0 },
  { id: "district-06", x: 4.85, z: -4.65, radius: 1.9 },
  { id: "district-07", x: 7.0, z: 4.45, radius: 1.95 },
];

export function ExplorerMode({
  enabled,
  paused,
  mobileMove,
  mobileJump,
  resetSignal,
  onNearbyChange,
  onInteract,
}: ExplorerModeProps) {
  const avatarRef = useRef<THREE.Group>(null);
  const keys = useRef(new Set<string>());
  const yaw = useRef(0);
  const lookDrag = useRef({ active: false, x: 0 });
  const walkPhase = useRef(0);
  const verticalVel = useRef(0);
  const grounded = useRef(true);
  const jumpQueued = useRef(false);
  const nearbyRef = useRef<DistrictId | null>(null);
  const mobileMoveRef = useRef<MobileMoveDir>(null);
  const onNearbyRef = useRef(onNearbyChange);
  const onInteractRef = useRef(onInteract);
  const { camera, gl } = useThree();

  useEffect(() => {
    onNearbyRef.current = onNearbyChange;
    onInteractRef.current = onInteract;
  }, [onNearbyChange, onInteract]);

  useEffect(() => {
    mobileMoveRef.current = mobileMove;
  }, [mobileMove]);

  useEffect(() => {
    if (mobileJump) jumpQueued.current = true;
  }, [mobileJump]);

  useEffect(() => {
    if (!avatarRef.current) return;
    avatarRef.current.position.set(...SPAWN_POS);
    yaw.current = 0;
    verticalVel.current = 0;
    grounded.current = true;
    jumpQueued.current = false;
  }, [resetSignal]);

  useEffect(() => {
    const activeKeys = keys.current;
    if (!enabled) {
      activeKeys.clear();
      nearbyRef.current = null;
      onNearbyRef.current(null);
      return;
    }

    const canvas = gl.domElement;
    const onKeyDown = (e: KeyboardEvent) => {
      if (paused) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select")) return;

      const k = e.key.toLowerCase();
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
        ].includes(k)
      ) {
        e.preventDefault();
        activeKeys.add(k);
      }
      if (k === " " && grounded.current) {
        jumpQueued.current = true;
      }
      if (k === "e" && nearbyRef.current) {
        e.preventDefault();
        onInteractRef.current(nearbyRef.current);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      activeKeys.delete(e.key.toLowerCase());
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      lookDrag.current = { active: true, x: e.clientX };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!lookDrag.current.active) return;
      const dx = e.clientX - lookDrag.current.x;
      lookDrag.current.x = e.clientX;
      yaw.current -= dx * 0.006;
    };
    const onPointerUp = () => {
      lookDrag.current.active = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      activeKeys.clear();
    };
  }, [enabled, paused, gl]);

  useFrame((_, delta) => {
    if (!enabled || paused || !avatarRef.current) return;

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
    const dir = new THREE.Vector3();
    if (input.has("w") || input.has("arrowup") || mobile === "forward") {
      dir.add(forward);
    }
    if (input.has("s") || input.has("arrowdown") || mobile === "backward") {
      dir.sub(forward);
    }

    if (dir.lengthSq() > 0) {
      dir.normalize();
      const speed = input.has("shift") ? SPRINT_SPEED : WALK_SPEED;
      const nextX = avatarRef.current.position.x + dir.x * speed * delta;
      const nextZ = avatarRef.current.position.z + dir.z * speed * delta;

      // Walkable terrain & water boundary check using shared height sampler
      const groundH = sampleIslandHeight(nextX, nextZ);
      const walkable = groundH > 0.05;
      const hitsBuilding = DISTRICT_COLLIDERS.some(
        (c) => Math.hypot(nextX - c.x, nextZ - c.z) < c.radius
      );

      if (walkable && !hitsBuilding) {
        avatarRef.current.position.x = nextX;
        avatarRef.current.position.z = nextZ;
      }
    }

    const floorY = Math.max(
      0.2,
      sampleIslandHeight(
        avatarRef.current.position.x,
        avatarRef.current.position.z
      )
    );

    if (jumpQueued.current && grounded.current) {
      verticalVel.current = JUMP_VELOCITY;
      grounded.current = false;
      jumpQueued.current = false;
    }

    if (!grounded.current) {
      avatarRef.current.position.y += verticalVel.current * delta;
      verticalVel.current -= GRAVITY * delta;
      if (avatarRef.current.position.y <= floorY) {
        avatarRef.current.position.y = floorY;
        verticalVel.current = 0;
        grounded.current = true;
      }
    } else {
      avatarRef.current.position.y = THREE.MathUtils.damp(
        avatarRef.current.position.y,
        floorY,
        10,
        delta
      );
    }

    const moving = dir.lengthSq() > 0;
    walkPhase.current = moving ? walkPhase.current + delta * 10 : 0;
    avatarRef.current.rotation.y = yaw.current;

    // Proximity check for district interaction
    let nearest: DistrictId | null = null;
    let nearestDist = Number.POSITIVE_INFINITY;
    DISTRICT_COLLIDERS.forEach((c) => {
      const d = Math.hypot(
        avatarRef.current!.position.x - c.x,
        avatarRef.current!.position.z - c.z
      );
      if (d < nearestDist) {
        nearestDist = d;
        nearest = c.id;
      }
    });
    const nextNearby = nearestDist < 3.8 ? nearest : null;
    if (nextNearby !== nearbyRef.current) {
      nearbyRef.current = nextNearby;
      onNearbyRef.current(nextNearby);
    }

    // Smooth third-person follow camera
    const pos = avatarRef.current.position;
    const camTarget = new THREE.Vector3(
      pos.x - forward.x * 5.4,
      pos.y + 3.1,
      pos.z - forward.z * 5.4
    );
    camera.position.lerp(camTarget, 1 - Math.exp(-delta * 4.5));
    camera.lookAt(pos.x + forward.x * 1.8, pos.y + 1.15, pos.z + forward.z * 1.8);
  });

  if (!enabled) return null;

  return (
    <group ref={avatarRef} position={SPAWN_POS}>
      {/* Original adventure explorer silhouette */}
      <mesh position={[0, 0.9, 0]} castShadow>
        <capsuleGeometry args={[0.26, 0.65, 6, 12]} />
        <meshStandardMaterial color="#315b70" roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.58, 0]} castShadow>
        <sphereGeometry args={[0.24, 18, 16]} />
        <meshStandardMaterial color="#d2b08f" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.98, -0.22]} castShadow>
        <boxGeometry args={[0.3, 0.42, 0.14]} />
        <meshStandardMaterial color="#a67c52" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.38, 0.48, 32]} />
        <meshBasicMaterial color="#38e0ff" transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
