# ZEUS — Architectural Asset Production Pipeline

> **Status**: Production pipeline documented. `GENERATED_WORLD_ASSETS_ENABLED` in `src/data/worldAssets.ts` remains **`false`** until actual `.glb` files are exported, inspected, and verified in `public/models/zeus/`. Procedural 3D architecture remains the active fallback.

---

## 1. Model & Export Requirements
- **Format**: `.glb` (glTF 2.0 binary, Draco/Meshopt compressed).
- **Scale & Origin**: Consistent miniature scale (`1 unit ≈ 10m`), ground-level origin `(0, 0, 0)`, transforms applied (`Ctrl+A` in Blender).
- **Orientation**: Main entrance facing `+Z`.
- **Topology & Materials**: Real 3D geometry, recessed window depth, PBR materials (`Principled BSDF`), separate named meshes (`door_*`, `window_*`, `roof_*`, `hotspot_*`), **no** baked text, **no** fake 2D facade textures, **no** watermarks or unapproved logos.

---

## 2. Primary Architectural Assets (`public/models/zeus/`)

| ID | Asset | Filename | Bounding (`W × D × H`) | Scale | Origin | Facing | Materials | File Size | Preview | Status |
|---|---|---|---|---|---|---|---|---|---|---|
| `01` | ZEUS Central HQ | `district-01-central.glb` | `4.4 × 3.8 × 2.85` | `1.0` | `(0,0,0)` | `+Z` | Stone, glass, brushed steel, amber interior | `TBD` | `N/A` | `MISSING` |
| `02A` | CONVOX Studio | `district-02-convox.glb` | `1.70 × 1.45 × 1.15` | `1.0` | `(0,0,0)` | `+Z` | Glass, satin metal, acoustic ribs | `TBD` | `N/A` | `MISSING` |
| `02B` | AURA Lab | `district-02-aura.glb` | `1.90 × 1.90 × 1.25` | `1.0` | `(0,0,0)` | `+Z` | Curved glass, brushed aluminum | `TBD` | `N/A` | `MISSING` |
| `02C` | Spam Manager | `district-02-spam-manager.glb` | `1.48 × 1.24 × 1.35` | `1.0` | `(0,0,0)` | `+Z` | Dark anodized metal, glass | `TBD` | `N/A` | `MISSING` |
| `02D` | Scientific Calculator | `district-02-calculator.glb` | `1.46 × 1.32 × 1.32` | `1.0` | `(0,0,0)` | `+Z` | Pale stone, geodesic glass dome | `TBD` | `N/A` | `MISSING` |
| `03` | Technology Workshop | `district-03-workshop.glb` | `4.10 × 2.85 × 1.65` | `1.0` | `(0,0,0)` | `+Z` | Timber, glass, photovoltaic cells | `TBD` | `N/A` | `MISSING` |
| `04A` | Future Interns | `district-04-future-interns.glb` | `1.28 × 1.16 × 1.10` | `1.0` | `(0,0,0)` | `+Z` | Slate concrete, warm glazing | `TBD` | `N/A` | `MISSING` |
| `04B` | Broadbil Solutions | `district-04-broadbil.glb` | `1.44 × 1.26 × 1.30` | `1.0` | `(0,0,0)` | `+Z` | Stone, glass, steel trim | `TBD` | `N/A` | `MISSING` |
| `04C` | Agni College | `district-04-agni-college.glb` | `1.38 × 1.24 × 1.40` | `1.0` | `(0,0,0)` | `+Z` | Academic stone, glass | `TBD` | `N/A` | `MISSING` |
| `05` | Achievement Hall | `district-05-achievements.glb` | `3.65 × 2.95 × 1.95` | `1.0` | `(0,0,0)` | `+Z` | Limestone colonnade, glass atrium | `TBD` | `N/A` | `MISSING` |
| `06` | Research Observatory | `district-06-observatory.glb` | `3.00 × 3.00 × 2.05` | `1.0` | `(0,0,0)` | `+Z` | Architectural white, satin metal dome | `TBD` | `N/A` | `MISSING` |
| `07` | Contact Port & Lighthouse | `district-07-contact.glb` | `4.10 × 4.10 × 1.85` | `1.0` | `(0,0,0)` | `+Z` | Painted masonry, timber, stone quay | `TBD` | `N/A` | `MISSING` |

---

## 3. Secondary Assets (`props-amenities.glb` / `island-base.glb`)

| Asset | Target Pack | Scale | Origin | Materials | Status |
|---|---|---|---|---|---|
| Roads & Bridges | `island-base.glb` | `1.0` | `(0,0,0)` | Asphalt, stone, steel rails | `MISSING` |
| Streetlights | `props-amenities.glb` | `1.0` | `(0,0,0)` | Dark steel, warm emissive globe | `MISSING` |
| Trees & Foliage | `props-amenities.glb` | `1.0` | `(0,0,0)` | Bark, matte foliage | `MISSING` |
| Benches & Harbour Props | `props-amenities.glb` | `1.0` | `(0,0,0)` | Timber, cast iron | `MISSING` |
| Fountain | `district-01-central.glb` | `1.0` | `(0,0,0)` | Cut stone, transmissive water | `MISSING` |
| Boats & Pier Sections | `district-07-contact.glb` | `1.0` | `(0,0,0)` | Fiberglass, timber | `MISSING` |
| Landscape Rocks | `island-base.glb` | `1.0` | `(0,0,0)` | Basalt rock PBR | `MISSING` |

---

## 4. Integration & Verification Workflow
1. Export `.glb` files into `public/models/zeus/` using `scripts/blender/export_zeus_glb_checklist.py`.
2. Verify bounding boxes (`Box3`) and `hotspot_*` mesh names via `useZeusGlbDiagnostics` in dev mode.
3. Only after all files report `OK` and pass visual inspection, enable `GENERATED_WORLD_ASSETS_ENABLED = true` in `src/data/worldAssets.ts`.
