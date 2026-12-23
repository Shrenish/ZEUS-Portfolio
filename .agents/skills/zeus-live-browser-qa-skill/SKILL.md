---
name: zeus-live-browser-qa
description: Performs rigorous real-browser end-to-end testing of the ZEUS 3D portfolio, including seven districts, WebGL scene interactions, camera controls, floating panels, micro-interactions, responsive layouts, accessibility, console/network diagnostics, screenshots, regression checks, and release-candidate reporting. Use when asked to browser-test, playtest, QA, stress-test, validate, or rehearse the ZEUS portfolio.
---

# ZEUS Live Browser QA

## Mission

Perform a rigorous, evidence-based test of the **running ZEUS website in an actual browser**. Treat it as a live interactive 3D application, not merely a Next.js source tree. Validate the visitor journey, all seven districts, real pointer/touch/keyboard interactions, responsive layouts, browser console, failed network requests, screenshots, and release readiness.

A passing build, passing unit tests, source-code inspection, or a screenshot of the initial page is **not** proof that the complete portfolio works.

## Non-negotiable project protection

Before testing:

1. Run `git branch --show-current` and `git status --short`.
2. Record the current branch and any pre-existing working-tree changes.
3. Do not switch branches, checkout another branch, merge, rebase, reset, clean, stash, commit, push, or discard user changes.
4. Do not modify `main`.
5. Do not alter, regenerate, replace, compress, recolour, rename, or delete approved production GLBs.
6. Do not change the 3D island/building geometry, model transforms, world-space positions, orientations, district anchors, hotspots, or camera architecture as part of QA.
7. Do not invent portfolio information or silently rewrite source-of-truth content.
8. Do not expose secrets or print credentials in reports.

The approved GLBs that must remain unchanged are:

- `public/models/zeus/island-base.glb`
- `public/models/zeus/district-01-central.glb`
- `public/models/zeus/district-02-projects.glb`
- `public/models/zeus/district-03-workshop.glb`
- `public/models/zeus/district-04-career.glb`
- `public/models/zeus/district-05-achievements.glb`
- `public/models/zeus/district-06-observatory.glb`
- `public/models/zeus/district-07-contact.glb`
- `public/models/zeus/props-amenities.glb`

Use `src/data/zeus-world.ts` as the portfolio content source of truth. AURA must not be described as a diagnostic or clinically validated system. Do not expose a phone number.

## Required browser strategy

### 1. Detect browser capability first

Use the strongest available live browser option in this order:

1. Antigravity built-in browser agent / browser subagent.
2. Antigravity `/browser` backed by Chrome DevTools, where available.
3. An existing project browser automation setup such as Playwright or Cypress.
4. Manual browser testing with the user only if none of the above can be controlled by the agent.

For Antigravity, explicitly delegate visual and interactive checks to the `browser` subagent. In a supported session, invoke `/browser` or ask the main agent to start a browser subagent. The browser must open the actual local app URL, not a static source file or mockup.

Before starting, verify the installed Antigravity surface/version and browser backend if visible in settings. Built-in browser availability can vary by app version, account type, workspace mode, and rollout. If unavailable, explain the exact limitation and try the documented Chrome `/browser` route if available. Do not spend the whole task repeatedly attempting an unavailable backend.

If the live browser cannot be controlled at all, stop claiming live QA. Run only the checks that are genuinely available, clearly mark browser-dependent checks `BLOCKED` or `NOT TESTED`, and explain what the user needs to enable. Never fabricate a browser session, screenshot, console result, responsive result, or test outcome.

### 2. Start the actual application

- Inspect `package.json` and identify the correct package manager and scripts.
- Prefer a production build and production preview for release-candidate validation; also use development mode when diagnosing hot-reload or local-only issues.
- Start the app with the project's existing scripts. Keep the server process alive while the browser tests run.
- Identify the exact local URL and wait for the server to become responsive before opening it.
- Do not assume port `3000`; detect the actual port from startup output.
- Do not kill unrelated processes or existing user servers. If the required port is occupied, identify the process and choose another safe port if supported.
- Do not access production accounts or submit real-world forms. Use safe local test interactions.

### 3. Browser evidence requirements

For each major browser test, capture or record:

- Browser/backend and version where available.
- URL and viewport dimensions.
- Steps performed.
- Expected result.
- Actual result.
- PASS / FAIL / BLOCKED / NOT TESTED.
- Screenshot or recording reference for visual claims when supported.
- Console errors and warnings relevant to the app.
- Failed network requests and their status/reason when visible.

