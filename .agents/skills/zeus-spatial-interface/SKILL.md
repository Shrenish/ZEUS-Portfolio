---
name: zeus-spatial-interface
description: Implements and debugs ZEUS 3D-world interface elements such as district hotspots, world-space labels, camera focus targets, screen projection, label collisions, GLB anchors, and React Three Fiber interactions. Use for spatial UI and 3D-to-HTML coordination. Don't use for ordinary page typography or unrelated CSS styling.
---

# ZEUS Spatial Interface Engineering

## Mission
Keep interface elements accurately associated with the actual 3D world. District labels, hotspots, camera focus, and content selection must use verified asset transforms rather than remembered coordinates.

## Coordinate-system safety
- Three.js is Y-up by default.
- The ZEUS Blender assets are exported with `export_yup=True`; inspect the actual GLB root and node transforms before applying any additional rotation.
- Never assume a further 90-degree rotation is required.
- Never apply old district offsets on top of positions already embedded in the exported GLBs.
- Use actual world matrices and transformed bounding boxes when deriving world positions.
- Preserve production asset files and their transforms.

## Anchor discovery workflow
1. Inspect each GLB scene graph and list named nodes, especially `hotspot_*` empties.
2. Update world matrices before reading `matrixWorld` or world positions.
3. Confirm anchors visually against the building and its bounding box.
4. If a hotspot is missing, derive a fallback from verified model bounds and record it in the central typed world configuration.
5. Never silently invent or reuse stale coordinates.

## Label projection
- Project anchors through the active camera to screen coordinates using the correct canvas dimensions and device pixel ratio assumptions.
- Keep labels associated with their building as the camera orbits.
- Use screen-space dimensions so text does not become microscopic at overview zoom.
- Apply distance-aware visibility and prioritization rather than continuously shrinking labels.
- At overview, show concise primary district names.
- At closer views, prioritize the selected district and relevant nearby markers.
- Hide or de-emphasize labels when they collide, leave the viewport, or obscure architecture.
- Keep labels within sensible viewport bounds where possible.

## Collision and hierarchy strategy
- Define label priority: selected district, nearby districts, then distant districts.
- Prefer small offsets in screen space only after confirming the world anchor is correct.
- Use collision detection or a deterministic layout strategy; do not scatter labels randomly.
- Do not allow a label to cover a major facade, roof silhouette, or another label.
- Keep number and title readable with clear hierarchy.
- Use architectural plaque styling: dark aubergine, fine border, restrained purple active state.

## Interaction mapping
- District selection must update one shared selected-district state.
- Navigation selection, world hotspot selection, and content panel state must remain synchronized.
- Project District must preserve four separate project hotspots: CONVOX, AURA, SPAM MANAGER, and SCIENTIFIC CALCULATOR.
- Camera focus targets should be distinct from label anchors when needed.
- Closing a panel should preserve a predictable camera state or return to overview according to existing UX rules.
- Provide accessible HTML navigation equivalents for all important world hotspots.

## Camera composition
- Use actual world bounds to calculate framing.
- Respect the usable viewport after accounting for fixed UI overlays.
- Avoid camera clipping into the island or buildings.
- Do not modify model transforms merely to compensate for a camera or label problem.

## Validation
Test all seven districts and four project hotspots from overview, medium zoom, and close-up views. Rotate the camera, resize the viewport, and verify labels remain correctly attached and legible. Capture actual screenshots.
