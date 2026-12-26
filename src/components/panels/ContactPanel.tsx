"use client";

import React, { useState, type FormEvent } from "react";
import { ExternalLink, Github, Linkedin, Mail, Send } from "lucide-react";
import { CONTACT_INFO } from "@/data/zeus-world";
import { DoodleGuestbook } from "@/components/panels/DoodleGuestbook";
import { ColleaguesBox } from "@/components/panels/ColleaguesBox";

export const ContactPanel: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function copyEmail() {
    navigator.clipboard?.writeText(CONTACT_INFO.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string; fallback?: string };
      if (res.status === 422 || res.status === 429 || res.status === 400) {
        setStatus(data.error ?? "Please verify the form fields.");
        return;
      }
      if (data.fallback === "mailto" || res.status === 501) {
        setStatus("Opening your email client...");
        const subject = encodeURIComponent(`ZEUS Portfolio Inquiry from ${form.name}`);
        const body = encodeURIComponent(`${form.message}\n\n— ${form.name} (${form.email})`);
        window.location.href = `mailto:${CONTACT_INFO.email}?subject=${subject}&body=${body}`;
      }
    } catch {
      setStatus("Opening your email client...");
      window.location.href = `mailto:${CONTACT_INFO.email}`;
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2.5 text-xs">
        <div className="flex items-center justify-between gap-2 rounded border border-cyan-400/20 bg-slate-900/80 p-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <Mail className="h-4 w-4 shrink-0 text-[#38e0ff]" />
            <span className="truncate text-[#eaf4ff]">{CONTACT_INFO.email}</span>
          </div>
          <button
            type="button"
            onClick={copyEmail}
            className="shrink-0 rounded border border-[#38e0ff]/40 px-2 py-1 font-mono-hud text-[9px] text-[#38e0ff]"
          >
            {copied ? "COPIED" : "COPY"}
          </button>
        </div>

        <a
          href={CONTACT_INFO.github}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded border border-cyan-400/20 bg-slate-900/80 p-3 transition hover:border-[#38e0ff]"
        >
          <span className="flex items-center gap-2.5 text-[#eaf4ff]">
            <Github className="h-4 w-4 text-[#38e0ff]" />
            github.com/Shrenish
          </span>
          <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
        </a>

        <a
          href={CONTACT_INFO.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded border border-cyan-400/20 bg-slate-900/80 p-3 transition hover:border-[#38e0ff]"
        >
          <span className="flex items-center gap-2.5 text-[#eaf4ff]">
            <Linkedin className="h-4 w-4 text-[#38e0ff]" />
            LinkedIn Profile
          </span>
          <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
        </a>
      </div>

      <form onSubmit={handleSubmit} className="space-y-2.5">
        <p className="font-mono-hud text-[10px] tracking-[0.14em] text-slate-400">
          SEND MESSAGE
        </p>
        <input
          type="text"
          required
          minLength={2}
          maxLength={100}
          placeholder="Your name"
          value={form.name}
          onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
          className="w-full rounded border border-cyan-400/20 bg-slate-950 px-3 py-2 text-xs text-[#eaf4ff] placeholder-slate-500 outline-none focus:border-[#38e0ff]"
        />
        <input
          type="email"
          required
          maxLength={254}
          placeholder="Your email"
          value={form.email}
          onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))}
          className="w-full rounded border border-cyan-400/20 bg-slate-950 px-3 py-2 text-xs text-[#eaf4ff] placeholder-slate-500 outline-none focus:border-[#38e0ff]"
        />
        <textarea
          rows={3}
          required
          minLength={10}
          maxLength={2000}
          placeholder="Message..."
          value={form.message}
          onChange={(e) => setForm((s) => ({ ...s, message: e.target.value }))}
          className="w-full rounded border border-cyan-400/20 bg-slate-950 px-3 py-2 text-xs text-[#eaf4ff] placeholder-slate-500 outline-none focus:border-[#38e0ff]"
        />
        {status && (
          <p role="status" className="text-[11px] text-[#38e0ff]">
            {status}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded bg-[#38e0ff] py-2.5 font-mono-hud text-xs font-semibold tracking-[0.12em] text-slate-950 transition hover:bg-cyan-300 disabled:opacity-60"
        >
          <Send className="h-3.5 w-3.5" />
          {submitting ? "VALIDATING..." : "SEND MESSAGE"}
        </button>
      </form>

      <DoodleGuestbook />
      <ColleaguesBox />
    </div>
  );
};