Screenshots must be captured from the live browser. Save them as Antigravity artifacts or into a dedicated QA output folder if the environment allows. Do not save screenshots over user assets. Use descriptive names, e.g. `01-initial-desktop.png`, `02-central-district.png`, `03-project-district.png`, `mobile-390x844-contact.png`.

A screenshot proves only what is visible in that image. It does not prove a button works, a link destination is correct, or a complete flow passes.

## Testing modes

- **Audit mode (default):** inspect and test; do not modify application source files. Report defects with reproduction steps.
- **Fix-and-retest mode:** only when the user explicitly asks to fix issues. Make the smallest safe changes, preserve all project constraints, add/update regression tests where practical, and rerun the affected live-browser tests plus relevant project checks.

Do not silently move from audit mode into implementation mode.

## ZEUS test coverage

Use the detailed matrix in `references/zeus-test-matrix.md`. At minimum, test the following in the live browser.

### A. First load and world readiness

- Fresh browser session and direct navigation to the app URL.
- Loading state and readiness transition.
- 3D canvas/WebGL scene is visible and usable.
- Island base, all seven district GLBs, and amenities/props load.
- No blank world, missing model, broken texture, persistent loading overlay, or fatal runtime error.
- Refresh during loading and after the world is ready.

### B. Every district, individually

1. ZEUS Central — About / identity / education.
2. Project District — project list and case studies.
3. Technology Workshop — skill categories.
4. Career Avenue — internships and education chronology.
5. Achievement Hall — awards, hackathons, certifications.
6. Research Observatory — publication and DOI.
7. Contact Port — email, GitHub, LinkedIn, and resume access where exposed.

For each district: discover it, hover it, select it, open its panel, inspect content, scroll if applicable, close it, reopen it, switch to another district, and verify that no stale content or stuck overlay remains. Check links and actions that are part of the visible workflow.

### C. Spatial and camera interactions

Test actual pointer actions in the rendered 3D scene:

- Hover each interactive building/hotspot.
- Select each district.
- Orbit horizontally and vertically.
- Zoom toward minimum and maximum limits.
- Reset the camera.
- Toggle auto-rotation if present.
- Manually move while auto-rotation is active.
- Resize while camera movement is active.
- Interact with panels without accidentally dragging the world.
- Rapidly alternate between camera actions and district selection.

Verify the camera does not become stuck, snap unexpectedly, lose bounds, or select a building accidentally during drag. Do not infer camera success from code inspection alone.

### D. Micro-interactions and interface

Test the actual rendered behaviour of:

- Idle translucent panel/background state.
- Hover-to-opaque state.
- Text/icon contrast while translucent.
- Nested-control cursor movement without flicker.
- Persistent selected district state.
- Touch-equivalent interaction where hover is unavailable.
- Tooltips and their delay.
- Panel open/close transitions.
- Buttons, icon buttons, toggles, sliders, settings, zoom, reset, and auto-rotation.
- Copy feedback and external-link indicators where implemented.
- Toasts or error feedback where implemented.
- Audio toggle and audio behaviour across district changes.

Check for duplicate click handling, animation overlap, invisible overlays intercepting clicks, controls that appear active but do nothing, and state that gets out of sync.

### E. Responsive browser testing

Test these exact viewport sizes when the selected browser backend supports viewport resizing:

- 1440 × 900
- 1280 × 800
- 768 × 1024
- 390 × 844
- 360 × 800

At each size, inspect the actual world framing, district navigation, panels, HUD, text, scrolling, buttons, safe spacing, clipping, horizontal overflow, and touch usability. Also test portrait/landscape change where possible.

If the browser backend cannot change the viewport, use an existing browser automation harness that can do so. If neither is available, mark those sizes `BLOCKED`; do not call CSS inspection a responsive browser test.

On touch emulation, use taps rather than hover. Verify no essential action depends on hover. Check camera drag versus button taps and panel dismissal.

### F. Keyboard and accessibility

Use actual keyboard actions:

- Tab and Shift+Tab through controls.
- Enter and Space to activate controls.
- Escape to dismiss eligible panels/popovers.
- Confirm visible focus styles.
- Confirm focus is not trapped or lost behind closed panels.
- Test reduced-motion preference if the browser can emulate it.
- Verify labels and visible contrast, including translucent states.

Use an automated accessibility tool if already installed, but also conduct manual keyboard checks. Do not claim full WCAG compliance from a single scan.

