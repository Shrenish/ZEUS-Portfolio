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
      className={`glass-panel fixed bottom-20 top-20 z-40 w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-lg p-6 ${
        side === "right" ? "right-4" : "left-4"
      }`}
    >
      <div className="flex items-start justify-between border-b border-cyan-400/20 pb-3">
        <div>
          <p className="font-mono-hud text-[10px] tracking-[0.18em] text-[#38e0ff]">
            DISTRICT {code} {"//"}
          </p>
          <h2 className="mt-0.5 text-lg font-bold tracking-wide text-[#eaf4ff]">
            {title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close panel"
          className="rounded p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-4">{children}</div>
    </aside>
  );
};
