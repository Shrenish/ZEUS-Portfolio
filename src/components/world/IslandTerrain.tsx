"use client";

import { OceanSurface } from "@/components/world/scene/OceanSurface";
import { ZeusGlbModel } from "@/components/world/ZeusGlbModel";

/**
 * Renders the Blender-exported island-base.glb at shared world origin [0, 0, 0]
 * surrounded by the separate animated GLSL OceanSurface.
 */
export function IslandTerrain() {
  return (
    <group>
      <OceanSurface />
      <ZeusGlbModel
        path="/models/zeus/island-base.glb"
        label="island-base.glb"
      />
    </group>
  );
}
