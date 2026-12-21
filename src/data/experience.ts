export interface ExperienceItem {
  id: string;
  buildingName: string;
  organization: string;
  position: string;
  period: string;
  arrangement: string;
  contributions: string[];
}

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: "future-interns",
    buildingName: "career-future-interns",
    organization: "FUTURE INTERNS",
    position: "Prompt Engineering / AI & Content Intern",
    period: "June 2025 – September 2025",
    arrangement: "Remote",
    contributions: [
      "Delivered three AI-powered web applications using Lovable AI, Webflow AI and WordPress AI.",
      "Designed Figma prototypes.",
      "Supported live deployment.",
      "Built Zapier automations for content delivery and forms.",
      "Received a Letter of Recommendation for delivery quality and prompt-engineering methodology.",
    ],
  },
  {
    id: "broadbil-solutions",
    buildingName: "career-broadbil",
    organization: "BROADBIL SOLUTIONS",
    position: "Software Testing Intern",
    period: "June 2026",
    arrangement: "Remote",
    contributions: [
      "Manual and exploratory testing.",
      "Documented high-priority defect chains.",
      "Functional testing.",
      "Edge-case testing.",
      "Regression test suites.",
    ],
  },
];
