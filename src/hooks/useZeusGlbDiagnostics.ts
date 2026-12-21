"use client";

import { useEffect, useState } from "react";
import * as THREE from "three";
import { WORLD_GLB_ASSETS } from "@/data/zeus-world";

export interface GlbStatusEntry {
  id: string;
  label: string;
  path: string;
  status: "checking" | "OK" | "MISSING" | "ERROR";
}

export function logGlbVerification(label: string, scene: THREE.Object3D) {
  if (process.env.NODE_ENV !== "development") return;
  const box = new THREE.Box3().setFromObject(scene);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const hotspots: string[] = [];
  scene.traverse((obj) => {
    if (obj.name && obj.name.toLowerCase().startsWith("hotspot_")) {
      hotspots.push(obj.name);
    }
  });

  console.info(
    `[ZEUS GLB] ${label} | size=(${size.x.toFixed(2)}, ${size.y.toFixed(2)}, ${size.z.toFixed(2)}) | center=(${center.x.toFixed(2)}, ${center.y.toFixed(2)}, ${center.z.toFixed(2)}) | hotspots=[${hotspots.join(", ")}]`
  );
}

export function useZeusGlbDiagnostics() {
  const [entries, setEntries] = useState<GlbStatusEntry[]>(() =>
    WORLD_GLB_ASSETS.map((a) => ({
      id: a.id,
      label: a.label,
      path: a.path,
      status: "checking",
    }))
  );

  useEffect(() => {
    let cancelled = false;

    async function checkAll() {
      const results = await Promise.all(
        WORLD_GLB_ASSETS.map(async (asset): Promise<GlbStatusEntry> => {
          try {
            const res = await fetch(asset.path, { method: "HEAD" });
            return {
              id: asset.id,
              label: asset.label,
              path: asset.path,
              status: res.ok ? "OK" : "MISSING",
            };
          } catch {
            return {
              id: asset.id,
              label: asset.label,
              path: asset.path,
              status: "ERROR",
            };
          }
        })
      );

      if (!cancelled) {
        setEntries(results);
        if (process.env.NODE_ENV === "development") {
          results.forEach((r) => {
            if (r.status !== "OK") {
              console.warn(`[ZEUS GLB] ${r.status}: ${r.path}`);
            }
          });
        }
      }
    }

    void checkAll();
    return () => {
      cancelled = true;
    };
  }, []);

  const missingOrError = entries.filter(
    (e) => e.status === "MISSING" || e.status === "ERROR"
  );

  return { entries, missingOrError };
}
