import {
  CareerEntry,
  DistrictSpec,
  GlbAssetSpec,
  NavRoute,
  ProjectItem,
  PublicationInfo,
  SkillGroup,
} from "@/types/zeus";

export const NAV_ROUTES: NavRoute[] = [
  "HOME",
  "ABOUT",
  "PROJECTS",
  "STACK",
  "EXPERIENCE",
  "ACHIEVEMENTS",
  "RESEARCH",
  "CONTACT",
];

export const OWNER_PROFILE = {
  brand: "ZEUS",
  name: "Shrenish Saravanan",
  role: "Software Developer | AI Engineer",
  location: "Chennai, Tamil Nadu, India",
  profileImage: "/images/profile.jpg",
  resumePdfPath: "/resume.pdf",
  biography:
    "Computer Science undergraduate building AI-enabled applications, backend systems and ML prototypes. Experienced in prompt engineering, software testing, UI/UX prototyping and workflow automation. Published co-author in healthcare machine learning.",
  coreFocus: [
    "Generative AI",
    "Full-Stack Development",
    "Backend Systems",
    "Machine Learning",
    "UI/UX",
    "Open Source",
  ],
  languages: ["Tamil", "English", "Hindi", "Malayalam"],
} as const;

export const WORLD_GLB_ASSETS: GlbAssetSpec[] = [
  { id: "island-base", label: "Island Terrain & Roads", path: "/models/zeus/island-base.glb", priority: "critical" },
  { id: "district-01", label: "ZEUS Central", path: "/models/zeus/district-01-central.glb", priority: "district" },
  { id: "district-02", label: "Project District", path: "/models/zeus/district-02-projects.glb", priority: "district" },
  { id: "district-03", label: "Technology Workshop", path: "/models/zeus/district-03-workshop.glb", priority: "district" },
  { id: "district-04", label: "Career Avenue", path: "/models/zeus/district-04-career.glb", priority: "district" },
  { id: "district-05", label: "Achievement Hall", path: "/models/zeus/district-05-achievements.glb", priority: "district" },
  { id: "district-06", label: "Research Observatory", path: "/models/zeus/district-06-observatory.glb", priority: "district" },
  { id: "district-07", label: "Contact Port", path: "/models/zeus/district-07-contact.glb", priority: "district" },
  { id: "props-amenities", label: "Amenities & Props", path: "/models/zeus/props-amenities.glb", priority: "amenities" },
];

