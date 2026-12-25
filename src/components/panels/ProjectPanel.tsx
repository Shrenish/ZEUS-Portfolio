"use client";

import React from "react";
import { Github } from "lucide-react";
import { PROJECTS } from "@/data/zeus-world";
import { ProjectItem } from "@/types/zeus";

interface ProjectPanelProps {
  selectedProjectId: ProjectItem["id"];
  onSelectProject: (id: ProjectItem["id"]) => void;
}

export const ProjectPanel: React.FC<ProjectPanelProps> = ({
  selectedProjectId,
  onSelectProject,
}) => {
  const project =
    PROJECTS.find((p) => p.id === selectedProjectId) ?? PROJECTS[0];

  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {PROJECTS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onSelectProject(p.id)}
            className={`rounded border px-2.5 py-1 font-mono-hud text-[10px] tracking-wider transition ${
              p.id === project.id
                ? "border-[#38e0ff] bg-[#38e0ff]/15 text-[#38e0ff]"
                : "border-cyan-400/20 bg-slate-900/70 text-slate-300 hover:text-white"
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>

      <h3 className="mt-5 text-2xl font-bold tracking-wide text-[#38e0ff]">
        {project.name}
      </h3>
      <p className="mt-0.5 text-sm font-medium text-slate-300">{project.role}</p>
      <p className="mt-3 text-[15px] leading-relaxed text-slate-200">
        {project.summary}
      </p>

      {project.note && (
        <p className="mt-3 rounded border border-amber-400/35 bg-amber-500/10 p-2.5 text-sm leading-relaxed text-amber-300">
          {project.note}
        </p>
      )}

      <div className="mt-5">
        <p className="font-mono-hud text-[10px] tracking-[0.14em] text-slate-400">
          TECHNOLOGIES
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {project.technologies.map((tech) => (
            <span
              key={tech}
              className="rounded border border-cyan-400/25 bg-slate-900/80 px-2.5 py-1 text-xs text-[#eaf4ff]"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5">
        <p className="font-mono-hud text-[10px] tracking-[0.14em] text-slate-400">
          KEY FEATURES
        </p>
        <ul className="mt-2 space-y-2 text-[15px] leading-relaxed text-slate-200">
          {project.features.map((f) => (
            <li key={f} className="flex gap-2">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#38e0ff]" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      </div>

      {project.githubUrl && (
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded border border-cyan-400/35 bg-slate-900/80 px-4 py-2.5 font-mono-hud text-[11px] tracking-wider text-[#eaf4ff] transition hover:border-[#38e0ff] hover:text-[#38e0ff]"
        >
          <Github className="h-4 w-4" />
          GITHUB REPOSITORY
        </a>
      )}
    </div>
  );
};
