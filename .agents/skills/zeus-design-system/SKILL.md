---
name: zeus-design-system
description: Creates and maintains the ZEUS design tokens, typography, spacing, colour roles, component variants, and visual consistency rules. Use when changing global styles, design tokens, fonts, buttons, surfaces, borders, typography scales, or shared UI primitives. Don't use for a one-off page layout or 3D camera/label positioning.
---

# ZEUS Design System Engineering

## Mission
Maintain one coherent, reusable design system for NOCTURNE VIOLET. Tokens and shared components are the source of truth; do not scatter one-off colours, spacing, and typography values through the application.

## Core colour tokens
Use existing names if already established; otherwise align the system to these roles:

```css
:root {
  --zeus-bg: #09080D;
  --zeus-bg-secondary: #15111D;
  --zeus-surface: #201A2B;
  --zeus-surface-elevated: #302044;
  --zeus-text: #EEE8F5;
  --zeus-text-secondary: #A79EAF;
  --zeus-text-muted: #746C7D;
  --zeus-accent: #7952C7;
  --zeus-accent-soft: #B69AE8;
  --zeus-border: #352B40;
}
```

## Colour semantics
- Royal purple: primary action, active navigation, selected state, and meaningful emphasis.
- Soft lavender: secondary highlight, focus treatment, and selected metadata.
- Neutral borders and text: keep most interface structure quiet; do not use purple as a universal border colour.
- Text colours: use semantic roles, not arbitrary per-component shades.
- Surface colours: use for layering, not decorative cards everywhere.

## Typography system
Preferred roles:
- Display/editorial: Instrument Serif or a visually compatible serif.
- Interface/body: Manrope or a compatible readable sans-serif.
- Technical/meta: Geist Mono.

Recommended desktop starting scale:
- Wordmark: 24–28px.
- Primary navigation: 13–15px.
- District panel entries: 14–15px.
- World labels: 13–15px screen-space minimum where feasible.
- Content title: 28–36px.
- Body: 16–18px.
- Metadata: 11–12px.

Use responsive `clamp()` scales where useful. Keep line-height comfortable. Avoid excessive tracking, ultra-condensed fonts for body copy, and uppercase paragraphs.

## Spacing and shape
- Establish a consistent spacing scale and use it across components.
- Prefer restrained radii and thin borders over large pill shapes.
- Use consistent control heights and touch targets.
- Keep panels compact and content-led.
- Maintain adequate negative space around the world viewport.

## Component standards
Create or reuse shared variants for:
- Primary and secondary buttons.
- Navigation links and active states.
- District list rows.
- Content panels and drawers.
- Settings popovers.
- Camera controls.
- Form controls.
- Status and metadata labels.

Avoid duplicating style definitions for visually identical controls.

## Implementation protocol
1. Inspect the current CSS strategy (CSS variables, Tailwind, CSS modules, or component library).
2. Extend the existing strategy instead of introducing a parallel one.
3. Search for hardcoded colours and inconsistent type sizes before adding tokens.
4. Migrate shared components first, then page-level usage.
5. Avoid unrelated rewrites or unnecessary dependencies.
6. Check contrast for text, controls, borders, and selected states.
7. Verify the design at desktop, tablet, and mobile widths.

## Acceptance checklist
- Shared colours come from semantic tokens.
- Typography has a documented hierarchy.
- Identical controls look and behave consistently.
- Purple is the primary UI accent and remains selective; black and aubergine dominate.
- Text contrast and readability are adequate.
- No one-off CSS fixes undermine the shared system.