export const DISTRICTS: DistrictSpec[] = [
  {
    id: "district-01",
    code: "01",
    name: "ZEUS CENTRAL",
    shortLabel: "About & Identity",
    summary: "Shrenish Saravanan — Software Developer | AI Engineer · Chennai, India.",
    glbPath: "/models/zeus/district-01-central.glb",
    cameraPosition: [0, 12, 18],
    cameraTarget: [0, 2.5, 0],
    hotspotPosition: [0, 7.0, 0],
  },
  {
    id: "district-02",
    code: "02",
    name: "PROJECT DISTRICT",
    shortLabel: "Projects",
    summary: "Four distinct structures: CONVOX, AURA, SPAM MANAGER, and SCIENTIFIC CALCULATOR.",
    glbPath: "/models/zeus/district-02-projects.glb",
    cameraPosition: [-22, 11, 14],
    cameraTarget: [-12.0, 1.5, 4.05],
    hotspotPosition: [-12.0, 4.2, 4.05],
    hotspots: [
      { id: "convox", meshName: "hotspot_convox", title: "CONVOX", subtitle: "Voice-first English practice", targetPosition: [-13.72, 3.0, 2.28] },
      { id: "aura", meshName: "hotspot_aura", title: "AURA", subtitle: "Wearable sensor research lab", targetPosition: [-10.2, 3.0, 2.35] },
      { id: "spam-manager", meshName: "hotspot_spam_manager", title: "SPAM MANAGER", subtitle: "Message classification centre", targetPosition: [-13.72, 3.8, 5.8] },
      { id: "scientific-calculator", meshName: "hotspot_scientific_calculator", title: "SCIENTIFIC CALCULATOR", subtitle: "Computation laboratory", targetPosition: [-10.2, 3.0, 5.82] },
    ],
  },
  {
    id: "district-03",
    code: "03",
    name: "TECHNOLOGY WORKSHOP",
    shortLabel: "Skills & Stack",
    summary: "Categorized engineering stack across AI/ML, backend, frontend, APIs, databases, and tools.",
    glbPath: "/models/zeus/district-03-workshop.glb",
    cameraPosition: [-24, 15, 22],
    cameraTarget: [-10.5, 1.5, -10.5],
    hotspotPosition: [-10.5, 4.2, -10.5],
  },
  {
    id: "district-04",
    code: "04",
    name: "CAREER AVENUE",
    shortLabel: "Experience & Education",
    summary: "Future Interns, Broadbil Solutions, and Agni College of Technology.",
    glbPath: "/models/zeus/district-04-career.glb",
    cameraPosition: [2, 10, 24],
    cameraTarget: [1.5, 1.5, 13.5],
    hotspotPosition: [1.5, 4.3, 13.5],
  },
  {
    id: "district-05",
    code: "05",
    name: "ACHIEVEMENT HALL",
    shortLabel: "Achievements & Certifications",
    summary: "Verified hackathons, finalist placements, prizes, and certifications.",
    glbPath: "/models/zeus/district-05-achievements.glb",
    cameraPosition: [23, 11, 10],
    cameraTarget: [13.0, 1.8, 2.35],
    hotspotPosition: [13.0, 4.4, 2.35],
  },
  {
    id: "district-06",
    code: "06",
    name: "RESEARCH OBSERVATORY",
    shortLabel: "Publication",
    summary: "Revolutionizing Patient Diagnosis with Machine Learning Precision.",
    glbPath: "/models/zeus/district-06-observatory.glb",
    cameraPosition: [20, 14, -20],
    cameraTarget: [10.0, 3.2, -11.0],
    hotspotPosition: [10.0, 6.45, -11.0],
  },
  {
    id: "district-07",
    code: "07",
    name: "CONTACT PORT",
    shortLabel: "Contact",
    summary: "Email, GitHub, and LinkedIn access (no phone number displayed).",
    glbPath: "/models/zeus/district-07-contact.glb",
    cameraPosition: [18, 11, 23],
    cameraTarget: [9.15, 2.0, 13.05],
    hotspotPosition: [9.15, 6.46, 13.05],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "convox",
    name: "CONVOX",
    role: "Creator / AI & Systems Developer",
    summary: "A turn-based voice simulator developed for Indian college students to practise realistic conversations.",
    technologies: ["Next.js", "React", "TypeScript", "Python", "FastAPI", "SQLite", "Anthropic API", "Groq Whisper", "OpenAI TTS"],
    features: [
      "Two-channel architecture separating live conversation and background evaluation",
      "14-dimension evaluation framework & evidence-linked feedback",
      "Adaptive learner modelling & eight-stage learning journey",
    ],
    githubUrl: "https://github.com/Shrenish/Convox--Spoken_English_tool",
  },
  {
    id: "aura",
    name: "AURA",
    role: "Systems & ML Developer",
    summary: "A team prototype combining physiological and environmental signals to explore ML-based risk estimation and trend prediction using synthetic scenario data.",
    technologies: ["ESP32-S3", "MAX30102", "TMP117", "BLE", "Python", "FastAPI", "Scikit-learn"],
    features: [
      "Physiological and environmental sensor integration",
      "Bluetooth Low Energy (BLE) telemetry pipeline",
      "ML-based risk estimation on synthetic scenario data",
    ],
    note: "Capgemini T4PF Youth Voices 2026 Chennai Grand Finale.",
  },
  {
    id: "spam-manager",
    name: "SPAM MANAGER",
    role: "Software Developer",
    summary: "A hybrid spam detection engine combining deterministic signature matching with probabilistic machine learning classification.",
    technologies: ["Python", "Scikit-learn", "Count Vectorizer", "Multinomial Naive Bayes", "SQLite", "SHA-1"],
    features: [
      "Signature-based message matching & probability-based classification",
      "Auto-learning from high-confidence detections",
      "CLI reporting and whitelisting",
    ],
    githubUrl: "https://github.com/Shrenish/Spam-Manager-Project",
  },
  {
    id: "scientific-calculator",
    name: "SCIENTIFIC CALCULATOR",
    role: "Software Developer",
    summary: "A modular desktop mathematical application with graphing, offline solving, optional cloud AI assistance, and automated unit tests.",
    technologies: ["Python", "Tkinter", "AST", "Threading", "Cloud AI APIs"],
    features: [
      "Modular desktop application with graphing",
      "Offline math solver & optional cloud AI",
      "23 unit tests",
    ],
    githubUrl: "https://github.com/Shrenish/Modern-Scientific-Calculator-",
  },
];

