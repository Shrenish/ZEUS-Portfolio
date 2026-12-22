---
name: zeus-visual-qa
description: Performs screenshot-driven visual audits of the ZEUS portfolio, identifies layout and rendering defects, compares before/after states, and verifies fixes across desktop, tablet, and mobile. Use when reviewing screenshots, checking design quality, validating UI implementation, or preparing a visual acceptance report. Don't use as a substitute for unit tests or static code review.
---

# ZEUS Visual QA and Design Acceptance

## Mission
Verify what the browser actually renders. Do not report visual success based only on source code, build output, or a developer's description.

## Required viewports
- Desktop: 1440 × 900.
- Laptop: 1280 × 800.
- Tablet: 768 × 1024.
- Mobile: 390 × 844.

Add intermediate widths when a layout transition is fragile.

## Screenshot review areas
1. Full island overview.
2. World Districts navigation.
3. District labels and building association.
4. Selected district and content panel.
5. About panel.
6. Project panel and four project interactions.
7. Achievement Hall.
8. Research and Contact panels.
9. Settings and camera controls.
10. Mobile overview and mobile content panel.

## Visual defect categories
Record each issue with:
- ID.
- Screen and viewport.
- Severity: Blocker / High / Medium / Low.
- Evidence or screenshot.
- Reproduction steps.
- Root cause when known.
- Recommended fix.
- Verification result.

Check for:
- Text too small or low contrast.
- Overlapping labels and panels.
- Clipped island or buildings.
- Misaligned world labels.
- Inconsistent spacing and typography.
- Excessive purple glow or saturated gradients.
- Repetitive ocean patterns.
- Overexposed or crushed lighting.
- Native-looking scrollbars that clash with the theme.
- Development badges in production.
- Empty placeholders or unavailable actions.
- Broken navigation, modal, or camera states.

## Before/after comparison rules
- Use matching viewport sizes and similar camera positions.
- Capture real browser screenshots after changes.
- Do not use reference images as evidence of implementation quality.
- Do not claim a visual test passed if the browser was not launched or the screenshot was not inspected.
- Distinguish code/build checks from visual verification.

## Acceptance principles
- A visitor can identify the seven districts at overview without zooming excessively.
- Primary UI text is readable at normal viewing size.
- The island is comfortably framed.
- Labels are associated with the correct buildings and do not collide.
- Navigation and controls are visually subordinate but easy to find.
- Content panels are readable and do not obscure essential context.
- Mobile feels intentionally designed, not merely compressed.
- The experience matches NOCTURNE VIOLET art direction.

## Final report
Provide a concise summary, severity-ranked issues, screenshots reviewed, fixes implemented, unresolved defects, and explicit limits of the test environment.
