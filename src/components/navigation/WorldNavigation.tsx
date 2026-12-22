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
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[#35121F] bg-[#100D10]/92 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3.5">
          <button
            type="button"
            onClick={onResetView}
            className="text-left font-serif text-[26px] font-semibold leading-none tracking-wide text-[#F0E5DC] transition hover:text-[#B77C89] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B77C89]"
          >
            ZEUS <span className="font-mono text-xs text-[#B77C89]">{"//"}</span>{" "}
            <span className="font-sans text-[14px] font-semibold tracking-[0.06em]">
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
                    ? "border-[#651E32] text-[#F0E5DC]"
                    : "border-transparent text-[#91868A] hover:text-[#F0E5DC]"
                }`}
              >
                {route}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleMobileLegend}
            className="rounded border border-[#35121F] bg-[#191417] px-3 py-1.5 font-mono text-[13px] tracking-[0.06em] text-[#F0E5DC] transition hover:border-[#651E32] lg:hidden"
          >
            DISTRICTS
          </button>

          <button
            type="button"
            onClick={onOpenResume}
            className="rounded border border-[#651E32] bg-[#651E32]/25 px-4 py-1.5 font-mono text-[13px] font-medium tracking-[0.08em] text-[#F0E5DC] transition hover:bg-[#651E32]"
          >
            RESUME
          </button>
        </nav>
      </div>
    </header>
  );
};
