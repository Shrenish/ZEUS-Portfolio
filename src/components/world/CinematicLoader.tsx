"use client";

import React from "react";

const DISTRICT_POINTS: [number, number][] = [
  [120, 90],
  [76, 102],
  [82, 62],
  [124, 128],
  [166, 96],
  [158, 56],
  [154, 126],
];

export const CinematicLoader: React.FC = () => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#080B0F] px-6 text-center"
    >
      <div className="relative flex h-56 w-56 items-center justify-center">
        {/* Counter-rotating orbital rings */}
        <svg
          viewBox="0 0 240 240"
          className="zeus-orbit-cw absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <circle
            cx="120"
            cy="120"
            r="108"
            fill="none"
            stroke="#222D32"
            strokeWidth="1"
            strokeDasharray="6 6"
          />
          <circle cx="120" cy="12" r="3" fill="#00BFA6" />
        </svg>

        <svg
          viewBox="0 0 240 240"
          className="zeus-orbit-ccw absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <circle
            cx="120"
            cy="120"
            r="88"
            fill="none"
            stroke="#087F73"
            strokeOpacity="0.45"
            strokeWidth="1"
            strokeDasharray="18 10"
          />
        </svg>

        {/* Architectural island blueprint & 7 district markers */}
        <svg
          viewBox="0 0 240 180"
          className="relative h-36 w-48"
          aria-hidden="true"
        >
          <ellipse
            cx="120"
            cy="92"
            rx="72"
            ry="46"
            fill="#141B20"
            fillOpacity="0.6"
            stroke="#222D32"
            strokeWidth="1.2"
          />
          {DISTRICT_POINTS.slice(1).map(([x, y], idx) => (
            <line
              key={idx}
              x1="120"
              y1="90"
              x2={x}
              y2={y}
              stroke="#087F73"
              strokeOpacity="0.55"
              strokeWidth="1"
            />
          ))}
          {DISTRICT_POINTS.map(([x, y], idx) => (
            <circle
              key={idx}
              cx={x}
              cy={y}
              r={idx === 0 ? 4 : 2.6}
              fill={idx === 0 ? "#00BFA6" : "#E9EDE8"}
            />
          ))}
        </svg>
      </div>

      <p className="mt-2 font-serif text-3xl tracking-[0.14em] text-[#E9EDE8]">
        ZEUS
      </p>
      <p className="mt-2 font-mono text-xs tracking-[0.18em] text-[#00BFA6]">
        PREPARING THE ARCHITECTURAL WORLD
      </p>

      <div className="mt-5 h-0.5 w-56 overflow-hidden rounded bg-[#222D32]">
        <div className="h-full w-2/3 animate-pulse bg-[#00BFA6]" />
      </div>

      <p className="mt-4 font-mono text-[11px] tracking-[0.14em] text-[#93A1A8]">
        LOADING ARCHITECTURE · ESTABLISHING VIEW
      </p>
    </div>
  );
};
