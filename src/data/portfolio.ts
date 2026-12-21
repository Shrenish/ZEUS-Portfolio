export interface Project {
  title: string;
  description: string;
  tags: string[];
  githubUrl: string;
  liveUrl?: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  summary: string;
  highlights: string[];
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export const PROFILE = {
  name: "Shrenish",
  brand: "ZEUS",
  role: "Full-Stack Developer & Creator",
  tagline:
    "Building fast, reliable, and thoughtfully crafted web applications with modern tools.",
  about:
    "I'm a developer focused on clean architecture, responsive interfaces, and turning ideas into production-ready software. I enjoy working across the stack—from crafting crisp React UIs to designing resilient APIs and developer workflows.",
  location: "India",
  email: "hello@example.com",
  github: "https://github.com/Shrenish",
  linkedin: "https://linkedin.com",
};

export const SKILLS: SkillGroup[] = [
  {
    category: "Frontend",
    items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "HTML/CSS"],
  },
  {
    category: "Backend",
    items: ["Node.js", "REST APIs", "PostgreSQL", "Firebase", "Python"],
  },
  {
    category: "Tools & Workflow",
    items: ["Git & GitHub", "Docker", "CI/CD", "Vercel", "VS Code"],
  },
];

export const PROJECTS: Project[] = [
  {
    title: "ZEUS Portfolio",
    description:
      "A sleek, dark-themed personal portfolio built with Next.js, TypeScript, and Tailwind CSS to showcase work, skills, and career milestones.",
    tags: ["Next.js", "TypeScript", "Tailwind CSS"],
    githubUrl: "https://github.com/Shrenish/ZEUS-Portfolio",
  },
  {
    title: "TaskFlow Studio",
    description:
      "A keyboard-first project management workspace with real-time updates, sprint boards, and clean analytics for small engineering teams.",
    tags: ["React", "Node.js", "PostgreSQL"],
    githubUrl: "https://github.com/Shrenish",
  },
  {
    title: "Pulse API Monitor",
    description:
      "Lightweight uptime and latency monitoring dashboard with webhook alerts, response-time history, and incident summaries.",
    tags: ["TypeScript", "Express", "Docker"],
    githubUrl: "https://github.com/Shrenish",
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: "Full-Stack Developer",
    company: "Independent / Freelance",
    period: "2024 — Present",
    summary:
      "Designing and shipping end-to-end web applications for clients and personal open-source projects.",
    highlights: [
      "Built responsive Next.js frontends with strong performance and accessibility.",
      "Integrated authentication, databases, and automated deployment pipelines.",
    ],
  },
  {
    role: "Frontend Developer",
    company: "Software Engineering Projects",
    period: "2022 — 2024",
    summary:
      "Developed reusable UI component libraries and interactive dashboards using React and TypeScript.",
    highlights: [
      "Reduced UI regressions through strict TypeScript contracts and modular architecture.",
      "Collaborated on API design and state management patterns.",
    ],
  },
];