### G. Links, assets, and content integrity

- Check each visible important link's destination and behaviour.
- Verify resume PDF opens/downloads as intended.
- Verify contact actions point to the intended email/profile destinations.
- Verify local images, fonts, audio, and model assets load successfully.
- Check for 404s, failed requests, mixed-content errors, and unexpected third-party requests.
- Cross-check displayed portfolio facts against `src/data/zeus-world.ts` and the approved user-provided content. Do not invent missing data.
- Confirm no private phone number is exposed.

### H. Failure and stress sequences

Attempt safe adverse sequences:

- Rapidly open/close panels.
- Quickly select multiple districts.
- Refresh during world loading.
- Resize while panels/camera are active.
- Rapid zoom/reset/orbit sequences.
- Repeated audio ON/OFF.
- Interact before the 3D world is fully ready.
- Use browser back/forward and refresh.
- Disconnect/reconnect network only if safe and supported.
- Return from an external tab/link.

Look for JavaScript errors, rejected promises, frozen UI, stale district state, duplicate audio, lost event handlers, broken camera state, and blank panels.

### I. Performance observations

Observe actual app behaviour during initial load, prolonged exploration, rapid district switching, and mobile-sized rendering. Record only measurements actually obtained. Separate standard page metrics from WebGL frame-rate observations. Do not fabricate FPS, Lighthouse scores, timings, or memory values.

## Test execution protocol

1. Establish Git safety baseline.
2. Identify app scripts and source of truth.
3. Detect browser backend and capability.
4. Start actual app and verify local URL.
5. Open the app in the live browser.
6. Capture initial desktop screenshot and inspect console/network.
7. Test all seven districts sequentially.
8. Test camera and WebGL interactions.
9. Test micro-interactions.
10. Test desktop/tablet/mobile viewports.
11. Test keyboard and reduced motion.
12. Perform stress sequences.
13. Revisit every failure once to confirm reproducibility.
14. In audit mode, stop without modifying application files.
15. If fix-and-retest was explicitly requested, fix only safe confirmed defects and repeat affected browser checks.
16. Run existing project verification commands (`npm test`, `npm run lint`, `npx tsc --noEmit`, `npm run build`) when present. Do not report missing scripts as passes.
17. Perform one complete fresh-session demonstration rehearsal after fixes.
18. Produce the final report.

Do not test every viewport on every district if that is impractical; instead, test all seven districts at desktop and test representative, high-risk panels and navigation at each responsive viewport. Clearly describe the coverage chosen. All seven district launch/open/close flows must be tested at least once in the live browser.

## Severity model

- **P0 Critical:** app cannot load; world does not render; all/most navigation is unusable; severe data exposure/security issue.
- **P1 High:** a district cannot be reached or opened; primary contact/resume route is broken; a critical camera or mobile interaction fails; severe runtime/performance problem.
- **P2 Medium:** significant UI/interaction/accessibility/responsive defect with a workaround.
- **P3 Low:** minor visual inconsistency or polish issue without a meaningful workflow impact.

## Release verdict

Choose exactly one:

- **READY FOR DEMONSTRATION:** all seven district journeys and critical interactions were verified in a live browser; no unresolved P0/P1; essential desktop and mobile paths tested; evidence captured.
- **READY WITH KNOWN LIMITATIONS:** core user journeys work, but documented non-critical issues or clearly disclosed untested environments remain.
- **NOT READY:** any P0/P1 remains, critical journey fails, or actual browser validation is materially blocked.
- **BROWSER QA BLOCKED:** the agent could not control a live browser. This is not a pass and must not be represented as ready.

A build pass alone must never produce a READY verdict.

## Required final report

Use the template in `references/final-report-template.md`. Include:

- Verdict and date/time.
- Current Git branch and working-tree state.
- Browser backend, browser version, local app URL, and tested viewports.
- PASS / FAIL / BLOCKED / NOT TESTED for each coverage area.
- Seven-district results.
- Camera/WebGL interaction results.
- Micro-interaction results.
- Responsive and keyboard results.
- Console errors and network failures.
- Performance observations with measurement method.
- Screenshots/artifact references.
- Defect register with severity and reproduction steps.
- Commands run and exact results.
- Files modified (must be none in audit mode).
- Untested areas and reasons.
- What is required before public demonstration.

Never claim that a browser ran if it did not. Never claim a viewport was tested if it was not. Never fabricate screenshots, logs, measurements, or a passing result.
