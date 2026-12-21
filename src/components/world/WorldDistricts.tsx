"use client";

import { DistrictBuilding } from "@/components/world/DistrictBuilding";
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
import { Tree } from "@/components/world/architecture/SharedProps";
import { DistrictId, ProjectItem } from "@/types/zeus";
import type { ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";

interface WorldDistrictsProps {
  selectedDistrict: DistrictId | null;
  hoveredDistrict: DistrictId | null;
  selectedProjectId: ProjectItem["id"];
  onSelectDistrict: (id: DistrictId) => void;
  onSelectProject: (id: ProjectItem["id"]) => void;
  onHoverDistrict: (id: DistrictId | null) => void;
}

const TREES: Array<{ position: [number, number, number]; scale: number; variant: number }> = [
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
];

export function WorldDistricts({
  selectedDistrict,
  hoveredDistrict,
  selectedProjectId,
  onSelectDistrict,
  onSelectProject,
  onHoverDistrict,
}: WorldDistrictsProps) {
  return (
    <group>
      <DistrictBuilding
        id="district-01"
        position={[0, 0.2, 0]}
        radius={2.75}
        selected={selectedDistrict === "district-01"}
        hovered={hoveredDistrict === "district-01"}
        onSelect={onSelectDistrict}
        onHover={onHoverDistrict}
      >
        <HQArchitecture />
      </DistrictBuilding>

      <DistrictBuilding
        id="district-02"
        position={[-5.8, 0.2, 0.85]}
        radius={2.95}
        selected={selectedDistrict === "district-02"}
        hovered={hoveredDistrict === "district-02"}
        onSelect={onSelectDistrict}
        onHover={onHoverDistrict}
      >
        {(
          [
            { id: "convox", pos: [-1.55, 0.16, -0.35], node: <ConvoxBuilding /> },
            { id: "aura", pos: [0.35, 0.16, -1.35], node: <AuraBuilding /> },
            { id: "spam-manager", pos: [1.65, 0.16, 0.45], node: <SpamBuilding /> },
            { id: "scientific-calculator", pos: [-0.4, 0.16, 1.25], node: <CalculatorBuilding /> },
          ] as const
        ).map((b) => (
          <group
            key={b.id}
            position={b.pos as [number, number, number]}
            onClick={(e: ThreeEvent<MouseEvent>) => {
              e.stopPropagation();
              onSelectProject(b.id);
            }}
          >
            {b.node}
            {selectedProjectId === b.id && selectedDistrict === "district-02" && (
              <mesh position={[0, 0.22, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.92, 1.08, 48]} />
                <meshBasicMaterial color="#f5b95b" transparent opacity={0.85} side={THREE.DoubleSide} />
              </mesh>
            )}
          </group>
        ))}
      </DistrictBuilding>

      <DistrictBuilding
        id="district-03"
        position={[-3.9, 0.2, -4.65]}
        radius={2.6}
        selected={selectedDistrict === "district-03"}
        hovered={hoveredDistrict === "district-03"}
        onSelect={onSelectDistrict}
        onHover={onHoverDistrict}
      >
        <WorkshopArchitecture />
      </DistrictBuilding>

      <DistrictBuilding
        id="district-04"
        position={[1.3, 0.2, 4.65]}
        radius={3.05}
        selected={selectedDistrict === "district-04"}
        hovered={hoveredDistrict === "district-04"}
        onSelect={onSelectDistrict}
        onHover={onHoverDistrict}
      >
        <CareerArchitecture />
      </DistrictBuilding>

      <DistrictBuilding
        id="district-05"
        position={[6.05, 0.2, 0.45]}
        radius={2.55}
        selected={selectedDistrict === "district-05"}
        hovered={hoveredDistrict === "district-05"}
        onSelect={onSelectDistrict}
        onHover={onHoverDistrict}
      >
        <AchievementArchitecture />
      </DistrictBuilding>

      <DistrictBuilding
        id="district-06"
        position={[4.85, 0.2, -4.65]}
        radius={2.2}
        selected={selectedDistrict === "district-06"}
        hovered={hoveredDistrict === "district-06"}
        onSelect={onSelectDistrict}
        onHover={onHoverDistrict}
      >
        <ResearchArchitecture />
      </DistrictBuilding>

      <DistrictBuilding
        id="district-07"
        position={[7.0, 0.2, 4.45]}
        radius={2.4}
        selected={selectedDistrict === "district-07"}
        hovered={hoveredDistrict === "district-07"}
        onSelect={onSelectDistrict}
        onHover={onHoverDistrict}
      >
        <ContactArchitecture />
      </DistrictBuilding>

      {TREES.map((t, i) => (
        <Tree key={i} {...t} />
      ))}
    </group>
  );
}
