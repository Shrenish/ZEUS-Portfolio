"use client";

import Image from "next/image";
import { MapPin } from "lucide-react";
import { OWNER_PROFILE } from "@/data/zeus-world";

export function AboutPanel() {
  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Portrait stays on the left; identity copy uses the adjacent column. */}
      <div className="grid grid-cols-[5.25rem_minmax(0,1fr)] items-center gap-4 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-5">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-md border border-[#302044] bg-[#09080D] shadow-lg shadow-black/25">
          <Image
            src={OWNER_PROFILE.profileImage}
            alt={OWNER_PROFILE.name + " portrait"}
            fill
            sizes="(max-width: 640px) 84px, 112px"
            className="object-cover object-center"
          />
        </div>
        <div className="min-w-0">
          <h3 className="break-words font-serif text-[clamp(1.15rem,4.5vw,1.55rem)] font-semibold leading-tight text-[#EEE8F5]">
            {OWNER_PROFILE.name}
          </h3>
          <p className="mt-1 break-words font-mono text-[10px] leading-relaxed tracking-[0.08em] text-[#B69AE8] sm:text-xs">
            {OWNER_PROFILE.role}
          </p>
          <p className="mt-2 inline-flex items-start gap-1.5 break-words font-mono text-[10px] leading-relaxed text-[#A79EAF] sm:text-xs">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7952C7]" />
            <span>{OWNER_PROFILE.location}</span>
          </p>
        </div>
      </div>

      {/* Editorial biography */}
      <p className="border-t border-[#302044] pt-4 text-sm leading-relaxed text-[#EEE8F5]/90 sm:text-[15px]">
        {OWNER_PROFILE.biography}
      </p>

      {/* Focus areas */}
      <div className="border-t border-[#302044] pt-4">
        <p className="font-mono text-[11px] tracking-[0.14em] text-[#B69AE8] sm:text-xs">
          CORE FOCUS
        </p>
        <ul className="mt-2.5 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
          {OWNER_PROFILE.coreFocus.map((item) => (
            <li
              key={item}
              className="flex min-w-0 items-start gap-2 text-[13px] leading-snug text-[#A79EAF] sm:text-sm"
            >
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#7952C7]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Languages */}
      <div className="border-t border-[#302044] pt-4">
        <p className="font-mono text-[11px] tracking-[0.14em] text-[#746C7D] sm:text-xs">
          LANGUAGES
        </p>
        <p className="mt-1 text-sm leading-relaxed text-[#EEE8F5]">
          {OWNER_PROFILE.languages.join(" · ")}
        </p>
      </div>
    </div>
  );
}
