# ZEUS — Interactive 3D Miniature World Portfolio

An interactive architectural miniature-world portfolio for **Shrenish Saravanan** (`Software Developer | AI Engineer`, Chennai, India), built with Next.js App Router, TypeScript, React Three Fiber, Three.js, Drei, and Tailwind CSS.

---

## Districts (01–07)
1. **01 ZEUS CENTRAL** — About, identity, education (`Agni College of Technology`, B.E. CSE), and location.
2. **02 PROJECT DISTRICT** — Four independently selectable buildings: **CONVOX**, **AURA** (exploratory prototype), **SPAM MANAGER**, and **SCIENTIFIC CALCULATOR**.
3. **03 TECHNOLOGY WORKSHOP** — Categorized engineering stack (AI/ML, Backend, Frontend/3D, Tools & AI APIs) without fabricated percentages.
4. **04 CAREER AVENUE** — **Future Interns**, **Broadbil Solutions**, and **Agni College of Technology**.
5. **05 ACHIEVEMENT HALL** — Verified hackathons, finalist placements, prizes, and named certifications.
6. **06 RESEARCH OBSERVATORY** — Published paper (*"Revolutionizing Patient Diagnosis with Machine Learning Precision"*, DOI `10.47392/IRJAEM.2025.0099`).
7. **07 CONTACT PORT** — Email (`shrenishfuture@gmail.com`), GitHub, LinkedIn, and validated contact form (`mailto:` fallback; no phone number).

---

## Development Setup

Requirements: Node.js 22+ and npm.

```bash
npm install --ignore-scripts
npm run dev
```

Open `http://localhost:3000`.

### Validation & Tests
```bash
npm test            # Unit tests (node:test)
npm run lint        # ESLint (--max-warnings=0)
npx tsc --noEmit    # TypeScript check
npm run build       # Production build
```

---

## Asset Manifest & Model Generation
- **9-File GLB Pipeline**: Documented in [`docs/GLB_PIPELINE.md`](docs/GLB_PIPELINE.md) and [`scripts/blender/export_zeus_glb_checklist.py`](scripts/blender/export_zeus_glb_checklist.py).
- **Expected `.glb` directory**: `public/models/zeus/` (`island-base.glb`, `district-01-central.glb`–`district-07-contact.glb`, `props-amenities.glb`).
- **Current state**: Procedural 3D architecture (`src/components/world/architecture/`) is active while `.glb` models are being prepared. `GENERATED_WORLD_ASSETS_ENABLED` in `src/data/worldAssets.ts` remains `false`.
- **Profile & Resume**:
  - Portrait path: `public/images/profile/profile-placeholder.png` (configured in `src/data/zeus-world.ts`).
  - Resume PDF path: `public/resume.pdf` (opens a formatted CV summary modal until uploaded).

---

## Deployment (Vercel / Node)
1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SITE_URL` to your production domain.
2. Upload `public/resume.pdf` and your portrait image if desired.
3. Deploy the verified branch to Vercel (`npm run build` / `npm start`).
4. Health check endpoint: `GET /api/health`.

---

## Known Limitations
- The 9 production `.glb` architectural models in `public/models/zeus/` are not yet exported; procedural 3D geometry is currently rendered.
- `public/resume.pdf` and the genuine owner portrait are pending upload.
- `/api/contact` uses an in-memory rate limiter (`10 req / 15 min` per IP) and returns `501` (`mailto:` fallback) until an email delivery provider is configured.
- No automated headless browser E2E suite (Playwright/Cypress) is configured yet.
