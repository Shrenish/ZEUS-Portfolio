---
name: zeus-accessibility
description: Reviews and improves accessibility, keyboard support, contrast, focus states, semantics, reduced motion, readable typography, and alternative navigation for the ZEUS portfolio. Use for accessibility audits and inclusive interaction fixes. Don't use for visual styling alone unless accessibility is part of the task.
---

# ZEUS Accessibility and Inclusive Interaction

## Mission
Make the immersive ZEUS experience usable without relying exclusively on visual 3D interaction, a mouse, colour perception, or motion.

## Core requirements
- Use semantic HTML for navigation, buttons, headings, lists, dialogs, and forms.
- All important districts must be reachable through ordinary HTML navigation as well as 3D hotspots.
- Every control must have a meaningful accessible name.
- Keyboard focus must be visible and not obscured.
- Support logical tab order and Escape-to-close for appropriate dialogs or drawers.
- Use `aria-expanded`, `aria-current`, `aria-pressed`, and dialog semantics where appropriate; do not add ARIA when native semantics already suffice.
- Never use colour alone to indicate active or selected state.
- Respect `prefers-reduced-motion`.
- Do not autoplay audio.

## Readability and contrast
- Maintain comfortable body text size and line-height.
- Avoid tiny world labels as the only way to identify districts.
- Provide a readable district list outside the canvas.
- Check contrast for text, active indicators, borders, disabled states, and focus rings.
- Do not let Bloom, transparency, fog, or background imagery reduce HTML text contrast.
- Keep content readable when browser zoom is increased.

## 3D interaction alternatives
- Every clickable district hotspot must have a corresponding accessible navigation item.
- Provide a non-3D path to About, Projects, Stack, Experience, Achievements, Research, and Contact.
- Do not require drag gestures to reach essential content.
- Provide Reset View and clear selected-state feedback.

## Panels and dialogs
- Focus should move appropriately when a modal/dialog opens.
- Focus should return to the triggering control when it closes.
- Ensure close buttons have clear labels.
- Avoid keyboard traps except within correctly implemented modal dialogs.
- Keep scrollable content operable by keyboard and touch.

## Validation checklist
- Keyboard-only navigation works.
- Focus-visible state is obvious.
- Screen-reader names are meaningful.
- Dialog/drawer semantics work.
- Reduced-motion mode is respected.
- Contrast is checked rather than guessed.
- Zoom and responsive text do not cause clipping.
- No essential information is available only through a 3D interaction.
