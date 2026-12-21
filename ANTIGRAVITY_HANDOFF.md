# ZEUS — AntiGravity Handoff & Implementation Guide

Owner: **Shrenish Saravanan** (Software Developer | AI Engineer, Chennai, India)  
Target Stack: **Next.js (App Router), TypeScript, React Three Fiber, Three.js, Drei, Tailwind CSS, Motion**

## How to Use This Zip in AntiGravity
1. Extract `zeus-portfolio-kit.zip` into your repository root (or open it as a workspace in AntiGravity).
2. Read `docs/SPECIFICATION.md`, `src/types/zeus.ts`, and `src/data/zeus-world.ts` first as your single source of truth.
3. Wire the modular components in `src/components/`:
   - `world/WorldScene.tsx`, `WorldCamera.tsx`, `IslandTerrain.tsx`, `WorldDistricts.tsx`, `DistrictBuilding.tsx`, `WorldHotspots.tsx`, `StaticWorldFallback.tsx`
   - `panels/ContentPanel.tsx`, `ProjectPanel.tsx`, `CareerPanel.tsx`, `SkillsPanel.tsx`, `ContactPanel.tsx`
   - `navigation/WorldNavigation.tsx`
4. Place your 9 exported GLB files into `public/models/zeus/` matching the filenames in `src/data/zeus-world.ts`.
5. Run the Blender/GLB export checklist in `docs/GLB_PIPELINE.md` and `scripts/blender/export_zeus_glb_checklist.py`.

## Critical Guardrails
- **Never** leave a silent fallback that keeps an old scene mounted when a GLB fails; surface dev/debug load status and support `StaticWorldFallback` explicitly.
- **Keep all readable text in DOM panels** (never rely on WebGL `<Html>` for essential portfolio info).
- **No invented skill percentages** and **no phone number** on District 07 Contact Port.
- **Verify all external URLs, DOIs, emails, and handles** before production deployment.
