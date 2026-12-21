"use client";

import React from "react";
import { SKILL_GROUPS } from "@/data/zeus-world";

export const SkillsPanel: React.FC = () => {
  return (
    <div className="space-y-3">
      {SKILL_GROUPS.map((group) => (
        <div
          key={group.category}
          className="rounded border border-cyan-400/20 bg-slate-900/75 p-3.5"
        >
          <p className="font-mono-hud text-[10px] font-semibold tracking-[0.14em] text-[#38e0ff]">
            {group.category.toUpperCase()}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {group.items.map((item) => (
              <span
                key={item}
                className="rounded border border-white/10 bg-slate-950/70 px-2 py-0.5 text-[11px] text-[#eaf4ff]"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
