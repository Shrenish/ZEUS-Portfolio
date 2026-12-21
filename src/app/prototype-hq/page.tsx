"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import type {
  CameraPreset,
  LightingMode,
} from "@/components/prototype/HqPrototypeScene";

const HqPrototypeScene = dynamic(
  () => import("@/components/prototype/HqPrototypeScene"),
  { ssr: false }
);

export default function PrototypeHqPage() {
  const [preset, setPreset] = useState<CameraPreset>("threeQuarter");
  const [lighting, setLighting] = useState<LightingMode>("cinematic");

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#050b16] text-[#e6edf5]">
      <HqPrototypeScene preset={preset} lighting={lighting} />

      <header className="hud-pill fixed left-4 right-4 top-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-lg px-4 py-3">
        <div>
          <p className="font-mono-hud text-[10px] tracking-[0.2em] text-[#35d7ff]">
            ZEUS VISUAL QUALITY PROTOTYPE // DISTRICT 01
          </p>
          <p className="text-xs text-[#9aabb9]">
            Procedural architectural study (no GLB bundled yet) — isolated from main site
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono-hud text-[10px]">
          {(
            [
              ["threeQuarter", "3/4 FRONT"],
              ["aerial", "AERIAL"],
              ["side", "SIDE"],
              ["closeup", "CLOSE-UP"],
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

          <span className="mx-1 h-4 w-px bg-white/15" />

          <button
            type="button"
            onClick={() =>
              setLighting((m) => (m === "cinematic" ? "neutral" : "cinematic"))
            }
            className="rounded border border-[#f3b76a]/50 bg-[#f3b76a]/15 px-2.5 py-1.5 text-[#f3b76a] transition hover:bg-[#f3b76a]/25"
          >
            {lighting === "cinematic" ? "CINEMATIC" : "NEUTRAL"}
          </button>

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
