"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  Github,
  Linkedin,
  Mail,
  Send,
} from "lucide-react";
import {
  DISCIPLINES,
  EXPERIENCE,
  PROFILE,
  PROJECTS,
} from "@/data/portfolio";

export default function HomePage() {
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    setFormState({ name: "", email: "", message: "" });
  }

  return (
    <div className="min-h-screen bg-[#0e1012] text-[#f0ece4]">
      {/* Sophisticated Minimal Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#f0ece4]/[0.08] bg-[#0e1012]/85 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-6 lg:px-10">
          <a
            href="#top"
            className="flex items-center gap-3 text-[#f0ece4] transition hover:opacity-90"
          >
            <span className="h-2 w-2 rounded-full bg-[#b89364]" />
            <span className="font-mono-meta text-sm font-medium tracking-[0.28em]">
              {PROFILE.brand}
            </span>
          </a>

          <nav className="hidden items-center gap-8 text-[13px] tracking-wide text-[#9a968e] sm:flex">
            <a href="#about" className="transition hover:text-[#f0ece4]">
              About
            </a>
            <a href="#projects" className="transition hover:text-[#f0ece4]">
              Work
            </a>
            <a href="#experience" className="transition hover:text-[#f0ece4]">
              Experience
            </a>
            <a
              href="#contact"
              className="border border-[#b89364]/45 px-4 py-2 text-[#d2b184] transition hover:border-[#b89364] hover:bg-[#b89364]/10"
            >
              Inquire
            </a>
          </nav>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-6xl px-6 lg:px-10">
        {/* Asymmetric Editorial Hero with Signature Floating Island */}
        <section className="grid min-h-[calc(100vh-5rem)] items-center gap-12 py-16 lg:grid-cols-12 lg:gap-8 lg:py-20">
          <div className="order-2 lg:order-1 lg:col-span-6">
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.25em] text-[#b89364]">
              {PROFILE.eyebrow}
            </p>

            <h1 className="font-display mt-6 text-5xl font-medium leading-[1.02] tracking-tight text-[#f0ece4] sm:text-6xl lg:text-7xl">
              {PROFILE.name}
              <span className="mt-2 block italic text-[#b89364]">
                Software &amp; Systems
              </span>
            </h1>

            <p className="mt-7 max-w-lg text-base leading-relaxed text-[#9a968e] sm:text-lg">
              {PROFILE.tagline}
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-5">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 bg-[#b89364] px-6 py-3 text-sm font-medium tracking-wide text-[#0e1012] transition hover:bg-[#d2b184]"
              >
                Explore Case Studies
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 border-b border-[#7a8a99]/60 pb-1 text-sm text-[#f0ece4] transition hover:border-[#b89364] hover:text-[#d2b184]"
              >
                Start a Conversation
              </a>
            </div>

            <div className="mt-14 grid max-w-md grid-cols-3 gap-6 border-t border-[#f0ece4]/[0.08] pt-6">
              <div>
                <p className="font-mono-meta text-[10px] uppercase tracking-[0.2em] text-[#7a8a99]">
                  Base
                </p>
                <p className="mt-1 text-sm text-[#f0ece4]">{PROFILE.location}</p>
              </div>
              <div>
                <p className="font-mono-meta text-[10px] uppercase tracking-[0.2em] text-[#7a8a99]">
                  Focus
                </p>
                <p className="mt-1 text-sm text-[#f0ece4]">Full-Stack</p>
              </div>
              <div>
                <p className="font-mono-meta text-[10px] uppercase tracking-[0.2em] text-[#7a8a99]">
                  Status
                </p>
                <p className="mt-1 text-sm text-[#d2b184]">Available</p>
              </div>
            </div>
          </div>

          <div className="relative order-1 flex items-center justify-center lg:order-2 lg:col-span-6">
            <div className="pointer-events-none absolute inset-6 rounded-full bg-[#7a8a99]/10 blur-3xl" />
            <div className="animate-float-slow relative w-full max-w-[540px]">
              <Image
                src="/images/zeus-island.jpg"
                alt="Floating miniature island with modern minimalist architecture"
                width={900}
                height={900}
                priority
                className="h-auto w-full object-contain drop-shadow-[0_32px_60px_rgba(0,0,0,0.65)]"
              />
            </div>
          </div>
        </section>

        {/* About & Disciplines */}
        <section
          id="about"
          className="border-t border-[#f0ece4]/[0.08] py-24 lg:py-32"
        >
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono-meta text-[11px] uppercase tracking-[0.25em] text-[#b89364]">
                01 / Philosophy
              </p>
              <h2 className="font-display mt-4 text-4xl font-medium leading-[1.1] text-[#f0ece4] sm:text-5xl">
                Crafted like architecture, engineered for longevity.
              </h2>
              <p className="mt-6 leading-relaxed text-[#9a968e]">
                {PROFILE.about}
              </p>
            </div>

            <div className="divide-y divide-[#f0ece4]/[0.08] border-y border-[#f0ece4]/[0.08] lg:col-span-7">
              {DISCIPLINES.map((group) => (
                <div
                  key={group.number}
                  className="grid gap-4 py-7 sm:grid-cols-12 sm:items-start"
                >
                  <span className="font-mono-meta text-xs text-[#b89364] sm:col-span-2">
                    {group.number}
                  </span>
                  <div className="sm:col-span-5">
                    <h3 className="text-base font-medium text-[#f0ece4]">
                      {group.category}
                    </h3>
                    <p className="mt-1 text-sm text-[#9a968e]">
                      {group.description}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 sm:col-span-5 sm:justify-end">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className="font-mono-meta text-xs text-[#7a8a99]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Premium Case-Study Project Showcase */}
        <section
          id="projects"
          className="border-t border-[#f0ece4]/[0.08] py-24 lg:py-32"
        >
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-meta text-[11px] uppercase tracking-[0.25em] text-[#b89364]">
                02 / Selected Work
              </p>
              <h2 className="font-display mt-4 text-4xl font-medium text-[#f0ece4] sm:text-5xl">
                Case Studies
              </h2>
            </div>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-sm text-[#9a968e] transition hover:text-[#f0ece4]"
            >
              View GitHub Archive
              <ArrowUpRight className="h-4 w-4 text-[#b89364]" />
            </a>
          </div>

          <div className="mt-16 space-y-24">
            {PROJECTS.map((project, idx) => {
              const reversed = idx % 2 === 1;
              return (
                <article
                  key={project.title}
                  className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12"
                >
                  <div
                    className={`group relative overflow-hidden border border-[#f0ece4]/[0.08] bg-[#14171a] lg:col-span-7 ${
                      reversed ? "lg:order-2" : "lg:order-1"
                    }`}
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden">
                      <Image
                        src={project.image}
                        alt={project.imageAlt}
                        width={1200}
                        height={750}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                      />
                    </div>
                  </div>

                  <div
                    className={`lg:col-span-5 ${
                      reversed ? "lg:order-1" : "lg:order-2"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span className="font-mono-meta text-xs text-[#b89364]">
                        {project.index}
                      </span>
                      <span className="h-px w-8 bg-[#b89364]/40" />
                      <span className="font-mono-meta text-[11px] uppercase tracking-[0.18em] text-[#7a8a99]">
                        {project.year} · {project.status}
                      </span>
                    </div>

                    <h3 className="font-display mt-4 text-3xl font-medium text-[#f0ece4] sm:text-4xl">
                      {project.title}
                    </h3>
                    <p className="mt-1 text-sm text-[#b89364]">
                      {project.subtitle}
                    </p>
                    <p className="mt-5 text-sm leading-relaxed text-[#9a968e] sm:text-base">
                      {project.description}
                    </p>

                    <div className="mt-6 grid grid-cols-2 gap-4 border-y border-[#f0ece4]/[0.08] py-4">
                      {project.metrics.map((metric) => (
                        <div key={metric.label}>
                          <p className="font-mono-meta text-[10px] uppercase tracking-[0.18em] text-[#7a8a99]">
                            {metric.label}
                          </p>
                          <p className="mt-1 text-sm font-medium text-[#f0ece4]">
                            {metric.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2">
                      {project.stack.map((tech) => (
                        <span
                          key={tech}
                          className="font-mono-meta text-xs text-[#9a968e]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="mt-7 flex items-center gap-6">
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 text-sm text-[#f0ece4] transition hover:text-[#d2b184]"
                      >
                        <Github className="h-4 w-4" />
                        Source Code
                      </a>
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm text-[#b89364] transition hover:text-[#d2b184]"
                        >
                          Live Demo
                          <ArrowUpRight className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Experience Ledger */}
        <section
          id="experience"
          className="border-t border-[#f0ece4]/[0.08] py-24 lg:py-32"
        >
          <p className="font-mono-meta text-[11px] uppercase tracking-[0.25em] text-[#b89364]">
            03 / Experience
          </p>
          <h2 className="font-display mt-4 text-4xl font-medium text-[#f0ece4] sm:text-5xl">
            Timeline
          </h2>

          <div className="mt-12 divide-y divide-[#f0ece4]/[0.08] border-y border-[#f0ece4]/[0.08]">
            {EXPERIENCE.map((item) => (
              <div
                key={`${item.role}-${item.period}`}
                className="grid gap-6 py-10 lg:grid-cols-12"
              >
                <div className="lg:col-span-3">
                  <p className="font-mono-meta text-xs text-[#b89364]">
                    {item.period}
                  </p>
                  <p className="mt-1 text-sm text-[#7a8a99]">{item.company}</p>
                </div>
                <div className="lg:col-span-9">
                  <h3 className="font-display text-2xl font-medium text-[#f0ece4] sm:text-3xl">
                    {item.role}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#9a968e] sm:text-base">
                    {item.summary}
                  </p>
                  <ul className="mt-5 space-y-2 text-sm text-[#f0ece4]/85">
                    {item.highlights.map((h) => (
                      <li key={h} className="flex gap-3">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b89364]" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Contact Section */}
        <section
          id="contact"
          className="border-t border-[#f0ece4]/[0.08] py-24 lg:py-32"
        >
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono-meta text-[11px] uppercase tracking-[0.25em] text-[#b89364]">
                04 / Contact
              </p>
              <h2 className="font-display mt-4 text-4xl font-medium leading-[1.08] text-[#f0ece4] sm:text-5xl">
                Let&apos;s build something enduring.
              </h2>
              <p className="mt-6 leading-relaxed text-[#9a968e]">
                Open to thoughtful engineering collaborations, full-stack
                builds, and technical conversations.
              </p>

              <div className="mt-10 space-y-4 text-sm">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="flex items-center gap-3 text-[#f0ece4]/85 transition hover:text-[#d2b184]"
                >
                  <Mail className="h-4 w-4 text-[#b89364]" />
                  {PROFILE.email}
                </a>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 text-[#f0ece4]/85 transition hover:text-[#d2b184]"
                >
                  <Github className="h-4 w-4 text-[#b89364]" />
                  github.com/Shrenish
                </a>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 text-[#f0ece4]/85 transition hover:text-[#d2b184]"
                >
                  <Linkedin className="h-4 w-4 text-[#b89364]" />
                  LinkedIn
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleSubmit}
                className="space-y-5 border border-[#f0ece4]/[0.08] bg-[#14171a] p-8"
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="name"
                      className="font-mono-meta mb-2 block text-[11px] uppercase tracking-[0.18em] text-[#7a8a99]"
                    >
                      Name
                    </label>
                    <input
                      id="name"
                      type="text"
                      required
                      value={formState.name}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, name: e.target.value }))
                      }
                      placeholder="Your name"
                      className="w-full border border-[#f0ece4]/10 bg-[#0e1012] px-4 py-3 text-sm text-[#f0ece4] placeholder-[#7a8a99]/50 outline-none transition focus:border-[#b89364]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="email"
                      className="font-mono-meta mb-2 block text-[11px] uppercase tracking-[0.18em] text-[#7a8a99]"
                    >
                      Email
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      value={formState.email}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, email: e.target.value }))
                      }
                      placeholder="you@example.com"
                      className="w-full border border-[#f0ece4]/10 bg-[#0e1012] px-4 py-3 text-sm text-[#f0ece4] placeholder-[#7a8a99]/50 outline-none transition focus:border-[#b89364]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="font-mono-meta mb-2 block text-[11px] uppercase tracking-[0.18em] text-[#7a8a99]"
                  >
                    Message
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    required
                    value={formState.message}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, message: e.target.value }))
                    }
                    placeholder="Tell me about your project..."
                    className="w-full border border-[#f0ece4]/10 bg-[#0e1012] px-4 py-3 text-sm text-[#f0ece4] placeholder-[#7a8a99]/50 outline-none transition focus:border-[#b89364]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 bg-[#b89364] px-6 py-3 text-sm font-medium tracking-wide text-[#0e1012] transition hover:bg-[#d2b184]"
                  >
                    <Send className="h-4 w-4" />
                    Send Message
                  </button>
                  {submitted && (
                    <span className="text-sm text-[#d2b184]">
                      Thank you — your message has been recorded.
                    </span>
                  )}
                </div>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#f0ece4]/[0.08] py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-xs text-[#7a8a99] sm:flex-row lg:px-10">
          <p className="font-mono-meta tracking-[0.16em]">
            &copy; {new Date().getFullYear()} {PROFILE.brand}
          </p>
          <a href="#top" className="transition hover:text-[#f0ece4]">
            Back to top &uarr;
          </a>
        </div>
      </footer>
    </div>
  );
}
