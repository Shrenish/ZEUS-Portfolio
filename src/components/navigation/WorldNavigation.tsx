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
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[#222D32] bg-[#080B0F]/95 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-2 px-3 sm:px-6">
        <div className="flex min-w-0 items-center">
          <button
            type="button"
            onClick={onResetView}
            aria-label="ZEUS home"
            className="flex min-w-0 flex-col items-start justify-center text-left leading-none transition hover:text-[#00BFA6] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#00BFA6]"
          >
            <span className="whitespace-nowrap font-serif text-[25px] font-semibold tracking-wide text-[#E9EDE8]">
              ZEUS <span className="font-mono text-xs text-[#00BFA6]">//</span>
            </span>
            <span className="mt-1 hidden whitespace-nowrap font-sans text-[9px] font-semibold tracking-[0.16em] text-[#93A1A8] sm:block">
              SHRENISH SARAVANAN
            </span>
          </button>
        </div>

        <nav aria-label="Primary" className="flex shrink-0 items-center gap-1.5 sm:gap-5">
          <div className="hidden items-center gap-5 font-sans text-[14px] font-semibold tracking-[0.04em] lg:flex">
            {NAV_ROUTES.map((route) => (
              <button
                key={route}
                type="button"
                onClick={() => onSelectRoute(route)}
                className={"border-b-2 pb-1 transition " + (activeRoute === route
                  ? "border-[#00BFA6] text-[#E9EDE8]"
                  : "border-transparent text-[#93A1A8] hover:text-[#E9EDE8]")}
              >
                {route}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleMobileLegend}
            aria-label="Open district navigation"
            className="min-h-10 whitespace-nowrap rounded border border-[#222D32] bg-[#141B20] px-2.5 py-1.5 font-mono text-[10px] tracking-[0.06em] text-[#E9EDE8] transition hover:border-[#00BFA6] sm:px-3 sm:text-[13px] lg:hidden"
          >
            DISTRICTS
          </button>

          <button
            type="button"
            onClick={onOpenResume}
            className="min-h-10 whitespace-nowrap rounded border border-[#00BFA6] bg-[#00BFA6]/15 px-3 py-1.5 font-mono text-[10px] font-medium tracking-[0.08em] text-[#E9EDE8] transition hover:bg-[#00BFA6] hover:text-[#080B0F] sm:px-4 sm:text-[13px]"
          >
            RESUME
          </button>
        </nav>
      </div>
    </header>
  );
};
