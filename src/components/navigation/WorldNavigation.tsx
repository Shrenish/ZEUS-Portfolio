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
    <header className="fixed inset-x-0 top-0 z-40 border-b border-cyan-400/20 bg-slate-950/80 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onResetView}
            className="text-left font-mono-hud text-sm font-semibold tracking-[0.16em] text-[#38e0ff] transition hover:opacity-90"
          >
            ZEUS {"//"} SHRENISH SARAVANAN
          </button>
          <span className="hidden font-mono-hud text-[10px] tracking-[0.1em] text-slate-400 md:inline">
            SOFTWARE DEVELOPER | AI ENGINEER
          </span>
        </div>

        <nav aria-label="Primary" className="flex items-center gap-2 sm:gap-4">
          <div className="hidden items-center gap-5 font-mono-hud text-[11px] tracking-[0.12em] lg:flex">
            {NAV_ROUTES.map((route) => (
              <button
                key={route}
                type="button"
                onClick={() => onSelectRoute(route)}
                className={`border-b-2 pb-1 transition ${
                  activeRoute === route
                    ? "border-[#38e0ff] text-[#38e0ff]"
                    : "border-transparent text-slate-300 hover:text-white"
                }`}
              >
                {route}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleMobileLegend}
            className="rounded border border-cyan-400/30 px-2.5 py-1.5 font-mono-hud text-[10px] tracking-wider text-slate-200 transition hover:border-[#38e0ff] hover:text-[#38e0ff] lg:hidden"
          >
            DISTRICTS
          </button>

          <button
            type="button"
            onClick={onOpenResume}
            className="rounded border border-[#38e0ff]/65 bg-[#38e0ff]/10 px-3.5 py-1.5 font-mono-hud text-[11px] font-medium tracking-[0.14em] text-[#38e0ff] transition hover:bg-[#38e0ff] hover:text-slate-950"
          >
            RESUME
          </button>
        </nav>
      </div>
    </header>
  );
};
