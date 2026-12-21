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
  navKey: string;
  x: number;
  y: number;
  drawerSide: "left" | "right";
}

export const DISTRICTS: District[] = [
  {
    id: "central",
    code: "01",
    label: "ZEUS CENTRAL",
    subtitle: "About the Developer",
    navKey: "ABOUT",
    x: 50,
    y: 44,
    drawerSide: "right",
  },
  {
    id: "projects",
    code: "02",
    label: "PROJECT DISTRICT",
    subtitle: "Featured Projects",
    navKey: "WORK",
    x: 24,
    y: 52,
    drawerSide: "left",
  },
  {
    id: "workshop",
    code: "03",
    label: "TECHNOLOGY WORKSHOP",
    subtitle: "Skills & Stack",
    navKey: "STACK",
    x: 34,
    y: 28,
    drawerSide: "left",
  },
  {
    id: "career",
    code: "04",
    label: "CAREER AVENUE",
    subtitle: "Experience & Education",
    navKey: "JOURNEY",
    x: 58,
    y: 72,
    drawerSide: "left",
  },
  {
    id: "achievements",
    code: "05",
    label: "ACHIEVEMENT HALL",
    subtitle: "Achievements & Certifications",
    navKey: "JOURNEY",
    x: 79,
    y: 48,
    drawerSide: "left",
  },
  {
    id: "research",
    code: "06",
    label: "RESEARCH OBSERVATORY",
    subtitle: "Publication",
    navKey: "PUBLICATION",
    x: 70,
    y: 25,
    drawerSide: "left",
  },
  {
    id: "contact",
    code: "07",
    label: "CONTACT PORT",
    subtitle: "Contact & Socials",
    navKey: "CONTACT",
    x: 75,
    y: 76,
    drawerSide: "left",
  },
];
