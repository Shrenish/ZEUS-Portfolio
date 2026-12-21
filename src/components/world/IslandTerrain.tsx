"use client";

import { OceanSurface } from "@/components/world/scene/OceanSurface";
import { CoastalTerrain } from "@/components/world/scene/CoastalTerrain";
import { ViaductNetwork } from "@/components/world/scene/ViaductNetwork";

/**
 * Renders the continuous island terrain, viaducts, and animated ocean shader.
 * Ready to mount `/models/zeus/island-base.glb` once exported.
 */
export function IslandTerrain() {
  return (
    <group>
      <OceanSurface />
      <CoastalTerrain />
      <ViaductNetwork />
    </group>
  );
}
