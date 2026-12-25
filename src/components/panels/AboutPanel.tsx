"use client";

import Image from "next/image";
import { MapPin } from "lucide-react";
import { OWNER_PROFILE } from "@/data/zeus-world";

export function AboutPanel() {
  return (
    <div className="space-y-6">
      {/* Section A — Asymmetric Identity Header (Details Left, Portrait Right) */}
      <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <h3 className="font-serif text-2xl font-semibold leading-tight text-[#E9EDE8]">
            {OWNER_PROFILE.name}
          </h3>
          <p className="mt-1 font-mono text-xs tracking-[0.1em] text-[#00BFA6]">
            {OWNER_PROFILE.role}
          </p>
          <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-xs text-[#93A1A8]">
            <MapPin className="h-3.5 w-3.5 text-[#00BFA6]" />
            {OWNER_PROFILE.location}
          </p>
        </div>
        <div className="relative aspect-[4/5] w-40 shrink-0 overflow-hidden rounded-lg border border-[#222D32] bg-[#080B0F] sm:w-36">
          <Image
            src={OWNER_PROFILE.profileImage}
            alt={`${OWNER_PROFILE.name} portrait`}
            fill
            sizes="(max-width: 640px) 160px, 144px"
            className="object-cover object-top"
          />
        </div>
      </div>

      {/* Section B — Editorial Biography */}
      <p className="border-t border-[#222D32] pt-4 text-[15px] leading-relaxed text-[#E9EDE8]/90">
        {OWNER_PROFILE.biography}
      </p>

      {/* Section C — Focus Areas (typographic ledger) */}
      <div className="border-t border-[#222D32] pt-4">
        <p className="font-mono text-xs tracking-[0.14em] text-[#00BFA6]">
          CORE FOCUS
        </p>
        <ul className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {OWNER_PROFILE.coreFocus.map((item) => (
            <li
              key={item}
              className="flex items-center gap-2 text-sm text-[#93A1A8]"
            >
              <span className="h-1 w-1 rounded-full bg-[#00BFA6]" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* Section D — Languages */}
      <div className="border-t border-[#222D32] pt-4">
        <p className="font-mono text-xs tracking-[0.14em] text-[#93A1A8]">
          LANGUAGES
        </p>
        <p className="mt-1 text-sm text-[#E9EDE8]">
          {OWNER_PROFILE.languages.join(" · ")}
        </p>
      </div>
    </div>
  );
}
