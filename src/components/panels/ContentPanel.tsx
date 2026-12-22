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
      style={{
        backgroundImage:
          "radial-gradient(circle at 85% 0%, rgba(121, 82, 199, 0.22), transparent 55%), linear-gradient(to right, rgba(238, 232, 245, 0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(238, 232, 245, 0.03) 1px, transparent 1px)",
        backgroundSize: "100% 100%, 28px 28px, 28px 28px",
      }}
      className={`fixed inset-x-2 bottom-2 top-20 z-40 overflow-y-auto overscroll-contain rounded-xl border border-[#302044] bg-[#09080D]/96 p-5 shadow-2xl transition-all duration-300 sm:inset-x-auto sm:bottom-16 sm:top-20 sm:w-[calc(100%-2rem)] sm:max-w-md sm:p-6 ${
        side === "right" ? "sm:right-4" : "sm:left-4"
      }`}
    >
      <div className="flex items-start justify-between border-b border-[#302044] pb-4">
        <div>
          <p className="font-mono text-xs tracking-[0.14em] text-[#B69AE8]">
            DISTRICT {code} {"//"}
          </p>
          <h2 className="mt-1 font-serif text-[clamp(28px,2.4vw,36px)] font-semibold leading-tight tracking-tight text-[#EEE8F5]">
            {title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close panel"
          className="rounded border border-transparent p-1.5 text-[#A79EAF] transition hover:border-[#7952C7] hover:bg-[#302044]/50 hover:text-[#EEE8F5] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B69AE8]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-5 text-[16px] leading-relaxed text-[#EEE8F5]">
        {children}
      </div>
    </aside>
  );
};
