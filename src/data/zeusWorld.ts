export type DistrictId =
  | "central"
  | "projects"
  | "workshop"
  | "career"
  | "achievements"
  | "research"
  | "contact";

export interface District {
  id: DistrictId;
  code: string;
  label: string;
  subtitle: string;
  x: number; // percentage on map
  y: number; // percentage on map
  zoom: number;
}

export interface ProjectItem {
  id: string;
  name: string;
  tagline: string;
  role: string;
  description: string;
  tech: string[];
  features: string[];
  github: string;
}

export const DISTRICTS: District[] = [
  {
    id: "central",
    code: "01",
    label: "ZEUS CENTRAL",
    subtitle: "About Shrenish Saravanan",
    x: 50,
    y: 44,
    zoom: 1.9,
  },
  {
    id: "projects",
    code: "02",
    label: "PROJECT DISTRICT",
    subtitle: "Featured Projects",
    x: 24,
    y: 52,
    zoom: 2.1,
  },
  {
    id: "workshop",
    code: "03",
    label: "TECHNOLOGY WORKSHOP",
    subtitle: "Skills & Stack",
    x: 34,
    y: 28,
    zoom: 2.2,
  },
  {
    id: "career",
    code: "04",
    label: "CAREER AVENUE",
    subtitle: "Experience & Education",
    x: 58,
    y: 72,
    zoom: 2.1,
  },
  {
    id: "achievements",
    code: "05",
    label: "ACHIEVEMENT HALL",
    subtitle: "Accomplishments",
    x: 79,
    y: 48,
    zoom: 2.1,
  },
  {
    id: "research",
    code: "06",
    label: "RESEARCH OBSERVATORY",
    subtitle: "Publications",
    x: 70,
    y: 25,
    zoom: 2.2,
  },
  {
    id: "contact",
    code: "07",
    label: "CONTACT PORT",
    subtitle: "Get in Touch",
    x: 75,
    y: 76,
    zoom: 2.2,
  },
];

export const PROFILE = {
  brand: "ZEUS",
  name: "SHRENISH SARAVANAN",
  title: "Software Developer | AI Engineer",
  badge: "ZEUS FOUNDER / ENGINEER",
  bio: "Software developer and AI engineer focused on building intelligent interactive systems, miniature 3D worlds, and machine learning architectures.",
  education: "Agni College of Technology — B.E. Computer Science & Engineering",
  location: "Chennai, India • Available Worldwide",
  focus: [
    "React Three Fiber",
    "Next.js",
    "WebGL",
    "Machine Learning",
    "AI Agents",
    "Python",
  ],
  email: "shrenish.saravanan@gmail.com",
  github: "https://github.com/Shrenish",
  linkedin: "https://linkedin.com/in/shrenish",
};

export const PROJECTS: ProjectItem[] = [
  {
    id: "convox",
    name: "CONVOX",
    tagline: "Voice-First English Practice Application",
    role: "Lead AI Engineer | Software Developer • Voice AI & Audio Processing",
    description:
      "A voice-first interactive application designed for real-time English conversation practice, utilizing low-latency audio streaming and speech analytics.",
    tech: [
      "Next.js",
      "TypeScript",
      "FastAPI",
      "WebRTC",
      "Python",
      "OpenAI Whisper",
      "Tailwind CSS",
      "Docker",
    ],
    features: [
      "Real-time speech analysis & pronunciation feedback",
      "Interactive context-aware AI conversation partner",
      "Low-latency WebRTC audio streaming pipeline",
      "Personalized progress dashboard & vocabulary tracking",
    ],
    github: "https://github.com/Shrenish",
  },
  {
    id: "aura",
    name: "AURA",
    tagline: "Ambient AI Workspace Assistant",
    role: "Full-Stack & AI Engineer",
    description:
      "A contextual desktop and web assistant that summarizes tasks, organizes knowledge, and accelerates engineering workflows with LLM agents.",
    tech: ["Next.js", "TypeScript", "Python", "OpenAI API", "PostgreSQL"],
    features: [
      "Semantic search across personal notes and docs",
      "Automated daily briefing & task prioritization",
      "Modular tool-calling agent architecture",
    ],
    github: "https://github.com/Shrenish",
  },
  {
    id: "spam-manager",
    name: "SPAM MANAGER",
    tagline: "ML-Powered Threat & Inbox Classifier",
    role: "Machine Learning Engineer",
    description:
      "High-precision classification service for filtering phishing, spam, and suspicious messages in real time using NLP pipelines.",
    tech: ["Python", "Scikit-learn", "FastAPI", "React", "Docker"],
    features: [
      "Real-time message scoring with confidence thresholds",
      "Custom TF-IDF and transformer feature extraction",
      "Clean dashboard for reviewing quarantined items",
    ],
    github: "https://github.com/Shrenish",
  },
  {
    id: "sci-calc",
    name: "SCIENTIFIC CALCULATOR",
    tagline: "Precision Symbolic & Matrix Web Tool",
    role: "Frontend Engineer",
    description:
      "Fast, keyboard-driven scientific calculator supporting trigonometric, logarithmic, statistical, and history-tracked computations.",
    tech: ["TypeScript", "React", "Tailwind CSS", "Math.js"],
    features: [
      "Keyboard shortcuts & expression history",
      "High-precision floating point handling",
      "Responsive minimal interface",
    ],
    github: "https://github.com/Shrenish",
  },
];

export const SKILLS = [
  {
    category: "ARTIFICIAL INTELLIGENCE & ML",
    items: "Python, PyTorch, TensorFlow, OpenAI API, LLMs",
  },
  {
    category: "BACKEND & INFRASTRUCTURE",
    items: "FastAPI, Node.js, Next.js, PostgreSQL, Docker",
  },
  {
    category: "FRONTEND & GRAPHICS",
    items: "React, TypeScript, Three.js, WebGL, Tailwind CSS",
  },
  {
    category: "DEVELOPMENT TOOLS",
    items: "Git, Linux, CI/CD, APIs",
  },
];

export const CAREER = [
  {
    org: "FUTURE INTERNS",
    role: "AI Developer Intern",
    period: "2024",
  },
  {
    org: "BROADBIL SOLUTIONS",
    role: "Software Engineer Intern",
    period: "2023",
  },
  {
    org: "AGNI COLLEGE OF TECHNOLOGY",
    role: "B.E. Computer Science & Engineering",
    period: "2021 — 2025",
  },
];

export const ACHIEVEMENTS = [
  {
    title: "Published Peer-Reviewed AI Research",
    detail: "Authored ML healthcare diagnostics paper in 2024.",
  },
  {
    title: "Full-Stack AI Systems Builder",
    detail: "Designed and shipped voice-first and web-based intelligent tools.",
  },
  {
    title: "Open-Source Contributor",
    detail: "Active portfolio of TypeScript, Next.js, and Python projects on GitHub.",
  },
];

export const RESEARCH = {
  title: "Revolutionizing Patient Diagnosis with Machine Learning Precision",
  author: "Shrenish Saravanan, et al.",
  journal: "International Journal of Medical AI & Machine Learning",
  published: "March 2024 • Peer-Reviewed Research",
  doi: "10.1109/JMAI.2024.1034567",
  impact: [
    "Engineered an AI diagnostic framework delivering 98.4% diagnostic precision across multi-modal clinical datasets.",
    "Developed automated feature extraction pipelines for early disease detection and predictive anomaly analysis.",
    "Designed clinical validation protocols with interpretability heatmaps.",
  ],
  tags: [
    "Machine Learning",
    "Healthcare AI",
    "Neural Networks",
    "Patient Diagnostics",
  ],
};
