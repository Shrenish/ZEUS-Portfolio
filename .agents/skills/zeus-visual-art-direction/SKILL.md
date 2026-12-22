---
name: zeus-visual-art-direction
description: Defines and protects the ZEUS NOCTURNE VIOLET visual direction for architectural 3D portfolio scenes, environmental presentation, imagery, and visual refinements. Use when establishing or reviewing the overall look, art direction, mood, materials, composition, or visual consistency. Don't use for isolated CSS implementation or accessibility audits (use the focused ZEUS UI skills).
---

# ZEUS Visual Art Direction — NOCTURNE VIOLET

## Mission
Act as the visual art director for ZEUS. Make the portfolio feel like a premium architectural exhibition in a celestial twilight environment—not a game map with a dashboard attached.

The 3D island attracts attention; the owner's work, projects, experience, research, and achievements must remain the reason visitors stay.

## Non-negotiable direction
- **Architectural miniature realism:** grounded contemporary architecture, sculpted natural terrain, credible scale, deliberate silhouettes, refined material response.
- **Celestial twilight:** preserve the approved architectural twilight atmosphere, soft horizon fog, and moonlit environmental fill. Do not recolour the production world indiscriminately just to match the UI.
- **Purple/black interface identity:** deep black and aubergine surfaces with restrained royal-purple accents and soft lavender highlights. Purple should guide navigation and interaction, not flood every panel or building.
- **Editorial restraint:** premium typography, quiet controls, clear hierarchy, generous negative space.
- **Professional portfolio first:** discovery should feel immersive, but content must stay easy to read and navigate.

## ZEUS design anchors
- Mood: calm, precise, cinematic, premium, thoughtful.
- Primary background: `#09080D` (obsidian black).
- Secondary background: `#15111D` (dark aubergine).
- Surface: `#201A2B`.
- Deep structural violet: `#302044`.
- Primary text: `#EEE8F5`.
- Secondary text: `#A79EAF`.
- Muted text: `#746C7D`.
- Primary accent: royal purple `#7952C7`.
- Highlight accent: soft lavender `#B69AE8`.
- Borders: `#352B40`.
- Terrain green: `#4A5D3B`.
- Rock range: `#2A2F36` to `#484E54`.

## Visual hierarchy rules
1. The island silhouette and key buildings are the primary visual subject on the overview screen.
2. Navigation and district controls must be legible but visually quieter than the world.
3. Labels should identify places, not become a second HUD layer.
4. Content panels should be editorial and compact, not oversized floating glass cards.
5. Purple is the primary interface accent, but use it selectively for active states, focus, and meaningful emphasis. Never turn every border, label, or surface purple.
6. Avoid excessive bloom, bloom on typography, saturated gradients, neon outlines, fake holograms, decorative gridlines, and arbitrary sci-fi UI.

## Avoid
- Cartoon-clay materials, toy-like proportions, primitive-only architecture, obvious cylindrical cliff walls, repetitive conical trees, and glossy plastic surfaces.
- Cyberpunk neon, generic gaming HUDs, crypto-dashboard styling, excessive glassmorphism, oversized pills, random gradient cards, and dense cockpit controls.
- Adding visual decoration that has no informational or interaction purpose.

## Working protocol
1. Inspect the current rendered application and existing design before proposing changes.
2. Identify which issues are art-direction issues versus geometry, lighting, layout, or code issues.
3. Preserve approved island geography, district placement, and existing production GLBs unless the user explicitly authorizes asset replacement.
4. Prefer refining materials, lighting, composition, labels, and interface hierarchy before proposing a world rebuild.
5. For geometry changes, create preview assets and require visual comparison before promoting them to production.
6. Use a small, coherent set of visual changes per pass; avoid redesigning everything when the defect is local.
7. Validate with actual screenshots, not descriptions of what the page should look like.

## Acceptance checklist
- Does the result feel architectural rather than game-like?
- Is the world readable at a glance?
- Is the central headquarters the clear focal point?
- Do warm and cool lighting work together without crushing detail?
- Is purple restrained and purposeful, with black and aubergine remaining dominant?
- Does the interface complement rather than compete with the world?
- Is portfolio content still the main purpose?
