---
name: zeus-responsive-design
description: Designs and implements responsive layouts for the ZEUS portfolio across desktop, laptop, tablet, and mobile, including navigation, world overlays, panels, and touch interactions. Use when fixing viewport clipping, overflow, mobile drawers, panel sizing, text scaling, or responsive camera/UI composition. Don't use for desktop-only art direction or non-visual backend changes.
---

# ZEUS Responsive Design

## Mission
Make ZEUS feel intentionally designed at every viewport—not like a desktop screen compressed onto a phone.

## Reference viewports
Use these as minimum verification targets unless the project defines additional devices:
- Desktop: 1440 × 900.
- Laptop: 1280 × 800.
- Tablet: 768 × 1024.
- Mobile: 390 × 844.

Also inspect intermediate widths where navigation or panels change layout.

## Desktop behaviour
- Preserve a cinematic island viewport with sufficient space for the model.
- Keep primary navigation readable and unwrapped.
- Use a compact district panel that can collapse.
- Content panels should not hide the selected building unnecessarily.
- Camera framing must account for interface overlays.

## Tablet behaviour
- Reduce persistent chrome.
- Re-evaluate side panel placement and width.
- Prevent navigation collisions.
- Adjust camera framing to the available canvas area.
- Ensure district selection remains obvious and touch-friendly.

## Mobile behaviour
- Use a compact menu or drawer instead of shrinking the full desktop nav.
- Use a bottom sheet or full-screen district content view when appropriate.
- Keep primary text readable; do not reduce font sizes just to fit more content.
- Hide non-selected world labels when they clutter the scene.
- Keep touch targets comfortably sized (prefer approximately 44px minimum for primary controls).
- Provide clear close/back and return-to-overview actions.
- Prevent horizontal overflow, content clipping, and UI overlap.
- Consider a simplified render quality profile, but do not remove core functionality.

## 3D viewport rules
- Calculate responsive camera framing from actual world bounds and viewport aspect ratio.
- Account for header, drawer, and bottom controls when deciding usable canvas area.
- Do not alter GLB scale or world transforms to solve a layout problem.
- Avoid camera targets being hidden behind mobile panels.
- Keep selected districts recognizable at smaller aspect ratios.

## Content rules
- Reflow content into one column when needed.
- Use sensible line lengths and spacing.
- Make long lists scroll inside an intentional panel, not the entire page accidentally.
- Style scrollbars where supported without depending on custom scrollbars for usability.
- Preserve accessible focus and close behaviour.

## Testing workflow
1. Run the application at every reference viewport.
2. Inspect the homepage, district menu, About panel, project panel, Achievement Hall, Research, and Contact.
3. Test touch-like interactions and viewport rotation if available.
4. Check horizontal scroll, sticky header collisions, panel height, keyboard focus, and clipped content.
5. Capture screenshots and fix visible problems before declaring completion.

## Acceptance checklist
- No unintended horizontal scrolling.
- No text cut off or unreadably small.
- No overlapping header, panel, labels, or controls.
- All key destinations remain reachable.
- Mobile interactions are designed for touch.
- The island remains framed and understandable.
