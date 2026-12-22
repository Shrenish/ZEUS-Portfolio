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
  ctx.fillStyle = expanded ? "rgba(16, 25, 35, 0.94)" : "rgba(8, 14, 22, 0.86)";
  ctx.strokeStyle = expanded ? "#D6A66A" : "#2A3540";
  ctx.lineWidth = expanded ? 2.5 : 1.5;
  ctx.beginPath();
  ctx.roundRect(16, 12, 480, expanded ? 82 : 60, 10);
  ctx.fill();
  ctx.stroke();

  ctx.font = "700 20px monospace";
  ctx.fillStyle = expanded ? "#F5B95B" : "#D6A66A";
  ctx.textBaseline = "middle";
  ctx.fillText(code, 34, 42);

  ctx.font = "600 21px sans-serif";
  ctx.fillStyle = "#EAE6DC";
  ctx.fillText(name, 74, 42);

  if (expanded) {
    ctx.font = "400 16px sans-serif";
    ctx.fillStyle = "#A7ADB0";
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
        scale={[3.35, 0.84, 1]}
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
          color={selected || hovered ? "#D6A66A" : "#858B8D"}
          transparent
          opacity={dimmed ? 0.2 : 0.55}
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
