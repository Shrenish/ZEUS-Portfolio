"use client";

import type { ReactNode } from "react";
import { GENERATED_WORLD_ASSETS_ENABLED, WORLD_ASSETS, type WorldAssetId } from "@/data/worldAssets";
import { OptionalGLBModel } from "@/components/world/OptionalGLBModel";

export function WorldModelSlot({
  asset,
  fallback,
}: {
  asset: WorldAssetId;
  fallback: ReactNode;
}) {
  if (!GENERATED_WORLD_ASSETS_ENABLED) return <>{fallback}</>;

  const definition = WORLD_ASSETS[asset];
  return (
    <OptionalGLBModel
      src={definition.src}
      scale={definition.scale}
      position={definition.position}
      rotation={definition.rotation}
      fallback={fallback}
    />
  );
}
