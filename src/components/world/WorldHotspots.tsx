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

const DISTRICT_ACCENTS: Record<string, string> = {
  "01": "#00BFA6",
  "02": "#69BDE0",
  "03": "#35D6B0",
  "04": "#D8B58B",
  "05": "#E47C59",
  "06": "#9698D8",
  "07": "#A6C66B",
};

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const accent = DISTRICT_ACCENTS[code] ?? "#00BFA6";
  ctx.fillStyle = expanded ? "rgba(20, 27, 32, 0.96)" : "rgba(8, 11, 15, 0.92)";
  ctx.strokeStyle = expanded ? accent : "#222D32";
  ctx.lineWidth = expanded ? 2.5 : 1.5;
  ctx.beginPath();
  ctx.roundRect(8, 8, 624, expanded ? 110 : 76, 10);
  ctx.fill();
  ctx.stroke();

  ctx.font = "700 36px monospace";
  ctx.fillStyle = accent;
  ctx.textBaseline = "middle";
  ctx.fillText(code, 22, 46);

  ctx.fillStyle = expanded ? accent : "rgba(233, 237, 232, 0.35)";
  ctx.fillRect(78, 24, 2, 42);

  ctx.font = '700 42px "Space Grotesk", sans-serif';
  ctx.fillStyle = "#E9EDE8";
  ctx.fillText(name, 94, 46);

  if (expanded) {
    ctx.font = "500 28px sans-serif";
    ctx.fillStyle = "#D8B58B";
    ctx.fillText(shortLabel, 22, 94);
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
        scale={[8.4, 1.95, 1]}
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
          color={selected || hovered ? "#00BFA6" : "#222D32"}
          transparent
          opacity={dimmed ? 0.2 : 0.75}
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
