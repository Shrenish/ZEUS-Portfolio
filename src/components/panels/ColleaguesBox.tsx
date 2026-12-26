"use client";

import React, { useState } from "react";
import { ChevronDown, ExternalLink, Users } from "lucide-react";
import { COLLEAGUES } from "@/data/colleagues";

function formatDisplayHost(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

const ACCENT_PALETTE = [
  { border: "border-[#00BFA6]/35 hover:border-[#00BFA6]", text: "text-[#00BFA6]" },
  { border: "border-[#69BDE0]/35 hover:border-[#69BDE0]", text: "text-[#69BDE0]" },
  { border: "border-[#D8B58B]/35 hover:border-[#D8B58B]", text: "text-[#D8B58B]" },
  { border: "border-[#B69AE8]/35 hover:border-[#B69AE8]", text: "text-[#B69AE8]" },
];

export const ColleaguesBox: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section
      aria-label="Colleagues"
      className="rounded-lg border border-[#00BFA6]/25 bg-[#080B0F]/75 p-4 backdrop-blur-md"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 font-mono-hud text-xs font-semibold tracking-[0.12em] text-[#00BFA6]">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            COLLEAGUES
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">
            Explore the portfolios of people I&apos;ve worked and connected with.
          </p>
        </div>
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#00BFA6]/40 bg-[#00BFA6]/10 px-3 py-1.5 font-mono-hud text-[11px] font-semibold tracking-[0.08em] text-[#E9EDE8] transition hover:border-[#00BFA6] hover:bg-[#00BFA6]/20 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#00BFA6]"
        >
          <span>{isOpen ? "HIDE" : "VIEW"}</span>
          <ChevronDown
            aria-hidden="true"
            className={`h-3.5 w-3.5 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-[#00BFA6]" : ""
            }`}
          />
        </button>
      </div>

      {isOpen && (
        <div className="mt-3 space-y-2 border-t border-[#222D32] pt-3">
          {COLLEAGUES.map((colleague, index) => {
            const displayHost = formatDisplayHost(colleague.url);
            const accent = ACCENT_PALETTE[index % ACCENT_PALETTE.length];
            return (
              <a
                key={colleague.url}
                href={colleague.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-between gap-3 rounded-md border bg-[#141B20]/70 px-3.5 py-2.5 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#00BFA6] ${accent.border}`}
              >
                <div className="min-w-0">
                  <p className="truncate font-sans text-sm font-medium text-[#E9EDE8]">
                    {colleague.name}
                  </p>
                  <p className={`truncate font-mono-hud text-[11px] ${accent.text}`}>
                    {displayHost}
                  </p>
                </div>
                <ExternalLink
                  className={`h-3.5 w-3.5 shrink-0 ${accent.text}`}
                  aria-hidden="true"
                />
              </a>
            );
          })}
        </div>
      )}
    </section>
  );
};
