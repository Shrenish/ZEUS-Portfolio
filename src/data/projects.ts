export interface ProjectItem {
  id: string;
  buildingName: string;
  name: string;
  subtitle: string;
  description: string;
  technologies: string[];
  features: string[];
  githubUrl?: string;
  note?: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: "convox",
    buildingName: "convox-building",
    name: "CONVOX",
    subtitle: "Voice-First Spoken-English Practice Platform",
    description:
      "A turn-based voice simulator developed for Indian college students to practise realistic conversations.",
    technologies: [
      "Next.js",
      "React",
      "TypeScript",
      "Python",
      "FastAPI",
      "SQLite",
      "Anthropic API",
      "Groq Whisper",
      "OpenAI TTS",
    ],
    features: [
      "Two-channel architecture separating live conversation and background evaluation",
      "14-dimension evaluation framework",
      "Evidence-linked feedback",
      "Adaptive learner modelling",
      "Progress tracking",
      "Eight-stage learning journey",
    ],
    githubUrl: "https://github.com/Shrenish/Convox--Spoken_English_tool",
  },
  {
    id: "aura",
    buildingName: "aura-building",
    name: "AURA",
    subtitle: "Wearable IoT Prototype for Sensory-Overload Support",
    description:
      "A team prototype combining physiological and environmental signals to explore ML-based risk estimation and trend prediction using synthetic scenario data.",
    note: "Team project · Capgemini T4PF Youth Voices 2026 Chennai Grand Finale. Exploratory prototype only — does not claim diagnosis or clinical effectiveness.",
    technologies: [
      "ESP32-S3",
      "MAX30102",
      "TMP117",
      "BLE",
      "Python",
      "FastAPI",
      "Scikit-learn",
    ],
    features: [
      "Physiological and environmental sensor integration",
      "Bluetooth Low Energy (BLE) telemetry pipeline",
      "ML-based risk estimation on synthetic scenario data",
      "Trend prediction API built with FastAPI",
    ],
  },
  {
    id: "spam-manager",
    buildingName: "spam-manager-building",
    name: "SPAM MANAGER",
    subtitle: "Hybrid Spam Detection System",
    description:
      "A hybrid spam detection engine combining deterministic signature matching with probabilistic machine learning classification.",
    technologies: [
      "Python",
      "Scikit-learn",
      "Count Vectorizer",
      "Multinomial Naive Bayes",
      "SQLite",
      "SHA-1",
    ],
    features: [
      "Signature-based message matching",
      "Probability-based classification",
      "Auto-learning from high-confidence detections",
      "CLI reporting",
      "Whitelisting",
    ],
    githubUrl: "https://github.com/Shrenish/Spam-Manager-Project",
  },
  {
    id: "calculator",
    buildingName: "calculator-building",
    name: "SCIENTIFIC CALCULATOR",
    subtitle: "Scientific Calculator & Math Assistant",
    description:
      "A modular desktop mathematical application with graphing, offline solving, optional cloud AI assistance, and automated unit tests.",
    technologies: ["Python", "Tkinter", "AST", "Threading", "Cloud AI APIs"],
    features: [
      "Modular desktop application",
      "Graphing",
      "Offline math solver",
      "Optional cloud AI",
      "23 unit tests",
    ],
    githubUrl: "https://github.com/Shrenish/Modern-Scientific-Calculator-",
  },
];
