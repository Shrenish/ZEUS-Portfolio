# ZEUS — Complete Island Master Layout Plan

> **Purpose**: Authoritative spatial, terrain, road, and coordinate blueprint for the single continuous **ZEUS** coastal island before generating detailed building models.

---

## 1. Top-Down 2D Island Map (North = `-Z`, East = `+X`)

```text
                        [ N / -Z ]
                 ~~~ Deep Midnight Ocean ~~~
            .-----------------------------------.
         .-'   [03] TECHNOLOGY      [06] RESEARCH \
       .'      WORKSHOP             OBSERVATORY    '.
      /        (-3.9, -4.65)        (4.85, -4.65)    \
     /               \                / (Bridge)      \
    |  [02] PROJECT   \    [01] ZEUS /                 |
    |  DISTRICT        +--- CENTRAL-+--- [05] ACHIEVEMENT
    |  (-5.8, 0.85)   (Bridge) (0,0)     HALL (6.05, 0.45)
    |  • CONVOX  • AURA        |  \                    |
    |  • SPAM    • CALC        |   \ (Bridge)          |
     \                         |    \                 /
      \          [04] CAREER AVENUE  +--- [07] CONTACT
       '.        (1.3, 4.65)              PORT (7.0, 4.45)
         '-.     • Future • Broadbil • Agni  • Lighthouse
            '-----------------------------------'
                 ~~~ Deep Midnight Ocean ~~~
                        [ S / +Z ]
```

---

## 2. District Boundary Layout

| ID | District | Zone Character | Bounding Radius |
|---|---|---|---|
| `01` | **ZEUS CENTRAL** | Elevated central civic plaza & fountain | `r = 2.75` |
| `02` | **PROJECT DISTRICT** | West innovation campus (4 separate buildings) | `r = 2.95` |
| `03` | **TECHNOLOGY WORKSHOP** | Northwest terraced solar-glass pavilion | `r = 2.60` |
| `04` | **CAREER AVENUE** | South coastal boulevard (3 institutional buildings) | `r = 3.05` |
| `05` | **ACHIEVEMENT HALL** | East landscaped museum & colonnade forecourt | `r = 2.55` |
| `06` | **RESEARCH OBSERVATORY** | Northeast elevated rocky cliff headland | `r = 2.20` |
| `07` | **CONTACT PORT** | Southeast harbour quay, piers & lighthouse | `r = 2.40` |

---

## 3. 3D Coordinate Plan (`1 unit ≈ 10m` miniature scale, `y = 0` = sea level)

| Entity | 3D Position `[x, y, z]` | Facing |
|---|---|---|
| `zeus-central` | `[0.0, 0.22, 0.0]` | `+Z` (South Plaza) |
| `convox-building` | `[-7.35, 0.22, 0.50]` | `+Z` |
| `aura-building` | `[-5.45, 0.22, -0.50]` | `+Z` |
| `spam-manager-building` | `[-4.15, 0.22, 1.30]` | `+Z` |
| `calculator-building` | `[-6.20, 0.22, 2.10]` | `+Z` |
| `technology-workshop` | `[-3.90, 0.22, -4.65]` | `+Z` |
| `career-future-interns` | `[-0.35, 0.22, 4.65]` | `+Z` |
| `career-broadbil` | `[1.30, 0.22, 4.65]` | `+Z` |
| `career-college` | `[2.95, 0.22, 4.65]` | `+Z` |
| `achievement-hall` | `[6.05, 0.22, 0.45]` | `-X / +Z` |
| `research-observatory` | `[4.85, 0.84, -4.65]` | `+Z` |
| `contact-lighthouse` | `[7.55, 0.30, 4.35]` | `+Z` (Harbour) |

---

## 4. Building Footprint Plan (`Width × Depth × Height` in scene units)

- **01 ZEUS Central**: `4.4 × 3.8 × 2.85` (Dominant central landmark)
- **02 Project District**:
  - `CONVOX`: `1.70 × 1.45 × 1.15`
  - `AURA`: `1.90 × 1.90 × 1.25` (curved cylinder)
  - `SPAM MANAGER`: `1.48 × 1.24 × 1.35`
  - `SCIENTIFIC CALCULATOR`: `1.46 × 1.32 × 1.32` (domed lab)
