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
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[#222D32] bg-[#080B0F]/94 backdrop-blur-md">
      <div className="flex h-14 items-center justify-between gap-2 px-3 sm:h-16 sm:px-6">
        <div className="flex min-w-0 items-center">
          <button
            type="button"
            onClick={onResetView}
            className="flex items-center gap-1.5 truncate text-left font-serif text-[20px] font-semibold leading-none tracking-wide text-[#E9EDE8] transition hover:text-[#00BFA6] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#00BFA6] sm:text-[26px]"
          >
            <span>ZEUS</span>
            <span className="font-mono text-xs text-[#00BFA6]">{"//"}</span>
            <span className="truncate font-sans text-[11px] font-semibold tracking-[0.06em] sm:text-[14px]">
              SHRENISH SARAVANAN
            </span>
          </button>
        </div>

        <nav aria-label="Primary" className="flex items-center gap-2.5 sm:gap-5">
          <div className="hidden items-center gap-5 font-sans text-[14px] font-semibold tracking-[0.04em] lg:flex">
            {NAV_ROUTES.map((route) => (
              <button
                key={route}
                type="button"
                onClick={() => onSelectRoute(route)}
                className={`border-b-2 pb-1 transition ${
                  activeRoute === route
                    ? "border-[#00BFA6] text-[#E9EDE8]"
                    : "border-transparent text-[#93A1A8] hover:text-[#E9EDE8]"
                }`}
              >
                {route}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleMobileLegend}
            className="rounded border border-[#222D32] bg-[#141B20] px-3 py-1.5 font-mono text-[13px] tracking-[0.06em] text-[#E9EDE8] transition hover:border-[#00BFA6] lg:hidden"
          >
            DISTRICTS
          </button>

          <button
            type="button"
            onClick={onOpenResume}
            className="rounded border border-[#00BFA6] bg-[#00BFA6]/15 px-4 py-1.5 font-mono text-[13px] font-medium tracking-[0.08em] text-[#E9EDE8] transition hover:bg-[#00BFA6] hover:text-[#080B0F]"
          >
            RESUME
          </button>
        </nav>
      </div>
    </header>
  );
};
