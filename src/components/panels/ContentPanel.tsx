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
      aria-label={title}
      className={`fixed inset-x-2 bottom-2 top-20 z-40 overflow-y-auto overscroll-contain rounded-lg border border-[#2A3540] bg-[#101923]/95 p-5 shadow-2xl transition-all duration-300 sm:inset-x-auto sm:bottom-16 sm:top-20 sm:w-[calc(100%-2rem)] sm:max-w-md sm:p-6 ${
        side === "right" ? "sm:right-4" : "sm:left-4"
      }`}
    >
      <div className="flex items-start justify-between border-b border-[#2A3540] pb-4">
        <div>
          <p className="font-mono text-xs tracking-[0.14em] text-[#D6A66A]">
            DISTRICT {code} {"//"}
          </p>
          <h2 className="mt-1 font-serif text-[clamp(26px,2.2vw,34px)] leading-tight tracking-tight text-[#EAE6DC]">
            {title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close panel"
          className="rounded border border-transparent p-1.5 text-[#A7ADB0] transition hover:border-[#2A3540] hover:bg-[#18232E] hover:text-[#EAE6DC] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D6A66A]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-5 text-[15px] leading-relaxed">{children}</div>
    </aside>
  );
};