- **03 Technology Workshop**: `4.10 × 2.85 × 1.65`
- **04 Career Avenue**:
  - `Future Interns`: `1.28 × 1.16 × 1.10`
  - `Broadbil Solutions`: `1.44 × 1.26 × 1.30`
  - `Agni College of Technology`: `1.38 × 1.24 × 1.40`
- **05 Achievement Hall**: `3.65 × 2.95 × 1.95`
- **06 Research Observatory**: `3.00 × 3.00 × 2.05` (on `+0.62` cliff)
- **07 Contact Port**: Harbour quay `r = 2.05`, Office `1.15 × 0.92 × 0.70`, Lighthouse `r = 0.56 × 1.85`

---

## 5. Road, Bridge & Circulation Network

- **Main Circulation Roads**:
  - Central Ring Road around `ZEUS Central` (`r ≈ 2.8`).
  - South Coastal Boulevard running along `Career Avenue` (`z = 4.65`) into `Contact Port`.
- **Bridges (Glowing Cyan Parapets)**:
  - West Bridge: `ZEUS Central` → `Project District` (`[0, 0] → [-5.8, 0.85]`)
  - Northwest Bridge: `ZEUS Central` → `Technology Workshop` (`[0, 0] → [-3.9, -4.65]`)
  - South Bridge: `ZEUS Central` → `Career Avenue` (`[0, 0] → [1.3, 4.65]`)
  - Northeast Cliff Bridge: `ZEUS Central` → `Research Observatory` (`[0, 0] → [4.85, -4.65]`)
- **Secondary Access & Pedestrian Paths**:
  - East Promenade: `ZEUS Central` → `Achievement Hall` (`[0, 0] → [6.05, 0.45]`)
  - Harbour Waterfront Path & Timber Piers: `Contact Port` (`z = 4.45 → 6.20`)
  - Viewing Terraces: `ZEUS Central` South Fountain Plaza & `Research Observatory` cliffside platform.

---

## 6. Terrain Elevation Plan

| Zone | Elevation (`y`) | Material / Finish |
|---|---|---|
| **Ocean Seabed** | `-1.32` | Deep navy GLSL water (`#050B16` → `#0A1425`) |
| **Sandy Shoreline / Coves** | `-0.15` to `+0.16` | Warm coastal sand (`#B59C76`) |
| **Main Island Grass** | `+0.16` to `+0.24` | Coastal emerald turf (`#314D3F`) |
| **Central HQ Plateau** | `+0.34` | Elevated plaza (`#3C5C4A`) |
| **Observatory Cliff Headland** | `+0.84` | Sculpted basalt rock (`#3A4652`) |

---

## 7. Camera Framing Recommendations

- **Default Overview**: `position: [8, 22, 29]`, `fov: 35°`, `target: [0, 0.15, 0]` — frames all 7 districts and the 360° compass ring cleanly.
- **Drawer Open (Safe-Frame)**: Keep full island visible (`zoom: 1.04`) so the world remains the primary interface.
- **Optional Orbit Focus**: Interpolate `target` to `DISTRICT_POSITIONS[activeDistrict]` at `zoom: 1.75` for architectural inspection.

---

## 8. Reusable District Configuration Data

All 7 districts are already centralized in [src/data/districts.ts](file:///c:/Users/shren/OneDrive/Desktop/Projects/ZEUS%20portfolio/src/data/districts.ts) (`DISTRICTS` array with `id`, `code`, `label`, `subtitle`, `navKey`, `x`, `y`, `drawerSide`), and 3D coordinates are mapped in `DISTRICT_POSITIONS` inside [src/components/world/ZeusWorldScene.tsx](file:///c:/Users/shren/OneDrive/Desktop/Projects/ZEUS%20portfolio/src/components/world/ZeusWorldScene.tsx).
