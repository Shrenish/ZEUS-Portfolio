"use client";

import { Check, Copy, ExternalLink } from "lucide-react";
import { PUBLICATION } from "@/data/zeus-world";

interface ResearchPanelProps {
  copiedDoi: boolean;
  onCopyDoi: () => void;
}

export function ResearchPanel({ copiedDoi, onCopyDoi }: ResearchPanelProps) {
  return (
    <article className="space-y-5">
      {/* Section A — Academic Monograph Header */}
      <div>
        <h3 className="font-serif text-2xl font-semibold leading-snug text-[#EEE8F5]">
          {PUBLICATION.title}
        </h3>
        <div className="mt-3 space-y-1 border-l-2 border-[#7952C7] pl-3 font-mono text-xs text-[#A79EAF]">
          <p>{PUBLICATION.authors}</p>
          <p>{PUBLICATION.venue}</p>
          <p>
            {PUBLICATION.year} · DOI: {PUBLICATION.doi}
          </p>
        </div>
      </div>

      {/* Section B — Abstract Summary */}
      <p className="border-t border-[#302044] pt-4 text-[15px] leading-relaxed text-[#EEE8F5]/90">
        {PUBLICATION.abstractSummary}
      </p>

      {/* Section C — DOI Actions */}
      <div className="flex flex-col gap-2.5 border-t border-[#302044] pt-4 sm:flex-row">
        {PUBLICATION.url && (
          <a
            href={PUBLICATION.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded bg-[#7952C7] px-4 py-2.5 font-mono text-xs font-semibold tracking-[0.08em] text-[#EEE8F5] transition hover:bg-[#B69AE8] hover:text-[#09080D]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            READ PUBLICATION
          </a>
        )}
        <button
          type="button"
          onClick={onCopyDoi}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded border border-[#302044] bg-[#201A2B] px-4 py-2.5 font-mono text-xs tracking-[0.08em] text-[#EEE8F5] transition hover:border-[#7952C7]"
        >
          {copiedDoi ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#B69AE8]" />
              COPIED
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              COPY DOI
            </>
          )}
        </button>
      </div>
    </article>
  );
}
