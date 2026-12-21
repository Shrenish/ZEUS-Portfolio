# ZEUS AI 3D Asset Pipeline

This document defines the replaceable GLB assets used by the interactive world.

## Current state

The scene currently uses procedural Three.js geometry as its working fallback. The GLB asset manifest is in `src/data/worldAssets.ts`.

Generated models are disabled by default:

```ts
export const GENERATED_WORLD_ASSETS_ENABLED = false;
```

Only enable this flag after the corresponding files have been generated, exported, inspected and added to `public/models/`.

The website must remain functional if a model is missing or fails to load.

## Model delivery requirements

- Export as GLB (glTF binary).
- Use real-world relative scale and a clean origin at ground level.
- Face the model's main entrance toward local +Z.
- Apply transforms before export.
- Use PBR materials.
- Keep separate named meshes for interactive doors, windows or other relevant parts.
- Avoid baked text, labels, logos and UI inside the model.
- Use 1K textures for secondary assets and up to 2K for hero structures when needed.
- Prefer mesh/texture compression.
- Remove hidden geometry and unused materials.
- Keep each district building model lightweight.
- Provide a preview render and note its intended scale.

Recommended targets are model-specific; do not reduce architectural quality solely to hit an arbitrary polygon count.

## Shared visual direction

All models belong to the same ZEUS world:

A premium architectural miniature island surrounded by a midnight-blue ocean. Use sophisticated contemporary architecture, natural stone, architectural glass, brushed metal, carefully controlled vegetation, warm amber interior windows and subtle cyan accents. The models must feel like a coherent architectural visualization set.

Do not create low-poly cartoon buildings, neon cyberpunk objects, fantasy castles, Greek mythology ornaments or random decorative geometry.

Do not bake district labels or portfolio text into the models. District labels and interaction targets are rendered by the website.

## Asset manifest

Place files in `public/models/` using these exact names:

| Asset | File | World role |
|---|---|---|
| ZEUS Central | `district-01-zeus-central.glb` | Multi-tier glass-and-stone headquarters |
| CONVOX | `district-02-convox.glb` | Voice and communication studio |
| AURA | `district-02-aura.glb` | Curved wearable technology laboratory |
| Spam Manager | `district-02-spam-manager.glb` | Security and message-classification building |
| Scientific Calculator | `district-02-scientific-calculator.glb` | Mathematics and scientific computing laboratory |
| Technology Workshop | `district-03-technology-workshop.glb` | Solar-panelled glass pavilion |
| Career Avenue | `district-04-career-avenue.glb` | Three coordinated low-rise institutional buildings |
| Achievement Hall | `district-05-achievement-hall.glb` | Classical-modern colonnade museum |
| Research Observatory | `district-06-research-observatory.glb` | Cliffside glass-and-stone observatory dome |
| Contact Port | `district-07-contact-port.glb` | Striped lighthouse, piers and harbour structures |
| Explorer | `zeus-explorer.glb` | Original stylized-realistic third-person explorer |

## Generation briefs

### 01 — ZEUS Central

Create a premium miniature architectural headquarters, multi-tiered glass-and-stone building, asymmetrical but balanced facade, rooftop greenery, terraces, central entry plaza, small fountain, brushed metal mullions, warm amber interior lighting, subtle cyan architectural accents. Architectural visualization, realistic stylized materials, clean topology, isolated model, transparent or neutral studio background, no text, no people, no watermark.

### 02A — CONVOX

Create a distinct contemporary communication and audio studio for a voice-first software product. Curved acoustic-inspired architecture, refined glass facade, small satellite/audio dish details, sound-studio proportions, subtle waveform-inspired facade grooves, warm interior lighting, cyan accent strips. Premium architectural miniature, no text or logos.

### 02B — AURA

Create a curved wearable-technology and sensor research laboratory. Organic roofline, glass and brushed aluminium, understated sensor-inspired roof details, small observation terrace, cyan highlights, warm internal lights. Premium contemporary architecture, no medical symbols, no text or logos.

### 02C — Spam Manager

Create a compact cybersecurity and message-classification technology centre. Confident angular massing, dark metallic facade, vertical fins, layered security-inspired entrance, controlled cyan edge lighting, warm interior lights. Professional technology campus architecture, no shield logo, no text.

### 02D — Scientific Calculator

Create a mathematics and scientific computing laboratory. Distinctive shallow dome or curved roof, geometric facade rhythm, pale stone and satin metal, small glass observation section, subtle mathematical geometry as architectural ornament, no formulas or text.

### 03 — Technology Workshop

Create a premium solar-panelled glass technology pavilion. Lightweight structural frame, transparent glass walls, carefully modelled roof solar panels, demonstration bay, landscaped perimeter, cyan reflections and warm interior work lighting. No people, no signage or text.

### 04 — Career Avenue

Create a coherent campus cluster with three separate low-rise institutional buildings on one shared landscaped base. Different but coordinated facades, stone, glass and warm metal details, pedestrian forecourt, small coastal-road frontage. Keep each building a separate named mesh or node. No text or logos.

### 05 — Achievement Hall

Create a refined classical-modern recognition museum with stone colonnade, grand entrance, carefully proportioned pillars, glass display wings, formal steps, landscaped forecourt and warm amber interior illumination. Avoid fantasy temple styling, statues, mythology and baked text.

### 06 — Research Observatory

Create a scientific observatory on a rocky coastal platform. Circular dome, glass-and-stone base, ring-shaped architectural lighting, curved access stairs, restrained cyan illumination, ocean-facing window openings. No laser beams, no text, no people.

### 07 — Contact Port

Create a premium miniature coastal harbour with a striped lighthouse, small docking piers, two or three simple boats, coastal walking path, rocky shoreline, harbour lanterns and warm amber light. Keep the lighthouse, piers and boats as separately named nodes when possible. No signage or text.

### Explorer — ZEUS character

Create an original stylized-realistic young adult explorer suitable for a professional portfolio world. Neutral, non-branded outdoor-tech clothing, practical jacket, trousers and boots, compact backpack, friendly professional proportions, clear silhouette from a three-quarter camera, neutral standing pose, feet aligned to ground origin, humanoid rig optional. Avoid resemblance to any real person. No weapons, no text, no logos.

## Import process

1. Generate the required model in a tool that exports GLB.
2. Inspect scale, pivots, materials and orientation in Blender or another 3D viewer.
3. Optimize textures and geometry.
4. Add the GLB to `public/models/`.
5. Confirm its filename matches `src/data/worldAssets.ts`.
6. Set `GENERATED_WORLD_ASSETS_ENABLED = true` only once the required model set is ready.
7. Test that the fallback still works if a GLB is intentionally removed.
8. Check model appearance and performance in desktop and mobile browsers.

## Important

AI-generated assets are not considered completed merely because a prompt was written. The model files must actually exist, load successfully, and pass visual inspection before reporting them as finished.
