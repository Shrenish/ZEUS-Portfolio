"use client";

import React from "react";
import { CAREER_ENTRIES } from "@/data/zeus-world";

export const CareerPanel: React.FC = () => {
  return (
    <div className="space-y-5">
      {CAREER_ENTRIES.map((entry) => (
        <div
          key={entry.organization}
          className="relative border-l border-[#38e0ff]/40 pl-4"
        >
          <span className="absolute -left-[4.5px] top-1.5 h-2 w-2 rounded-full bg-[#38e0ff]" />
          <p className="font-mono-hud text-xs font-semibold text-[#eaf4ff]">
            {entry.organization}
          </p>
          <p className="text-sm font-medium text-[#00BFA6]">{entry.role}</p>
          <p className="font-mono-hud text-xs text-slate-400">
            {entry.period}
          </p>
          <ul className="mt-2 space-y-1.5 text-[15px] leading-relaxed text-slate-200">
            {entry.highlights.map((h) => (
              <li key={h} className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#f5b95b]" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};
