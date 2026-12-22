"use client";

import { Award } from "lucide-react";
import { ACHIEVEMENTS } from "@/data/zeus-world";

export function AchievementsPanel() {
  return (
    <div className="space-y-6">
      {/* Section A — Editorial Stat Figures */}
      <div className="grid grid-cols-2 divide-x divide-[#302044] border-y border-[#302044] bg-[#09080D]/60 py-4">
        {ACHIEVEMENTS.stats.map((s) => (
          <div key={s.label} className="px-4 text-center">
            <p className="font-serif text-3xl font-semibold text-[#B69AE8]">
              {s.value}
            </p>
            <p className="mt-1 font-mono text-[11px] tracking-[0.08em] text-[#A79EAF]">
              {s.label}
            </p>
          </div>
        ))}
      </div>

      {/* Section B — Hairline Recognition Ledger */}
      <div>
        <p className="font-mono text-xs tracking-[0.14em] text-[#B69AE8]">
          NAMED CERTIFICATIONS
        </p>
        <ul className="mt-3 divide-y divide-[#302044] border-y border-[#302044]">
          {ACHIEVEMENTS.certifications.map((c) => (
            <li key={c.title} className="flex items-start gap-3 py-3.5">
              <Award className="mt-0.5 h-4 w-4 shrink-0 text-[#7952C7]" />
              <div className="min-w-0">
                <p className="text-[15px] font-medium leading-snug text-[#EEE8F5]">
                  {c.title}
                </p>
                <p className="mt-1 font-mono text-xs text-[#746C7D]">
                  {c.issuer} · {c.year}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
