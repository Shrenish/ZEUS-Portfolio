---
name: zeus-motion-interaction
description: Designs and implements motion, transitions, hover/selected states, camera navigation feedback, modal behaviour, and interaction states for the ZEUS NOCTURNE VIOLET interface. Use when improving interaction feel, camera transitions, micro-interactions, animation timing, and state feedback. Don't use for static layout-only changes or spatial anchor calculations.
---

# ZEUS Motion and Interaction Design

## Mission
Make ZEUS feel responsive, deliberate, and calm. Motion should explain cause and effect, preserve spatial context, and never become a spectacle that delays the visitor.

## Motion principles
- Purposeful: every animation communicates a state change or spatial transition.
- Restrained: avoid bounce, elastic overshoot, constant pulsing, and decorative motion loops.
- Fast enough: small UI feedback should feel immediate; larger camera transitions should remain comfortable and interruptible.
- Consistent: use a small set of durations and easing curves.
- Accessible: respect `prefers-reduced-motion`.

## Interaction states
Every interactive component should define:
- Default.
- Hover (pointer devices).
- Focus-visible (keyboard).
- Pressed.
- Selected/active.
- Disabled (when applicable).
- Loading or error (when applicable).

Do not rely on colour alone to communicate selected state.

## Camera transitions
- Move smoothly to a district focus target and look-at target.
- Preserve enough surrounding world context to identify the building.
- Avoid sudden jumps, camera roll, or disorienting spins.
- Keep transitions interruptible by deliberate user input.
- Avoid resetting the user's camera unexpectedly when unrelated UI updates occur.
- HOME should have a predictable return-to-overview transition.
- Auto-rotation must be optional and off by default; pause during user interaction.

## UI motion
- Use subtle opacity and small positional transitions for panels.
- Keep hover effects understated: slight contrast, border, or illumination changes.
- Use a restrained royal-purple active indicator.
- Do not bloom or blur HTML text.
- Avoid animating large layout dimensions if opacity/transform can achieve the same result.

## Audio and environment controls
- Do not autoplay audio without an explicit user action.
- Make sound state visible and accessible.
- Ensure toggles announce their state.
- Quality controls must reflect the actual render quality setting.

## Reduced motion
When `prefers-reduced-motion: reduce` is active:
- Reduce or remove nonessential camera easing and UI transitions.
- Disable auto-rotation by default.
- Preserve all essential interaction functionality.

## Validation
Test pointer, keyboard, and touch interactions. Confirm that every control has visible feedback, no animation blocks navigation, and state remains synchronized between menus, labels, camera, and content panels.
