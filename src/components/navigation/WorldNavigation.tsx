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
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[#302044] bg-[#09080D]/94 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3.5">
          <button
            type="button"
            onClick={onResetView}
            className="text-left font-serif text-[26px] font-semibold leading-none tracking-wide text-[#EEE8F5] transition hover:text-[#B69AE8] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B69AE8]"
          >
            ZEUS <span className="font-mono text-xs text-[#B69AE8]">{"//"}</span>{" "}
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
                    ? "border-[#7952C7] text-[#EEE8F5]"
                    : "border-transparent text-[#A79EAF] hover:text-[#EEE8F5]"
                }`}
              >
                {route}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleMobileLegend}
            className="rounded border border-[#302044] bg-[#15111D] px-3 py-1.5 font-mono text-[13px] tracking-[0.06em] text-[#EEE8F5] transition hover:border-[#7952C7] lg:hidden"
          >
            DISTRICTS
          </button>

          <button
            type="button"
            onClick={onOpenResume}
            className="rounded border border-[#7952C7] bg-[#7952C7]/20 px-4 py-1.5 font-mono text-[13px] font-medium tracking-[0.08em] text-[#EEE8F5] transition hover:bg-[#7952C7]"
          >
            RESUME
          </button>
        </nav>
      </div>
    </header>
  );
};
