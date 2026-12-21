"use client";

import * as THREE from "three";
import { useEffect, useMemo } from "react";
import { DISTRICTS } from "@/data/zeus-world";
import { DistrictId, DistrictSpec } from "@/types/zeus";

interface WorldHotspotsProps {
  selectedDistrict: DistrictId | null;
  hoveredDistrict: DistrictId | null;
  onSelectDistrict: (id: DistrictId) => void;
}

function createHotspotTexture(
  code: string,
  name: string,
  shortLabel: string,
  expanded: boolean
) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = expanded ? "rgba(8, 18, 32, 0.94)" : "rgba(5, 11, 20, 0.84)";
  ctx.strokeStyle = expanded ? "#38e0ff" : "rgba(56, 224, 255, 0.48)";
  ctx.lineWidth = expanded ? 3 : 2;
  ctx.beginPath();
  ctx.roundRect(16, 12, 480, expanded ? 82 : 60, 12);
  ctx.fill();
  ctx.stroke();

  ctx.font = "700 22px monospace";
  ctx.fillStyle = "#38e0ff";
  ctx.textBaseline = "middle";
  ctx.fillText(code, 34, 42);

  ctx.font = "600 21px sans-serif";
  ctx.fillStyle = "#eaf4ff";
  ctx.fillText(name, 74, 42);

  if (expanded) {
    ctx.font = "400 17px sans-serif";
    ctx.fillStyle = "#9aabb9";
    ctx.fillText(shortLabel, 34, 74);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function HotspotSprite({
  district,
  selected,
  hovered,
  onSelect,
}: {
  district: DistrictSpec;
  selected: boolean;
  hovered: boolean;
  onSelect: (id: DistrictId) => void;
}) {
  const expanded = selected || hovered;
  const texture = useMemo(
    () =>
      createHotspotTexture(
        district.code,
        district.name,
        district.shortLabel,
        expanded
      ),
    [district.code, district.name, district.shortLabel, expanded]
  );

  useEffect(() => () => texture?.dispose(), [texture]);

  if (!texture) return null;

  return (
    <group position={district.hotspotPosition}>
      <sprite
        scale={[3.35, 0.84, 1]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(district.id);
        }}
      >
        <spriteMaterial map={texture} transparent depthTest={false} />
      </sprite>
      <mesh position={[0, -0.5, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 0.56, 6]} />
        <meshBasicMaterial color="#38e0ff" transparent opacity={0.62} />
      </mesh>
    </group>
  );
}

export function WorldHotspots({
  selectedDistrict,
  hoveredDistrict,
  onSelectDistrict,
}: WorldHotspotsProps) {
  return (
    <group>
      {DISTRICTS.map((d) => (
        <HotspotSprite
          key={d.id}
          district={d}
          selected={selectedDistrict === d.id}
          hovered={hoveredDistrict === d.id}
          onSelect={onSelectDistrict}
        />
      ))}
    </group>
  );
}
