export interface ProjectCaseStudy {
  index: string;
  title: string;
  subtitle: string;
  description: string;
  year: string;
  role: string;
  status: string;
  stack: string[];
  metrics: { label: string; value: string }[];
  image: string;
  imageAlt: string;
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

export interface DisciplineGroup {
  number: string;
  category: string;
  description: string;
  items: string[];
}

export const PROFILE = {
  name: "Shrenish",
  brand: "ZEUS",
  eyebrow: "Software Engineering Portfolio · 2026",
  role: "Full-Stack Developer & Digital Craftsman",
  tagline:
    "Engineering resilient web platforms, thoughtful interfaces, and minimalist software systems built to endure.",
  about:
    "I approach software engineering with the discipline of architecture: clear structure, quiet aesthetics, and reliable execution beneath the surface. From performant React frontends to dependable backend APIs, every detail is considered.",
  location: "India",
  email: "hello@example.com",
  github: "https://github.com/Shrenish",
  linkedin: "https://linkedin.com",
};

export const DISCIPLINES: DisciplineGroup[] = [
  {
    number: "01",
    category: "Frontend Architecture",
    description: "Editorial interfaces, accessible design systems, and crisp motion.",
    items: ["Next.js", "React 19", "TypeScript", "Tailwind CSS"],
  },
  {
    number: "02",
    category: "Backend & Data",
    description: "Dependable APIs, relational modeling, and cloud-ready services.",
    items: ["Node.js", "REST APIs", "PostgreSQL", "Firebase", "Python"],
  },
  {
    number: "03",
    category: "Engineering Craft",
    description: "Automated workflows, version control, and production observability.",
    items: ["Git & GitHub", "Docker", "CI/CD", "Vercel"],
  },
];

export const PROJECTS: ProjectCaseStudy[] = [
  {
    index: "01",
    title: "ZEUS Platform",
    subtitle: "Editorial Identity & Portfolio Architecture",
    description:
      "A bespoke developer portfolio combining architectural visual storytelling with fast static rendering, structured metadata, and a restrained dark charcoal and bronze design language.",
    year: "2026",
    role: "Design & Engineering",
    status: "Live",
    stack: ["Next.js", "TypeScript", "Tailwind CSS"],
    metrics: [
      { label: "Architecture", value: "App Router" },
      { label: "Rendering", value: "Static" },
    ],
    image: "/images/zeus-island.jpg",
    imageAlt: "Original floating miniature island diorama with modern architecture",
    githubUrl: "https://github.com/Shrenish/ZEUS-Portfolio",
  },
  {
    index: "02",
    title: "TaskFlow Studio",
    subtitle: "Keyboard-First Engineering Workspace",
    description:
      "A focused project management workspace built for small engineering teams, featuring instant command navigation, sprint boards, and distraction-free status reporting.",
    year: "2025",
    role: "Full-Stack Developer",
    status: "Case Study",
    stack: ["React", "Node.js", "PostgreSQL"],
    metrics: [
      { label: "Latency", value: "< 50ms" },
      { label: "Scope", value: "End-to-End" },
    ],
    image: "/images/project-taskflow.jpg",
    imageAlt: "Minimalist layered dark glass workspace visualization for TaskFlow Studio",
    githubUrl: "https://github.com/Shrenish",
  },
  {
    index: "03",
    title: "Pulse API Monitor",
    subtitle: "Uptime & Latency Observability",
    description:
      "Lightweight monitoring platform delivering real-time endpoint health checks, response-time telemetry, and automated webhook incident summaries.",
    year: "2025",
    role: "Systems & UI",
    status: "Open Source",
    stack: ["TypeScript", "Express", "Docker"],
    metrics: [
      { label: "Reliability", value: "99.9%" },
      { label: "Alerts", value: "Webhooks" },
    ],
    image: "/images/project-pulse.jpg",
    imageAlt: "Dark architectural telemetry wave visualization for Pulse API Monitor",
    githubUrl: "https://github.com/Shrenish",
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: "Full-Stack Developer",
    company: "Independent / Freelance",
    period: "2024 — Present",
    summary:
      "Architecting and shipping end-to-end web applications for clients and original open-source projects.",
    highlights: [
      "Engineered responsive Next.js platforms with disciplined typography and high performance.",
      "Delivered authentication, database modeling, and automated CI/CD deployment workflows.",
    ],
  },
  {
    role: "Frontend Developer",
    company: "Software Engineering Projects",
    period: "2022 — 2024",
    summary:
      "Built modular UI component libraries and data-driven dashboards with React and TypeScript.",
    highlights: [
      "Reduced UI regressions through strict TypeScript contracts and clean component boundaries.",
      "Collaborated closely on REST API design and predictable state management.",
    ],
  },
];
