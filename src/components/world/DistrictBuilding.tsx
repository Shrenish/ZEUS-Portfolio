"use client";

import type { ReactNode } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { DistrictId } from "@/types/zeus";

interface DistrictBuildingProps {
  id: DistrictId;
  position: [number, number, number];
  radius: number;
  selected: boolean;
  hovered: boolean;
  onSelect: (id: DistrictId) => void;
  onHover: (id: DistrictId | null) => void;
  children: ReactNode;
}

export function DistrictBuilding({
  id,
  position,
  radius,
  selected,
  hovered,
  onSelect,
  onHover,
  children,
}: DistrictBuildingProps) {
  return (
    <group
      position={position}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onSelect(id);
      }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        onHover(id);
      }}
      onPointerOut={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        onHover(null);
      }}
    >
      {children}
      {(selected || hovered) && (
        <mesh position={[0, 0.28, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius * 0.84, radius, 64]} />
          <meshBasicMaterial
            color={selected ? "#38e0ff" : "#6ec7db"}
            transparent
            opacity={selected ? 0.9 : 0.45}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
}
