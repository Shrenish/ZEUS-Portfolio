export type DistrictId =
  | "district-01"
  | "district-02"
  | "district-03"
  | "district-04"
  | "district-05"
  | "district-06"
  | "district-07";

export type NavRoute =
  | "HOME"
  | "ABOUT"
  | "PROJECTS"
  | "STACK"
  | "EXPERIENCE"
  | "ACHIEVEMENTS"
  | "RESEARCH"
  | "CONTACT";

export interface GlbAssetSpec {
  id: string;
  label: string;
  path: string;
  priority: "critical" | "district" | "amenities";
}

export interface HotspotSpec {
  id: string;
  meshName: string;
  title: string;
  subtitle: string;
  targetPosition: [number, number, number];
}

export interface DistrictSpec {
  id: DistrictId;
  code: string;
  name: string;
  shortLabel: string;
  summary: string;
  glbPath: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  hotspotPosition: [number, number, number];
  hotspots?: HotspotSpec[];
}

export interface ProjectItem {
  id: "convox" | "aura" | "spam-manager" | "scientific-calculator";
  name: string;
  role: string;
  summary: string;
  technologies: string[];
  features: string[];
  githubUrl?: string;
  caseStudySlug?: string;
  note?: string;
}

export interface CareerEntry {
  organization: string;
  role: string;
  period: string;
  highlights: string[];
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface PublicationInfo {
  title: string;
  authors: string;
  venue: string;
  year: string;
  doi: string;
  url?: string;
  abstractSummary: string;
}
