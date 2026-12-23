# ZEUS Live Browser Test Matrix

Use this as a detailed working checklist. Record one result per test with status, evidence, and notes.

## 1. Startup and initial render

| ID | Test | Expected |
|---|---|---|
| BOOT-01 | Fresh direct load | App renders and loading state resolves |
| BOOT-02 | WebGL scene | Island and scene become visible and interactive |
| BOOT-03 | Model requests | All approved GLBs return successfully |
| BOOT-04 | Font/image/audio requests | Referenced assets load; failures are explained |
| BOOT-05 | Refresh during load | App recovers without stuck state |
| BOOT-06 | Refresh after ready | World returns to a usable state |
| BOOT-07 | Console | No unexplained app errors or unhandled rejections |

## 2. District journeys

Repeat each row for all seven districts.

| ID | Action | Expected |
|---|---|---|
| DIST-01 | Discover district in world/navigation | District identity is understandable |
| DIST-02 | Hover building/navigation item | Correct highlight/label appears |
| DIST-03 | Select district | Correct district becomes selected |
| DIST-04 | Open information panel | Correct panel/content appears |
| DIST-05 | Read and scroll content | Content is readable; scroll works if needed |
| DIST-06 | Close panel | Panel closes; world remains usable |
| DIST-07 | Reopen same district | No duplicate/stale content |
| DIST-08 | Switch to another district | Previous state clears correctly |
| DIST-09 | Click visible links/actions | Correct destination/action |

District list:
- ZEUS Central — About / identity / education.
- Project District — CONVOX, AURA, SPAM MANAGER, SCIENTIFIC CALCULATOR, and any other actual source entries.
- Technology Workshop — skill categories.
- Career Avenue — internships and education chronology.
- Achievement Hall — awards, hackathons, certifications.
- Research Observatory — publication metadata and DOI.
- Contact Port — email, GitHub, LinkedIn, resume if exposed.

## 3. Camera and 3D scene

| ID | Test | Expected |
|---|---|---|
| CAM-01 | Horizontal orbit | Smooth controlled orbit |
| CAM-02 | Vertical orbit | Respects configured limits |
| CAM-03 | Zoom in/out | Respects min/max bounds |
| CAM-04 | Reset | Returns to intended default view |
| CAM-05 | Auto-rotation toggle | State matches actual movement |
| CAM-06 | Manual movement during auto-rotation | No jarring or stuck state |
| CAM-07 | Drag near hotspot | Does not accidentally select district |
| CAM-08 | Click hotspot | Selects intended district |
| CAM-09 | Resize during camera action | Camera adapts without corruption |
| CAM-10 | Rapid input sequence | No camera lock/jump or unresponsive state |

## 4. Translucency and micro-interactions

| ID | Test | Expected |
|---|---|---|
| UX-01 | Cursor outside eligible panel | Background becomes subtly translucent |
| UX-02 | Hover panel | Background becomes more opaque |
| UX-03 | Text in both states | Remains readable |
| UX-04 | Move across nested controls | No flicker or premature collapse |
| UX-05 | Keyboard focus | Panel remains visible and focused control clear |
| UX-06 | Touch interaction | No essential hover-only behaviour |
| UX-07 | Tooltip delay | Appears after intentional hover, not instantly |
| UX-08 | Panel open/close | Smooth; no stale overlay |
| UX-09 | Buttons/toggles | State and visual feedback match |
| UX-10 | Copy/toast | Correct result and non-blocking feedback |
| UX-11 | Audio | User-controlled; no unexpected restart/duplication |
| UX-12 | Rapid interaction | No double actions or stuck visual state |

## 5. Responsive viewports

| ID | Viewport | Checks |
|---|---|---|
| RESP-01 | 1440 × 900 | World framing, panels, HUD, navigation |
| RESP-02 | 1280 × 800 | No overlap/clipping; controls accessible |
| RESP-03 | 768 × 1024 | Tablet layout and scroll behaviour |
| RESP-04 | 390 × 844 | Mobile layout, tap, camera, panels |
| RESP-05 | 360 × 800 | Narrow mobile overflow and hit targets |
| RESP-06 | Portrait to landscape | Layout and camera recover |

## 6. Accessibility and keyboard

| ID | Test | Expected |
|---|---|---|
| A11Y-01 | Tab / Shift+Tab | Logical focus order |
| A11Y-02 | Enter / Space | Controls activate correctly |
| A11Y-03 | Escape | Eligible panel/popover closes |
| A11Y-04 | Focus visibility | Focus ring/indicator visible |
| A11Y-05 | Focus after close | Focus does not disappear unexpectedly |
| A11Y-06 | Reduced motion | Decorative movement reduced; function retained |
| A11Y-07 | Accessible labels | Controls have meaningful names |
| A11Y-08 | Contrast | Text readable in translucent and active states |

## 7. Stress / edge conditions

| ID | Test | Expected |
|---|---|---|
| EDGE-01 | Rapid panel open/close | No broken transition or stuck overlay |
| EDGE-02 | Rapid district switching | Correct final selection and panel |
| EDGE-03 | Resize while panel open | Panel remains usable |
| EDGE-04 | Audio toggle repeatedly | Single correct playback state |
| EDGE-05 | Interact before world ready | Safely disabled or handled |
| EDGE-06 | Browser back/forward | No crash or broken route state |
| EDGE-07 | Network interruption where safe | Graceful failure/recovery |
| EDGE-08 | Return from external link | ZEUS remains usable |

## 8. Release commands

Run only if scripts are available; record unavailable scripts honestly.

- `npm test`
- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`
