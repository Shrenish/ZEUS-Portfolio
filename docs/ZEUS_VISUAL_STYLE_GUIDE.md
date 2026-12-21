# ZEUS — Definitive Visual Design System & Architectural Style Guide

> **Scope**: Master art-direction and technical visualization specification for the **ZEUS** 3D coastal architectural island campus.  
> **Reference Policy**: Reference imagery informs composition and blue-hour atmosphere only — never copy 2D pixels as geometry or use flat images as environment textures.

---

## 1. Primary Architectural Style
- **Contemporary Coastal Civic & Tech-Campus Architecture**: Clean horizontal floor plates, cantilevered terraces, recessed curtain-wall glazing, structural stone/concrete piers, and restrained asymmetry.
- **Proportions**: Real-world human-scale story heights (`3.4m–4.0m` equivalent per floor), slender mullion profiles, and clear hierarchy between plinth, main massing, and roof crown.

## 2. Secondary Architectural Style
- **Context-Specific Civic & Maritime Structures**:
  - *Achievement Hall*: Neoclassical-modern colonnade with crisp stone entablature and recessed glass atrium.
  - *Technology Workshop*: Exposed steel-and-timber solar pavilion.
  - *Contact Port*: Maritime harbour quay with striped coastal lighthouse and timber piers.

## 3. Terrain & Coastline Language
- **Continuous Sculpted Island**: Multi-elevation coastal landmass with natural basalt cliff drop-offs, sandy coves, retaining walls, and landscaped parks.
- **Infrastructure**: Engineered coastal roads with lane markings and subtle curbs, plus arched/beam bridges with structural parapets connecting districts.

## 4. Material Library
| Surface | Base / Finish | Roughness | Metalness | Notes |
|---|---|---|---|---|
| **Architectural Concrete / Stone** | `#E6EDF5` / `#88939A` | `0.65–0.85` | `0.05–0.15` | Matte mineral finish, subtle normal/AO variation |
| **Architectural Glazing** | `#47667C` / `#587B94` | `0.10–0.22` | `0.50–0.65` | Recessed behind mullions; IBL sky/ocean reflections |
| **Brushed Steel / Aluminum** | `#B4C0C7` / `#344A59` | `0.28–0.40` | `0.70–0.85` | Mullions, railings, bridge edges |
| **Natural Timber** | `#A67C52` / `#6F5841` | `0.70–0.90` | `0.0` | Workshop framing, harbour piers |
| **Asphalt / Roadway** | `#2D3740` | `0.85–0.92` | `0.04` | Subtle lane markings (`#CFD8DF`) |
| **Coastal Ocean** | `#050B16` → `#0A1425` → `#27C7C1` | `0.18–0.32` | `0.35–0.45` | Depth-graded shader with gentle wave normals |

## 5. Lighting & Atmosphere
- **Controlled Blue-Hour / Twilight**:
  - Background & fog: Midnight navy `#050B16` / Deep blue `#0A1425`.
  - Key light: Cool moonlight directional (`#E6EDF5`, soft PCF shadows).
  - Rim light: Subtle cyan-teal (`#35D7FF`, restrained intensity).
  - Interior warmth: Warm amber (`#F3B76A`) recessed behind glazing — **no** excessive bloom or neon wash.

## 6. Vegetation Style
- Curated coastal pines and broadleaf clusters (`#254C3C` – `#46755A`) placed along cliff edges, parks, and avenues.
- Never block primary architectural facades or district sightlines.

## 7. Camera & Composition
- **Default Framing**: Three-quarter aerial isometric-like perspective (`fov ~35°`) showing the entire continuous island and all 7 districts.
- **Transitions**: Smooth `ease-out-expo` interpolation (`~650ms`); safe-frame offset when DOM drawers open so the island remains visible.

## 8. Interface Visual Language
- **Dark Glassmorphic DOM Overlays**: `#080E18` / `rgba(10, 20, 34, 0.88)` with `1px` slate-cyan border (`rgba(104, 174, 205, 0.25)`), restrained cyan active states (`#35D7FF`), and amber highlights (`#F3B76A`).

## 9. Typography Direction
- **UI & Headings**: `Geist Sans` — clean, restrained, architectural hierarchy.
- **Metadata & Telemetry**: `Geist Mono` — uppercase tracking for district codes (`01 //`), coordinates, and technical tags.

## 10. Animation Direction
- Deliberate, subtle motion: slow ocean swell, gentle lighthouse beam sweep, subtle sailboat bobbing, and smooth camera damping. Full `prefers-reduced-motion` support.

## 11. Forbidden Visual Characteristics
- ❌ Clay-render / matte plastic appearance
- ❌ Toy-like proportions or raw un-detailed boxes/cones
- ❌ Low-poly game aesthetic or cartoon foliage
- ❌ Cyberpunk neon overload or fantasy/mythology themes
- ❌ Flat 2D images faking 3D geometry

## 12. Quality Acceptance Criteria
1. All 7 districts are visually distinct, physically grounded on one continuous island, and connected by roads/bridges.
2. Glass reflects sky/ocean via IBL; stone/concrete/timber read with believable roughness contrast.
3. Warm amber interiors contrast cleanly against cool blue-hour exteriors without bloom clipping.
4. Target 60 FPS on capable desktop hardware with `LOW / MED / HIGH` quality scaling.

---

## Visual Comparison Sheet (Reference Framing & Shot List)

| View | Camera Target & Angle | Key Visual Elements to Verify |
|---|---|---|
| **1. Aerial Island View** | Three-quarter elevated overview (`[8, 22, 29]`, `fov 35°`) | Full continuous island, all 7 districts visible, 360° compass ring, midnight-navy ocean depth gradient |
| **2. Headquarters Close-Up** | Low three-quarter angle on **District 01 — ZEUS Central** | Stepped stone plinth, recessed curtain-wall glazing, cyan skylight crown, warm amber lobby, circular fountain |
| **3. Project Campus Close-Up** | Medium aerial on **District 02 — Project District** | Four distinct buildings (**CONVOX**, **AURA**, **SPAM MANAGER**, **SCIENTIFIC CALCULATOR**) with clear spacing & selection rings |
| **4. Research Building Close-Up** | Cliffside angle on **District 06 — Research Observatory** | Elevated rocky headland, terraced circular platform, astronomical dome, restrained vertical cyan architectural accent |
| **5. Coastal Harbour Close-Up** | Waterfront angle on **District 07 — Contact Port** | Striped lighthouse with rotating warm beam, stone quay, timber piers, harbour office, bobbing sailboats |
