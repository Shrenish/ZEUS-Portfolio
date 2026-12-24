"use client";

import React, { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

interface ContentPanelProps {
  open: boolean;
  code: string;
  title: string;
  side?: "left" | "right";
  onClose: () => void;
  children: ReactNode;
}

export const ContentPanel: React.FC<ContentPanelProps> = ({
  open,
  code,
  title,
  side = "left",
  onClose,
  children,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <aside
      role="dialog"
      aria-modal="true"
      aria-label={title}
      tabIndex={-1}
      className={"zeus-translucent-surface fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] top-[4.75rem] z-40 max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain rounded-xl border border-[#222D32] p-4 shadow-2xl sm:inset-x-auto sm:bottom-8 sm:top-20 sm:max-h-[calc(100dvh-7rem)] sm:w-[min(42rem,calc(100vw-2rem))] sm:p-6 " + (side === "right" ? "sm:right-6" : "sm:left-6")}
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#222D32] pb-3 sm:pb-4">
        <div className="min-w-0">
          <p className="font-mono text-[10px] tracking-[0.14em] text-[#00BFA6] sm:text-xs">
            DISTRICT {code} //
          </p>
          <h2 className="mt-1 break-words font-serif text-[clamp(1.65rem,7vw,2.25rem)] font-semibold leading-tight tracking-tight text-[#E9EDE8] sm:text-[clamp(28px,2.4vw,36px)]">
            {title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close panel"
          className="grid min-h-10 min-w-10 shrink-0 place-items-center rounded border border-transparent text-[#93A1A8] transition hover:border-[#00BFA6] hover:bg-[#222D32] hover:text-[#E9EDE8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA6]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-4 min-w-0 break-words text-[14px] leading-relaxed text-[#E9EDE8] sm:mt-5 sm:text-[16px]">
        {children}
      </div>
    </aside>
  );
};
