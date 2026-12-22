"use client";

import React from "react";
import { NAV_ROUTES } from "@/data/zeus-world";
import { NavRoute } from "@/types/zeus";

interface WorldNavigationProps {
  activeRoute: NavRoute;
  onSelectRoute: (route: NavRoute) => void;
  onResetView: () => void;
  onOpenResume: () => void;
  onToggleMobileLegend: () => void;
}

export const WorldNavigation: React.FC<WorldNavigationProps> = ({
  activeRoute,
  onSelectRoute,
  onResetView,
  onOpenResume,
  onToggleMobileLegend,
}) => {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[#2A3540] bg-[#080E16]/90 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onResetView}
            className="text-left font-serif text-lg tracking-wide text-[#EAE6DC] transition hover:text-[#D6A66A] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D6A66A]"
          >
            ZEUS <span className="font-mono text-xs text-[#D6A66A]">{"//"}</span>{" "}
            <span className="font-mono text-xs font-medium tracking-[0.18em]">
              SHRENISH SARAVANAN
            </span>
          </button>
          <span className="hidden rounded border border-[#2A3540] bg-[#101923] px-2 py-0.5 font-mono text-[9px] tracking-[0.18em] text-[#D6A66A] xl:inline">
            NOCTURNE ATLAS
          </span>
        </div>

        <nav aria-label="Primary" className="flex items-center gap-2 sm:gap-4">
          <div className="hidden items-center gap-4 font-mono-hud text-[11px] tracking-[0.12em] lg:flex">
            {NAV_ROUTES.map((route) => (
              <button
                key={route}
                type="button"
                onClick={() => onSelectRoute(route)}
                className={`border-b-2 pb-1 transition ${
                  activeRoute === route
                    ? "border-[#D6A66A] text-[#EAE6DC]"
                    : "border-transparent text-[#A7ADB0] hover:text-[#EAE6DC]"
                }`}
              >
                {route}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleMobileLegend}
            className="rounded border border-[#2A3540] bg-[#101923] px-2.5 py-1.5 font-mono-hud text-[10px] tracking-wider text-[#EAE6DC] transition hover:border-[#D6A66A] lg:hidden"
          >
            DISTRICTS
          </button>

          <button
            type="button"
            onClick={onOpenResume}
            className="rounded border border-[#D6A66A]/65 bg-[#D6A66A]/10 px-3.5 py-1.5 font-mono-hud text-[11px] font-medium tracking-[0.14em] text-[#D6A66A] transition hover:bg-[#D6A66A] hover:text-[#080E16]"
          >
            RESUME
          </button>
        </nav>
      </div>
    </header>
  );
};
