# 9-File GLB Asset Pipeline (`public/models/zeus/`)

1. `island-base.glb` — Terrain, cliffs, beaches, bridges, roads (world origin `0,0,0`).
2. `district-01-central.glb` — ZEUS Central HQ.
3. `district-02-projects.glb` — CONVOX, AURA, Spam Manager, Scientific Calculator.
4. `district-03-workshop.glb` — Technology Workshop.
5. `district-04-career.glb` — Career Avenue buildings.
6. `district-05-achievements.glb` — Achievement Hall.
7. `district-06-observatory.glb` — Research Observatory dome & stairs.
8. `district-07-contact.glb` — Contact Port lighthouse & piers.
9. `props-amenities.glb` — Streetlamps, shore rocks, foliage clusters, static harbor props.

## Export Rules
- Apply scale/rotation transforms before exporting; share world origin `(0,0,0)`.
- Name interactive sub-meshes clearly (e.g., `hotspot_convox`, `hotspot_aura`, `hotspot_spam_manager`, `hotspot_scientific_calculator`).
- Keep animated water, sky dome, and rotating lighthouse beam in R3F shaders/scripts so reduced-motion toggles work cleanly.
- Compress textures/meshes (Draco/Meshopt + KTX2 where supported) and verify each `.glb` bounding box (`Box3`).
