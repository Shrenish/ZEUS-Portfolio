export type WorldAssetId =
  | "central"
  | "convox"
  | "aura"
  | "spamManager"
  | "calculator"
  | "workshop"
  | "careerAvenue"
  | "achievementHall"
  | "researchObservatory"
  | "contactPort"
  | "explorer";

export interface WorldAssetDefinition {
  src: string;
  scale: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
}

/**
 * Set to true only after the matching AI-generated GLB files have been
 * exported, optimized, and placed in public/models.
 *
 * Procedural scene geometry remains the default fallback.
 */
export const GENERATED_WORLD_ASSETS_ENABLED = false;

export const WORLD_ASSETS: Record<WorldAssetId, WorldAssetDefinition> = {
  central: { src: "/models/district-01-zeus-central.glb", scale: 1 },
  convox: { src: "/models/district-02-convox.glb", scale: 1 },
  aura: { src: "/models/district-02-aura.glb", scale: 1 },
  spamManager: { src: "/models/district-02-spam-manager.glb", scale: 1 },
  calculator: { src: "/models/district-02-scientific-calculator.glb", scale: 1 },
  workshop: { src: "/models/district-03-technology-workshop.glb", scale: 1 },
  careerAvenue: { src: "/models/district-04-career-avenue.glb", scale: 1 },
  achievementHall: { src: "/models/district-05-achievement-hall.glb", scale: 1 },
  researchObservatory: { src: "/models/district-06-research-observatory.glb", scale: 1 },
  contactPort: { src: "/models/district-07-contact-port.glb", scale: 1 },
  explorer: { src: "/models/zeus-explorer.glb", scale: 1.15 },
};
