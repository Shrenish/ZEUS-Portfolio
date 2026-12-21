"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  Code2,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Send,
  Zap,
} from "lucide-react";
import {
  EXPERIENCE,
  PROFILE,
  PROJECTS,
  SKILLS,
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
    <div className="min-h-screen bg-[#0a0a0f] text-zinc-100">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-zinc-800/70 bg-[#0a0a0f]/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <a
            href="#top"
            className="flex items-center gap-2 font-semibold tracking-tight text-white"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400 ring-1 ring-sky-500/30">
              <Zap className="h-4 w-4" />
            </span>
            <span>{PROFILE.brand}</span>
          </a>

          <nav className="hidden items-center gap-6 text-sm text-zinc-400 sm:flex">
            <a href="#about" className="transition hover:text-white">
              About
            </a>
            <a href="#projects" className="transition hover:text-white">
              Projects
            </a>
            <a href="#experience" className="transition hover:text-white">
              Experience
            </a>
            <a
              href="#contact"
              className="rounded-lg bg-zinc-100 px-3.5 py-1.5 font-medium text-zinc-950 transition hover:bg-white"
            >
              Contact
            </a>
          </nav>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-5xl px-6">
        {/* Hero */}
        <section className="relative py-24 sm:py-32">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-sky-500/10 blur-3xl" />

          <div className="relative max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/70 px-3.5 py-1 text-xs font-medium text-zinc-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Available for interesting projects
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
              Hi, I&apos;m {PROFILE.name}.
              <span className="mt-2 block bg-gradient-to-r from-sky-400 via-cyan-300 to-indigo-400 bg-clip-text text-transparent">
                {PROFILE.role}
              </span>
            </h1>

            <p className="mt-6 text-lg leading-relaxed text-zinc-400">
              {PROFILE.tagline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-medium text-zinc-950 transition hover:bg-sky-400"
              >
                View Projects
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/60 px-5 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-900"
              >
                Get in Touch
              </a>
            </div>
          </div>
        </section>

        {/* About & Skills */}
        <section
          id="about"
          className="border-t border-zinc-800/70 py-20"
        >
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
                About
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Turning ideas into clean software
              </h2>
              <p className="mt-4 leading-relaxed text-zinc-400">
                {PROFILE.about}
              </p>
              <div className="mt-6 flex items-center gap-2 text-sm text-zinc-400">
                <MapPin className="h-4 w-4 text-sky-400" />
                <span>{PROFILE.location}</span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
              {SKILLS.map((group) => (
                <div
                  key={group.category}
                  className="rounded-xl border border-zinc-800/80 bg-[#111118] p-5"
                >
                  <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
                    <Code2 className="h-4 w-4 text-sky-400" />
                    {group.category}
                  </div>
                  <ul className="space-y-2 text-sm text-zinc-400">
                    {group.items.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Projects */}
        <section
          id="projects"
          className="border-t border-zinc-800/70 py-20"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
                Projects
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Selected Work
              </h2>
            </div>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm text-zinc-400 transition hover:text-white"
            >
              More on GitHub
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {PROJECTS.map((project) => (
              <article
                key={project.title}
                className="group flex flex-col justify-between rounded-xl border border-zinc-800/80 bg-[#111118] p-6 transition hover:border-zinc-700"
              >
                <div>
                  <h3 className="text-lg font-semibold text-white transition group-hover:text-sky-400">
                    {project.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                    {project.description}
                  </p>
                </div>

                <div className="mt-6">
                  <div className="flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-300 ring-1 ring-zinc-800"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 flex items-center gap-4 border-t border-zinc-800/80 pt-4 text-sm">
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-zinc-300 transition hover:text-white"
                    >
                      <Github className="h-4 w-4" />
                      Source
                    </a>
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-sky-400 transition hover:text-sky-300"
                      >
                        Live
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Experience */}
        <section
          id="experience"
          className="border-t border-zinc-800/70 py-20"
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
            Experience
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Timeline
          </h2>

          <div className="mt-10 space-y-6">
            {EXPERIENCE.map((item) => (
              <div
                key={`${item.role}-${item.period}`}
                className="relative rounded-xl border border-zinc-800/80 bg-[#111118] p-6"
              >
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      {item.role}
                    </h3>
                    <p className="text-sm text-sky-400">{item.company}</p>
                  </div>
                  <span className="w-fit rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-xs font-medium text-zinc-400">
                    {item.period}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  {item.summary}
                </p>
                <ul className="mt-4 space-y-1.5 text-sm text-zinc-300">
                  {item.highlights.map((h) => (
                    <li key={h} className="flex gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section
          id="contact"
          className="border-t border-zinc-800/70 py-20"
        >
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
                Contact
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Let&apos;s build something together
              </h2>
              <p className="mt-4 leading-relaxed text-zinc-400">
                Have a project in mind or just want to say hello? Send a message
                using the form or reach out through any of the links below.
              </p>

              <div className="mt-8 space-y-3 text-sm">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="flex items-center gap-3 text-zinc-300 transition hover:text-white"
                >
                  <Mail className="h-4 w-4 text-sky-400" />
                  {PROFILE.email}
                </a>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 text-zinc-300 transition hover:text-white"
                >
                  <Github className="h-4 w-4 text-sky-400" />
                  github.com/Shrenish
                </a>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 text-zinc-300 transition hover:text-white"
                >
                  <Linkedin className="h-4 w-4 text-sky-400" />
                  LinkedIn
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleSubmit}
                className="space-y-4 rounded-xl border border-zinc-800/80 bg-[#111118] p-6"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="name"
                      className="mb-1.5 block text-xs font-medium text-zinc-400"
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
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="email"
                      className="mb-1.5 block text-xs font-medium text-zinc-400"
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
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-sky-500"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="mb-1.5 block text-xs font-medium text-zinc-400"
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
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-sky-500"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-medium text-zinc-950 transition hover:bg-sky-400"
                  >
                    <Send className="h-4 w-4" />
                    Send Message
                  </button>
                  {submitted && (
                    <span className="text-sm text-emerald-400">
                      Thanks! Your message has been queued.
                    </span>
                  )}
                </div>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-800/70 py-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-6 text-xs text-zinc-500 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {PROFILE.brand}. Built with Next.js
            &amp; Tailwind CSS.
          </p>
          <a href="#top" className="transition hover:text-zinc-300">
            Back to top &uarr;
          </a>
        </div>
      </footer>
    </div>
  );
}
