"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import type { TerrainViewPreset } from "@/components/prototype/TerrainPrototypeScene";

const TerrainPrototypeScene = dynamic(
  () => import("@/components/prototype/TerrainPrototypeScene"),
  { ssr: false }
);

export default function PrototypeTerrainPage() {
  const [preset, setPreset] = useState<TerrainViewPreset>("aerial");

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#050b16] text-[#e6edf5]">
      <TerrainPrototypeScene preset={preset} />

      <header className="hud-pill fixed left-4 right-4 top-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-lg px-4 py-3">
        <div>
          <p className="font-mono-hud text-[10px] tracking-[0.2em] text-[#35d7ff]">
            ZEUS ISLAND ENVIRONMENT // TERRAIN &amp; INFRASTRUCTURE VALIDATION
          </p>
          <p className="text-xs text-[#9aabb9]">
            Continuous coastal terrain, cliffs, ocean shader, and viaducts (no buildings)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono-hud text-[10px]">
          {(
            [
              ["aerial", "AERIAL VIEW"],
              ["lowAngle", "LOW-ANGLE VIEW"],
              ["side", "SIDE VIEW"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setPreset(key)}
              className={`rounded border px-2.5 py-1.5 transition ${
                preset === key
                  ? "border-[#35d7ff] bg-[#35d7ff]/20 text-[#35d7ff]"
                  : "border-white/15 text-[#9aabb9] hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}

          <Link
            href="/"
            className="rounded border border-white/15 px-2.5 py-1.5 text-[#e6edf5] hover:border-[#35d7ff]"
          >
            MAIN SITE
          </Link>
        </div>
      </header>
    </div>
  );
}
