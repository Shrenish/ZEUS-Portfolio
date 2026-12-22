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
  canvas.width = 640;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = expanded ? "rgba(53, 18, 31, 0.94)" : "rgba(16, 13, 16, 0.90)";
  ctx.strokeStyle = expanded ? "#B77C89" : "#651E32";
  ctx.lineWidth = expanded ? 2.5 : 1.5;
  ctx.beginPath();
  ctx.roundRect(8, 8, 624, expanded ? 110 : 76, 10);
  ctx.fill();
  ctx.stroke();

  ctx.font = "700 30px monospace";
  ctx.fillStyle = expanded ? "#F0E5DC" : "#B77C89";
  ctx.textBaseline = "middle";
  ctx.fillText(code, 24, 46);

  ctx.fillStyle = expanded ? "rgba(240, 229, 220, 0.65)" : "rgba(183, 124, 137, 0.45)";
  ctx.fillRect(72, 26, 2, 38);

  ctx.font = "600 33px sans-serif";
  ctx.fillStyle = "#F0E5DC";
  ctx.fillText(name, 88, 46);

  if (expanded) {
    ctx.font = "400 23px sans-serif";
    ctx.fillStyle = "#B77C89";
    ctx.fillText(shortLabel, 24, 92);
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
  dimmed = false,
  onSelect,
}: {
  district: DistrictSpec;
  selected: boolean;
  hovered: boolean;
  dimmed?: boolean;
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
        scale={[7.2, 1.65, 1]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(district.id);
        }}
      >
        <spriteMaterial
          map={texture}
          transparent
          opacity={dimmed ? 0.35 : 1}
          depthTest={false}
        />
      </sprite>
      <mesh position={[0, -0.5, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.56, 6]} />
        <meshBasicMaterial
          color={selected || hovered ? "#B77C89" : "#651E32"}
          transparent
          opacity={dimmed ? 0.2 : 0.65}
        />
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
          dimmed={Boolean(selectedDistrict && selectedDistrict !== d.id && hoveredDistrict !== d.id)}
          onSelect={onSelectDistrict}
        />
      ))}
    </group>
  );
}
