---
name: zeus-ui-ux-design
description: Audits, designs, and implements user flows, information architecture, navigation, panels, dashboards, and content experiences for the ZEUS portfolio using the NOCTURNE VIOLET direction. Use for UI/UX redesigns, usability improvements, page structure, navigation, and interaction flows. Don't use for isolated design-token maintenance or specialist 3D anchor calculations.
---

# ZEUS UI/UX Design

## Mission
Design a premium, understandable portfolio experience around the existing ZEUS 3D world. Prioritize clarity, task completion, and content discoverability over decoration.

## Core UX principles
- Visitors must understand what ZEUS is and how to explore it within seconds.
- The 3D world is an exploration surface, not the only way to access information.
- Every district must have an equivalent accessible navigation path.
- Project and career information must be easy to scan and read.
- Controls should be discoverable, minimal, and consistent.
- The interface must never require zooming just to read ordinary text.
- Desktop and mobile may use different interaction patterns while preserving the same information architecture.

## Known ZEUS information architecture
- Home: complete island overview.
- About / ZEUS Central: identity, introduction, education.
- Projects / Project District: CONVOX, AURA, SPAM MANAGER, SCIENTIFIC CALCULATOR.
- Stack / Technology Workshop: grouped technical skills.
- Experience / Career Avenue: Future Interns, Broadbil Solutions, Agni College of Technology.
- Achievements / Achievement Hall: verified hackathons, awards, and certifications.
- Research / Research Observatory: published paper and DOI.
- Contact / Contact Port: approved email, GitHub, and LinkedIn links.

Use existing centralized project data. Do not invent metrics, capabilities, URLs, awards, academic scores, or contact details. Do not introduce a phone number. Preserve the non-clinical prototype qualification for AURA.

## Required discovery before editing
Inspect the actual repository for:
- Routes and page composition.
- Header and navigation components.
- District menu and selected state.
- Content panels and modal patterns.
- Current world-selection state and camera callbacks.
- Existing data sources.
- Responsive behaviour and breakpoints.
- Existing component conventions and styling system.

Do not assume component names or recreate systems that already exist.

## UX design workflow
1. Describe the user task and the current friction.
2. Map the shortest clear flow from entry to desired information.
3. Identify primary, secondary, and tertiary actions.
4. Remove duplicate controls and repeated information.
5. Design clear empty, loading, selected, error, and closed states.
6. Implement using existing components and conventions.
7. Test the flow using mouse, keyboard, and touch where relevant.

## Navigation rules
- Keep the primary destinations clear: HOME, ABOUT, PROJECTS, STACK, EXPERIENCE, ACHIEVEMENTS, RESEARCH, CONTACT, RESUME.
- Active navigation must reflect the currently selected district or content section.
- Selecting a destination must update the relevant content and, where appropriate, focus the corresponding district.
- HOME must return to the full island overview.
- Avoid dead links, multiple competing active states, and navigation labels that do not match the content.
- On constrained widths, use a deliberate responsive menu; do not squeeze desktop links into unreadable text.

## Panel rules
- Use a clear title, short context, content hierarchy, and obvious close/back action.
- Keep the selected building visible where practical.
- Avoid oversized translucent panels that obscure the island.
- Use readable body text, short paragraphs, and grouped metadata.
- Use cards only when they improve scanning or compare distinct items.

## Output expectations
For significant redesigns, provide:
- Brief current-state audit.
- Proposed information hierarchy.
- Components and files to change.
- Implemented behaviour.
- Actual screenshots or a clear statement that visual inspection was unavailable.
- Remaining usability issues.
