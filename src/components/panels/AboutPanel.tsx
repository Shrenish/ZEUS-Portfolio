"use client";

import Image from "next/image";
import { MapPin } from "lucide-react";
import { OWNER_PROFILE } from "@/data/zeus-world";

export function AboutPanel() {
  return (
    <div className="space-y-6">
      {/* Section A — Asymmetric Identity Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-md border border-[#302044] bg-[#09080D]">
          <Image
            src={OWNER_PROFILE.profileImage}
            alt={`${OWNER_PROFILE.name} portrait`}
            fill
            className="object-cover"
          />
        </div>
        <div className="min-w-0">
          <h3 className="font-serif text-2xl font-semibold leading-tight text-[#EEE8F5]">
            {OWNER_PROFILE.name}
          </h3>
          <p className="mt-1 font-mono text-xs tracking-[0.1em] text-[#B69AE8]">
            {OWNER_PROFILE.role}
          </p>
          <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-xs text-[#A79EAF]">
            <MapPin className="h-3.5 w-3.5 text-[#7952C7]" />
            {OWNER_PROFILE.location}
          </p>
        </div>
      </div>

      {/* Section B — Editorial Biography */}
      <p className="border-t border-[#302044] pt-4 text-[15px] leading-relaxed text-[#EEE8F5]/90">
        {OWNER_PROFILE.biography}
      </p>

      {/* Section C — Focus Areas (typographic ledger) */}
      <div className="border-t border-[#302044] pt-4">
        <p className="font-mono text-xs tracking-[0.14em] text-[#B69AE8]">
          CORE FOCUS
        </p>
        <ul className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {OWNER_PROFILE.coreFocus.map((item) => (
            <li
              key={item}
              className="flex items-center gap-2 text-sm text-[#A79EAF]"
            >
              <span className="h-1 w-1 rounded-full bg-[#7952C7]" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* Section D — Languages */}
      <div className="border-t border-[#302044] pt-4">
        <p className="font-mono text-xs tracking-[0.14em] text-[#746C7D]">
          LANGUAGES
        </p>
        <p className="mt-1 text-sm text-[#EEE8F5]">
          {OWNER_PROFILE.languages.join(" · ")}
        </p>
      </div>
    </div>
  );
}
