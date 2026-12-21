export interface SkillGroup {
  category: string;
  items: string[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: "ARTIFICIAL INTELLIGENCE & ML",
    items: [
      "Scikit-learn",
      "Pandas",
      "NumPy",
      "Multinomial Naive Bayes",
      "LLM Integration",
      "Prompt Engineering",
    ],
  },
  {
    category: "BACKEND & INFRASTRUCTURE",
    items: [
      "Python",
      "FastAPI",
      "REST APIs",
      "SQL",
      "PostgreSQL (Basic)",
      "Docker",
      "Linux",
    ],
  },
  {
    category: "FRONTEND & GRAPHICS",
    items: [
      "React",
      "Next.js",
      "TypeScript",
      "JavaScript",
      "HTML5",
      "Tailwind CSS",
      "Figma",
    ],
  },
  {
    category: "DEVELOPMENT TOOLS & AI APIS",
    items: [
      "Git",
      "GitHub",
      "Anthropic",
      "OpenAI",
      "Groq",
      "Google Gemini",
      "OpenRouter",
    ],
  },
];
