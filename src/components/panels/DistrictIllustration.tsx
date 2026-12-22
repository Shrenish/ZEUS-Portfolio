"use client";

import React from "react";

interface DistrictIllustrationProps {
  code: string;
}

const ARCHETYPES: Record<string, { role: string; motif: string }> = {
  "01": { role: "THE ARCHITECT", motif: "Identity & Headquarters" },
  "02": { role: "THE CREATOR", motif: "Systems & Products" },
  "03": { role: "THE ENGINEER", motif: "Technical Stack" },
  "04": { role: "THE PROFESSIONAL", motif: "Experience & Education" },
  "05": { role: "THE ACHIEVER", motif: "Awards & Credentials" },
  "06": { role: "THE RESEARCHER", motif: "Published Work" },
  "07": { role: "THE CONNECTOR", motif: "Contact & Channels" },
};

export const DistrictIllustration: React.FC<DistrictIllustrationProps> = ({
  code,
}) => {
  const meta = ARCHETYPES[code] ?? {
    role: "ZEUS DISTRICT",
    motif: "Architectural Exhibition",
  };

  return (
    <div className="mb-5 overflow-hidden rounded-md border border-[#35121F] bg-[#100D10]">
      <div className="flex items-center justify-between border-b border-[#35121F] bg-[#191417] px-3.5 py-2">
        <span className="font-mono text-[11px] tracking-[0.14em] text-[#B77C89]">
          {meta.role}
        </span>
        <span className="font-mono text-[11px] text-[#91868A]">
          {meta.motif}
        </span>
      </div>
      <svg
        viewBox="0 0 360 96"
        className="h-24 w-full"
        role="img"
        aria-label={`${meta.role} architectural illustration`}
      >
        <rect width="360" height="96" fill="#100D10" />
        <line x1="0" y1="78" x2="360" y2="78" stroke="#35121F" strokeWidth="1" />
        {code === "01" && (
          <g stroke="#B77C89" strokeWidth="1.2" fill="none">
            <rect x="132" y="34" width="96" height="44" fill="#191417" />
            <rect x="148" y="22" width="64" height="12" fill="#35121F" />
            <polygon points="180,8 206,22 154,22" fill="#651E32" />
            <line x1="180" y1="8" x2="180" y2="78" stroke="#F0E5DC" strokeOpacity="0.35" />
          </g>
        )}
        {code === "02" && (
          <g stroke="#B77C89" strokeWidth="1.2" fill="none">
            <rect x="44" y="42" width="52" height="36" fill="#191417" />
            <path d="M118 58 Q144 30 170 58 T222 58" stroke="#651E32" strokeWidth="2" />
            <circle cx="256" cy="54" r="20" fill="#191417" />
            <polygon points="300,32 324,78 276,78" fill="#35121F" />
          </g>
        )}
        {code === "03" && (
          <g stroke="#B77C89" strokeWidth="1.2" fill="none">
            <rect x="76" y="24" width="208" height="46" rx="3" fill="#191417" />
            <line x1="92" y1="38" x2="168" y2="38" stroke="#F0E5DC" strokeOpacity="0.7" />
            <line x1="92" y1="50" x2="210" y2="50" stroke="#651E32" strokeWidth="2" />
            <line x1="92" y1="60" x2="148" y2="60" stroke="#91868A" />
          </g>
        )}
        {code === "04" && (
          <g stroke="#B77C89" strokeWidth="1.2" fill="none">
            <line x1="48" y1="48" x2="312" y2="48" stroke="#651E32" strokeWidth="2" />
            <circle cx="88" cy="48" r="8" fill="#191417" />
            <circle cx="180" cy="48" r="10" fill="#651E32" />
            <circle cx="272" cy="48" r="8" fill="#191417" />
          </g>
        )}
        {code === "05" && (
          <g stroke="#B77C89" strokeWidth="1.2" fill="none">
            <polygon points="180,14 252,32 108,32" fill="#35121F" />
            <rect x="118" y="32" width="12" height="46" fill="#191417" />
            <rect x="154" y="32" width="12" height="46" fill="#191417" />
            <rect x="194" y="32" width="12" height="46" fill="#191417" />
            <rect x="230" y="32" width="12" height="46" fill="#191417" />
          </g>
        )}
        {code === "06" && (
          <g stroke="#B77C89" strokeWidth="1.2" fill="none">
            <path d="M132 78 A48 48 0 0 1 228 78 Z" fill="#191417" />
            <line x1="180" y1="30" x2="236" y2="12" stroke="#F0E5DC" strokeWidth="1.6" />
            <circle cx="268" cy="24" r="2" fill="#F0E5DC" />
            <circle cx="102" cy="20" r="1.5" fill="#B77C89" />
          </g>
        )}
        {code === "07" && (
          <g stroke="#B77C89" strokeWidth="1.2" fill="none">
            <rect x="166" y="24" width="28" height="54" fill="#191417" />
            <polygon points="180,10 198,24 162,24" fill="#651E32" />
            <path d="M204 20 L292 10 L292 32 Z" fill="#651E32" fillOpacity="0.25" stroke="none" />
          </g>
        )}
      </svg>
    </div>
  );
};