export const CAREER_ENTRIES: CareerEntry[] = [
  {
    organization: "Future Interns",
    role: "Prompt Engineering / AI & Content Intern",
    period: "June 2025 – September 2025 · Remote",
    highlights: [
      "Delivered three AI-powered web applications using Lovable AI, Webflow AI and WordPress AI.",
      "Designed Figma prototypes, supported live deployment, and built Zapier automations.",
      "Received a Letter of Recommendation for delivery quality and prompt-engineering methodology.",
    ],
  },
  {
    organization: "Broadbil Solutions",
    role: "Software Testing Intern",
    period: "June 2026 · Remote",
    highlights: [
      "Manual, exploratory, functional, and edge-case testing on live web applications.",
      "Documented high-priority defect chains and regression test suites.",
    ],
  },
  {
    organization: "Agni College of Technology",
    role: "B.E. – Computer Science & Engineering",
    period: "2023–2027 · Chennai, India",
    highlights: ["Undergraduate Computer Science & Engineering program"],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  { category: "Artificial Intelligence & ML", items: ["Scikit-learn", "Pandas", "NumPy", "Multinomial Naive Bayes", "LLM Integration", "Prompt Engineering"] },
  { category: "Backend & Infrastructure", items: ["Python", "FastAPI", "REST APIs", "SQL", "PostgreSQL (Basic)", "Docker", "Linux"] },
  { category: "Frontend & Graphics", items: ["React", "Next.js", "TypeScript", "JavaScript", "HTML5", "Tailwind CSS", "Figma"] },
  { category: "Development Tools & AI APIs", items: ["Git", "GitHub", "Anthropic", "OpenAI", "Groq", "Google Gemini", "OpenRouter"] },
];

export const ACHIEVEMENTS = {
  stats: [
    { value: "15+", label: "Hackathons" },
    { value: "8", label: "Finalist Placements" },
    { value: "2", label: "Prizes" },
    { value: "13+", label: "Certifications" },
  ],
  certifications: [
    { title: "Cybersecurity", issuer: "Tech Mahindra / Skill India", year: "2025" },
    { title: "Generative AI for Executives", issuer: "AWS", year: "2024" },
    { title: "Google Cloud: Digital Transformation", issuer: "Google Cloud", year: "2024" },
    { title: "Introduction to Generative AI Studio", issuer: "Google Cloud", year: "2024" },
    { title: "AWS Solutions Architecture", issuer: "Forage", year: "2024" },
    { title: "Data Visualization with Python", issuer: "Great Learning", year: "2023" },
  ],
} as const;

export const PUBLICATION: PublicationInfo = {
  title: "Revolutionizing Patient Diagnosis with Machine Learning Precision",
  authors: "Shrenish Saravanan (Published co-author)",
  venue: "IRJAEM · Vol 03, Issue 03 · Pages 610–612",
  year: "March 2025",
  doi: "10.47392/IRJAEM.2025.0099",
  url: "https://doi.org/10.47392/IRJAEM.2025.0099",
  abstractSummary: "Artificial intelligence is reforming healthcare systems by enabling faster and more accurate diagnoses. However, its true potential remains largely untapped due to challenges in data integration, supervision, and interpretability.",
};

export const CONTACT_INFO = {
  email: "shrenishfuture@gmail.com",
  github: "https://github.com/Shrenish",
  linkedin: "https://linkedin.com/in/shrenish-saravanan",
} as const;
