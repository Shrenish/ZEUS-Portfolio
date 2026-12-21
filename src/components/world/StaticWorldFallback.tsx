"use client";

import Image from "next/image";
import { DISTRICTS } from "@/data/zeus-world";
import { DistrictId } from "@/types/zeus";

interface StaticWorldFallbackProps {
  selectedDistrict: DistrictId | null;
  onSelectDistrict: (id: DistrictId) => void;
  reason?: string;
}

export function StaticWorldFallback({
  selectedDistrict,
  onSelectDistrict,
  reason,
}: StaticWorldFallbackProps) {
  return (
    <div className="relative flex h-full w-full flex-col justify-end overflow-hidden bg-[#050b14]">
      <Image
        src="/images/zeus-world-map.jpg"
        alt="ZEUS Miniature World Portfolio Overview"
        fill
        priority
        sizes="100vw"
        className="z-0 object-cover opacity-80"
      />
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#050b14] via-[#050b14]/45 to-transparent" />

      <div className="relative z-20 mx-auto mb-20 w-full max-w-3xl px-4">
        {reason && (
          <p className="mb-3 font-mono-hud text-[10px] tracking-[0.14em] text-[#f5b95b]">
            {reason}
          </p>
        )}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
          {DISTRICTS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => onSelectDistrict(d.id)}
              aria-pressed={selectedDistrict === d.id}
              className={`rounded-lg border px-3 py-2.5 text-left backdrop-blur-md transition ${
                selectedDistrict === d.id
                  ? "border-[#38e0ff] bg-[#0a1d32]/90 text-[#38e0ff]"
                  : "border-cyan-400/25 bg-slate-950/75 text-[#eaf4ff] hover:border-[#38e0ff]"
              }`}
            >
              <span className="block font-mono-hud text-[10px] text-[#38e0ff]">
                {d.code}
              </span>
              <span className="block text-xs font-semibold">{d.name}</span>
              <span className="block text-[10px] text-[#9aabb9]">
                {d.shortLabel}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
