# ZEUS — Interactive Miniature World Portfolio

A persistent, interactive 3D portfolio for Shrenish Saravanan.

ZEUS presents the portfolio as one connected architectural miniature island with seven districts. The world remains mounted while portfolio information opens in DOM drawers.

## Experience

- **Camera mode:** drag the 3D view to orbit, use the zoom controls, select district buildings, and reset the full-island overview.
- **Explorer mode:** optionally walk around the island using WASD or arrow keys, sprint with Shift, and press E near a district to interact. Mobile directional controls are provided.
- **Ambient sound:** click SOUND OFF to enable the generated ocean-and-wind soundscape. Audio is opt-in and does not start automatically.
- **District panels:** all professional content is rendered as accessible HTML outside the WebGL canvas.
- **GLB asset slots:** generated models can replace procedural buildings and the explorer without replacing the interaction system.

## Districts

1. ZEUS Central — About
2. Project District — CONVOX, AURA, Spam Manager, Scientific Calculator
3. Technology Workshop — Skills
4. Career Avenue — Experience and Education
5. Achievement Hall — Achievements and named certifications
6. Research Observatory — Publication
7. Contact Port — Contact links and message form

## Stack

- Next.js App Router
- React 19
- TypeScript
- Three.js
- React Three Fiber
- Drei
- Tailwind CSS
- Motion-ready DOM interface

## Run locally

Requirements: Node.js 22 or compatible current LTS and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Production check:

```bash
npx tsc --noEmit
npm run build
npm start
```

## Profile assets

Replace the About portrait placeholder by updating the file referenced by `profileImage` in `src/data/profile.ts`.

The resume action expects `public/resume.pdf`. Add the actual public PDF before treating the download link as ready.

## AI-generated 3D assets

The scene currently uses procedural Three.js architecture as a working fallback. The GLB model manifest is in `src/data/worldAssets.ts`.

Read [docs/AI_WORLD_ASSET_PIPELINE.md](docs/AI_WORLD_ASSET_PIPELINE.md) for:
- exact model filenames,
- visual-generation briefs,
- scale and export guidance,
- import and fallback behaviour.

Generated GLB files belong in `public/models/`. Keep `GENERATED_WORLD_ASSETS_ENABLED` false until the matching assets are present and inspected. AI-generated production models have not been bundled automatically.

## Controls

### Camera mode
- Drag: orbit the camera.
- Zoom buttons: move closer/farther.
- ORBIT: enable a gentle focus orbit when a district drawer is open.
- RESET VIEW: return to the full island.

### Explorer mode
- W / Up: move forward.
- S / Down: move backward.
- A / Left: turn left.
- D / Right: turn right.
- Shift: sprint.
- E: interact with a nearby district.
- Mobile: use the on-screen directional pad.

Click the 3D canvas to focus it before using keyboard movement.

## Content accuracy

Portfolio content is centralized in `src/data/`. Do not add invented project metrics, testimonials, certifications, deployments or research claims. Academic scores and a public phone number are intentionally excluded.

## Branch and review

The current interactive engine work is developed on `feat/immersive-world-engine`. Review the associated draft pull request before merging it into `main`.

## Validation

GitHub Actions runs dependency synchronization, TypeScript checking and a production build for the feature branch and pull requests to main.
