"use client";

import type { ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { DISTRICTS } from "@/data/zeus-world";
import { DistrictId, ProjectItem } from "@/types/zeus";
import { ZeusGlbModel } from "@/components/world/ZeusGlbModel";

interface WorldDistrictsProps {
  selectedDistrict: DistrictId | null;
  hoveredDistrict: DistrictId | null;
  selectedProjectId: ProjectItem["id"];
  onSelectDistrict: (id: DistrictId) => void;
  onSelectProject: (id: ProjectItem["id"]) => void;
  onHoverDistrict: (id: DistrictId | null) => void;
}

const HOTSPOT_TO_PROJECT: Record<string, ProjectItem["id"]> = {
  hotspot_convox: "convox",
  hotspot_aura: "aura",
  hotspot_spam_manager: "spam-manager",
  hotspot_scientific_calculator: "scientific-calculator",
};

function resolveProjectFromEvent(
  event: ThreeEvent<MouseEvent>
): ProjectItem["id"] | null {
  let curr: THREE.Object3D | null = event.object;
  while (curr) {
    const key = curr.name?.toLowerCase();
    if (key && HOTSPOT_TO_PROJECT[key]) {
      return HOTSPOT_TO_PROJECT[key];
    }
    curr = curr.parent;
  }
  return null;
}

/**
 * Mounts all 7 Blender-exported district GLBs + props-amenities.glb at
 * shared world origin [0, 0, 0] with zero duplicate offsets.
 */
export function WorldDistricts({
  selectedDistrict,
  hoveredDistrict,
  onSelectDistrict,
  onSelectProject,
  onHoverDistrict,
}: WorldDistrictsProps) {
  return (
    <group>
      {DISTRICTS.map((district) => {
        const isSelected = selectedDistrict === district.id;
        const isHovered = hoveredDistrict === district.id;

        return (
          <group key={district.id}>
            <ZeusGlbModel
              path={district.glbPath}
              label={`${district.code} ${district.name}`}
              onClick={(e) => {
                e.stopPropagation();
                if (district.id === "district-02") {
                  const proj = resolveProjectFromEvent(e);
                  if (proj) {
                    onSelectProject(proj);
                    return;
                  }
                }
                onSelectDistrict(district.id);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                onHoverDistrict(district.id);
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                onHoverDistrict(null);
              }}
            />

            {(isSelected || isHovered) && (
              <mesh
                position={[
                  district.cameraTarget[0],
                  0.28,
                  district.cameraTarget[2],
                ]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <ringGeometry args={[2.1, 2.55, 64]} />
                <meshBasicMaterial
                  color={isSelected ? "#38e0ff" : "#6ec7db"}
                  transparent
                  opacity={isSelected ? 0.9 : 0.45}
                  side={THREE.DoubleSide}
                />
              </mesh>
            )}
          </group>
        );
      })}

      <ZeusGlbModel
        path="/models/zeus/props-amenities.glb"
        label="props-amenities.glb"
      />
    </group>
  );
}
