"use client";

import Image from "next/image";
import { DISTRICTS, type DistrictId } from "@/data/districts";

interface DioramaWorldViewProps {
  activeDistrict: DistrictId | null;
  hoveredDistrict: DistrictId | null;
  zoom: number;
  autoRotate: boolean;
  orbitFocus: boolean;
  onSelectDistrict: (id: DistrictId) => void;
  onHoverDistrict: (id: DistrictId | null) => void;
  onBackgroundClick: () => void;
}

export default function DioramaWorldView({
  activeDistrict,
  hoveredDistrict,
  zoom,
  autoRotate,
  orbitFocus,
  onSelectDistrict,
  onHoverDistrict,
  onBackgroundClick,
}: DioramaWorldViewProps) {
  const currentDistrict = DISTRICTS.find((d) => d.id === activeDistrict) ?? null;

  const panX = currentDistrict
    ? orbitFocus
      ? (50 - currentDistrict.x) * 0.7
      : currentDistrict.drawerSide === "left"
      ? 9
      : -9
    : 0;
  const panY = currentDistrict && orbitFocus ? (50 - currentDistrict.y) * 0.65 : 0;

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#071321]"
      onClick={(e) => {
        if (e.target === e.currentTarget && activeDistrict) {
          onBackgroundClick();
        }
      }}
    >
      <div
        className={`absolute left-1/2 top-1/2 h-full w-full min-w-[1160px] transition-transform duration-[650ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
          !activeDistrict && autoRotate ? "auto-orbit" : ""
        }`}
        style={{
          transform: `translate(calc(-50% + ${panX}%), calc(-50% + ${panY}%)) scale(${zoom})`,
        }}
      >
        <Image
          src="/images/zeus-world-map.jpg"
          alt="ZEUS architectural miniature island with seven interconnected districts"
          fill
          priority
          sizes="100vw"
          className="z-0 select-none object-cover"
        />

        <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_center,transparent_42%,rgba(7,19,33,0.58)_100%)]" />

        {DISTRICTS.map((district) => {
          const isActive = activeDistrict === district.id;
          const isHovered = hoveredDistrict === district.id;
          return (
            <button
              key={district.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectDistrict(district.id);
              }}
              onMouseEnter={() => onHoverDistrict(district.id)}
              onMouseLeave={() => onHoverDistrict(null)}
              style={{ left: `${district.x}%`, top: `${district.y}%` }}
              aria-label={`District ${district.code}: ${district.label} — ${district.subtitle}`}
              className="group absolute z-20 -translate-x-1/2 -translate-y-1/2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#51ddf2]"
            >
              <div
                className={`hud-pill rounded-md px-3 py-1.5 transition duration-300 ${
                  isActive
                    ? "scale-105 border-[#51ddf2] bg-[#101e2d]/95"
                    : isHovered
                    ? "scale-105 border-[#51ddf2]/80"
                    : "hover:border-[#51ddf2]/75"
                }`}
              >
                <p className="font-mono-hud text-[9px] tracking-[0.16em] text-[#51ddf2]">
                  {district.code} {"//"}
                </p>
                <p className="whitespace-nowrap text-[11px] font-semibold tracking-[0.05em] text-[#e9f0f5]">
                  {district.label}
                </p>
                <p className="whitespace-nowrap text-[9px] text-[#9aabb9]">
                  {district.subtitle}
                </p>
              </div>

              <div className="mx-auto flex flex-col items-center">
                <span className="h-3 w-px bg-[#51ddf2]/65" />
                <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                  <span className="pin-pulse absolute inline-flex h-full w-full rounded-full bg-[#51ddf2]" />
                  <span
                    className={`relative inline-flex h-2 w-2 rounded-full ${
                      isActive ? "bg-[#e5a85f]" : "bg-[#51ddf2]"
                    }`}
                  />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
