# ZEUS — Interactive Developer Portfolio

**An immersive portfolio experience built around software engineering, AI exploration, and creative digital experiences.**

<p align="center">
  <a href="https://shrenish.is-a.dev/"><strong>Explore the live ZEUS portfolio →</strong></a>
</p>

---

## Overview

ZEUS is an interactive developer portfolio that presents selected software projects, technical capabilities, experience, and achievements through an immersive 3D architectural miniature world.

Rather than relying on a conventional collection of static pages, the experience uses an explorable environment as its primary navigation. Visitors can move between themed districts and open focused interface panels to discover the work and information behind the portfolio.

## Explore the World

The environment is organised into seven districts:

| District | Focus |
|---|---|
| **CENTRAL** | Introduction and portfolio overview. |
| **PROJECTS** | Selected software and AI-related projects. |
| **WORKSHOP** | Technical skills, tools, and areas of exploration. |
| **CAREER** | Education, internships, and professional journey. |
| **ACHIEVEMENTS** | Hackathons, recognition, certifications, and publication. |
| **OBSERVATORY** | Interests, ideas, and wider technical exploration. |
| **CONTACT** | Contact options and relevant external links. |

## Featured Projects

The portfolio highlights selected work, including:

- **CONVOX** — A spoken-English practice application designed to help college students develop communication skills and confidence.
- **AURA** — An AI-enabled wearable and IoT monitoring concept focused on supporting people experiencing sensory overload. It is a support-oriented prototype, not a diagnostic system.
- **Spam Identifier** — A project focused on identifying potentially unwanted or spam messages.
- **Travel Website** — A travel-oriented web experience.

For current project descriptions, implementation details, and source links, refer to the corresponding entries on the live portfolio.

## Design Approach

ZEUS combines an architectural 3D environment with a focused interface system:

- **Immersive Navigation:** The 3D world provides the setting and navigation experience.
- **Clear Information Panels:** Focused overlays keep project and portfolio content easy to explore.
- **Distinct Visual Identity:** A midnight-blue environment, dark glass surfaces, cyan and teal accents, and warm architectural lighting create a cohesive visual language.
- **Responsive Experience:** Layouts and interactions are designed for desktop, tablet, and mobile screens.
- **Performance Awareness:** 3D assets and visual effects should be handled with device capabilities in mind.
- **Accessible Interaction:** Important actions should remain usable with touch and keyboard input rather than relying on hover alone.

## Technology Stack

The project uses the following core technologies and rendering approach:

- **Next.js** — React framework and application routing.
- **React** — Component-based user interface.
- **TypeScript** — Typed application code.
- **Tailwind CSS** — Styling and responsive UI implementation.
- **Three.js / WebGL** — Interactive 3D world rendering.
- **GLB / glTF** — 3D scene and district assets.
- **Vercel** — Deployment and hosting.

The repository's package manifest and lockfile are the source of truth for exact dependency versions and any additional libraries.

## Run Locally

### Prerequisites

- Node.js version supported by the project's Next.js version.
- The package manager used by the repository lockfile.
- Git.

### Installation

```bash
# Clone the repository
git clone <repository-url>

# Enter the project directory
cd <repository-directory>

# Install dependencies (npm example)
npm install

# Start the development server
npm run dev
