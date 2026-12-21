"use client";

import { DISTRICTS, type DistrictId } from "@/data/districts";

interface WorldMiniMapProps {
  activeDistrict: DistrictId | null;
  onSelectDistrict: (id: DistrictId) => void;
}

/**
 * Interactive top-right radar mini-map showing the ZEUS island outline
 * and all 7 clickable districts.
 */
export default function WorldMiniMap({
  activeDistrict,
  onSelectDistrict,
}: WorldMiniMapProps) {
  return (
    <div
      aria-label="ZEUS island mini-map"
      className="hud-pill fixed right-4 top-32 z-30 hidden h-32 w-32 flex-col items-center justify-center rounded-full p-2 sm:flex"
    >
      <span className="pointer-events-none absolute top-1 font-mono-hud text-[8px] font-semibold tracking-widest text-[#51ddf2]">
        N
      </span>

      <svg
        viewBox="0 0 100 100"
        className="h-full w-full"
        role="img"
        aria-label="Island outline and seven district markers"
      >
        {/* Radar concentric rings */}
        <circle
          cx="50"
          cy="50"
          r="44"
          fill="none"
          stroke="rgba(81,221,242,0.16)"
          strokeWidth="0.8"
        />
        <circle
          cx="50"
          cy="50"
          r="28"
          fill="none"
          stroke="rgba(81,221,242,0.12)"
          strokeDasharray="2 2"
          strokeWidth="0.7"
        />

        {/* Island silhouette */}
        <path
          d="M14,42 L18,28 L34,20 L54,18 L72,22 L84,36 L86,52 L80,68 L66,78 L46,82 L28,76 L16,60 Z"
          fill="rgba(53,75,66,0.55)"
          stroke="rgba(81,221,242,0.45)"
          strokeWidth="1"
        />

        {/* Clickable district dots */}
        {DISTRICTS.map((d) => {
          const isActive = activeDistrict === d.id;
          return (
            <g
              key={d.id}
              onClick={() => onSelectDistrict(d.id)}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label={`Focus ${d.code} ${d.label}`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectDistrict(d.id);
                }
              }}
            >
              {isActive && (
                <circle
                  cx={d.x}
                  cy={d.y}
                  r="6"
                  fill="rgba(229,168,95,0.28)"
                  stroke="#e5a85f"
                  strokeWidth="0.8"
                />
              )}
              <circle
                cx={d.x}
                cy={d.y}
                r={isActive ? "3.2" : "2.4"}
                fill={isActive ? "#e5a85f" : "#51ddf2"}
              />
              <title>
                {d.code} — {d.label}
              </title>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
