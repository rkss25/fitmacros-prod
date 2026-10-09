## 2026-10-09 — Actual web capture workspace ownership (supersedes earlier frame fixes)

Desktop and mobile web Camera/Barcode are now hosted as one root-relative overlay under Modernization Preview itself, rather than relying on a separate React Native Web full-window `Modal` portal. `FullScreenCaptureModal` owns web presentation and native full-screen presentation within one shared contract. `resolvePreviewCaptureHostGeometry` in `foundation/modalGeometry.ts` computes the desktop contained frame against the stable viewport and authenticated workspace, while native and phone web remain immersive. The web overlay reuses `usePreviewModalAccessibilityScope` for dialog role, focus trap, trigger restoration, and background isolation; both Photo and Barcode remain consumers of the same camera content and provider.

This replaces the earlier 2026-10-09 claim that changing desktop frame flex rules inside the RNW Modal portal would solve the blank capture. That approach failed the user's actual desktop web check. No other Preview screen or production camera implementation was changed. Browser/PWA/native interactive evidence remains pending.

## 2026-10-09 — Canonical horizontal carousel interaction ownership

Today Hero and Quick Log Top Picks previously duplicated their horizontal scroll/arrow state. Sharing `carouselPaging.ts` functions did not make the carousels behave consistently: Top Picks guessed the scroll range from item counts and its arrows could be disconnected from the real overflow.

`interaction/scroll/usePreviewCarouselNavigation.ts` is now the canonical scroll-offset/viewport/content-size controller, consumed by **both** `HeroCarousel` and `FoodShelfCarousel`. `components/CarouselArrowControls.tsx` is the shared accessible arrow skeleton. The controller measures `onLayout` and `onContentSizeChange`, clamps destinations against actual overflow, and keeps an initial fallback while awaiting measurements. The small `usePreviewCarouselWheel.web.ts` platform adapter supplies optional desktop vertical-wheel-to-horizontal scrolling for Top Picks and releases normal vertical scrolling at the ends. Native uses the default no-DOM variant; native touch paging remains unchanged. The visual presentations stay distinct: Today keeps full-page cards/dots; Top Picks keeps 120px photo cards and the overlaid logging action.

Desktop camera frame ownership is also corrected: immersive presentation alone uses flex; contained web presentation receives explicit dimensions and its own stacking order above the backdrop. These are source corrections, not yet accepted desktop web/browser/device runtime evidence.

# Modernization Preview — cross-platform hardening matrix

Updated: 2026-10-09

## Purpose

M6 verifies that the approved Modernization Preview architecture has explicit source ownership and regression guards for all four supported presentation targets:

- Desktop web
- Mobile web / installed PWA
- iOS
- Android

This matrix is a **source-hardening and test contract**. Source validation does not establish runtime/device acceptance. Browser, installed-PWA, simulator, and physical-device evidence remains separate and must not be relabeled as passed until it is actually run.

## Current shared web viewport correction (2026-10-09)

The new source contracts cover three independent web layout responsibilities and the keyboard failure documented by the user's iPhone screenshots:

- Desktop Camera/Barcode: `FullScreenCaptureModal` presents the same camera controls in a bounded shared modal; native/mobile retains immersive full-screen capture. The actual capture frame owns shade/footer geometry.
- Hero carousel: `HeroCarousel` retains native paging and touch swiping, adds web scroll snapping and accessible desktop previous/next controls and dot navigation, with active page read from scroll position. `foundation/carouselPaging.ts` is the pure index/clamp model.
- Authenticated floating scroll assistant: `AuthenticatedScreenShell` centers its max-width overlay explicitly inside the authenticated workspace rather than leaving a max-width absolute box at the browser edge.
- Keyboard-safe shared modals: `PreviewFocusVisibilityProvider.web.tsx` reveals the active field within the scroll owner first, then invokes the existing `PreviewFocusRevealSurface` for residual movement. Voice's failed typing-only modal shrink is rolled back while recording/transcription/editor behavior is preserved.

These are **source corrections only**. Build/deployment and desktop/mobile web/PWA/iOS/Android interactive evidence must be collected independently. Production components, stores, Firebase, Brain, and billing are unchanged.

## Matrix

| Area | Desktop web | Mobile web / installed PWA | iOS | Android | Source hardening | Runtime evidence |
| --- | --- | --- | --- | --- | --- | --- |
| Responsive authenticated shell | max-width workspace + compact/wide gutters | same shared shell + compact gutter | same shared shell | same shared shell | Guarded | Pending |
| Top/bottom safe areas | zero-inset desktop behavior preserved | Bottom Nav now honors reported PWA bottom inset | SafeArea insets drive top/bottom chrome | SafeArea insets drive top/bottom chrome | Guarded + regression test | Pending |
| Bottom Nav interaction/accessibility | tab role + selected state | same | same | same | Guarded | Pending |
| Modal geometry | shared viewport ratio/clamp | short/landscape clamp | same shared resolver | same shared resolver | Guarded + regression test | Pending |
| Modal dismissal | Escape | Escape / handle | native Back + handle | native Back + handle | Guarded | Pending |
| Camera Photo | web MediaStream path | web MediaStream path | Expo Camera + iOS lenses | Expo Camera | Guarded | Pending |
| Barcode | Expo Camera web scanner callback + shared focus reveal | same + shared safe-visible-rect focus reveal | Expo Camera barcode callbacks + shared focus lift | Expo Camera barcode callbacks + shared focus lift | Guarded | Pending |
| Photo library | Expo Image Picker web system chooser | browser/PWA system chooser | Expo Image Picker native library | Expo Image Picker native library | Guarded | Pending |
| Voice capture | Expo Audio capability + shared viewport model | same + shared visual viewport geometry | Expo Audio native capability + shared viewport model | Expo Audio native capability + shared viewport model | Guarded | Pending |
| Keyboard / viewport | shared Preview viewport model + VisualViewport | same + orientation/split-screen baseline reset | native keyboard events + shared viewport model | native keyboard events + shared viewport model | Guarded | Pending |
| Deep-page back | browser navigation UI | browser navigation UI | hardware BackHandler | hardware BackHandler | Guarded | Pending |
| Accessibility basics | modal semantics, labels, tabs, switches, live region | same | same React Native semantics | same React Native semantics | Guarded | Pending |

## M6 hardening changes

### Shared modal viewport geometry

`src/modernization-preview/foundation/modalGeometry.ts` is now the single pure resolver for modal max/min height inside the current viewport.

Before M6, `ModalComposerShell` clamped its rendered height, but Voice Log calculated keyboard spacing from its larger requested minimum height. On short/landscape mobile viewports those two geometry models could disagree and over-lift the Voice composer.

Both `ModalComposerShell` and `VoiceCaptureComposer` now consume the same resolver. Regression cases cover representative 900px desktop, 844px portrait mobile, 390px landscape mobile, and 180px extreme-short viewports.

### Bottom Nav safe-area ownership

`src/modernization-preview/foundation/crossPlatformLayout.ts` now owns Bottom Nav bottom offset.

Desktop web with a zero safe-area inset keeps the approved 18px gap. Installed PWA/native contexts that report a larger bottom inset use that inset plus the existing 2px breathing room. The same resolved offset drives both physical Bottom Nav placement and authenticated content clearance.

## Post-M6 interaction hardening

### MP-IH2 shared viewport model

Modernization Preview now has one viewport owner under `src/modernization-preview/interaction/viewport/**`. Web keyboard inference requires focused editable context plus VisualViewport occlusion; native keyboard state comes from native keyboard show/hide events. Orientation and split-screen/window changes reset the layout baseline rather than inheriting a maximum-ever height.

### MP-IH3 focused-control visibility

Focused-control reveal now belongs to `src/modernization-preview/interaction/focus/**`.

Web uses the actual focused element, registered scroll owners, the shared safe visible rect, and minimum scroll deltas with active-scroll protection. Native shared scroll ownership is represented by the Preview wrapper around `KeyboardAwareScrollView`. Non-scroll surfaces use the shared focus-lift primitive.

Barcode manual entry no longer owns a feature-specific keyboard inset rule. Its focus-before-typing scenario is source-hardened through the shared focus lift.

These changes remain source hardening only. Browser/device runtime evidence below remains Pending.

### MP-IH4 shared form/modal/page focus ownership

Ordinary input-bearing Preview shells now consume the shared focus-aware scroll owner:

- AuthLoginShell
- AuthenticatedScreenShell
- DeepPageShell
- ModalComposerShell
- OnboardingFrame

FormControl requests the shared reveal contract on focus. Existing consumers therefore inherit focus visibility without adding screen-local keyboard handling.

The authenticated shell preserves its existing section-jump and Bottom Nav scroll behavior through the same cross-platform ScrollView-compatible ref contract.

Specialized Voice composer geometry remains explicitly deferred to MP-IH5 rather than being mixed into this shared-shell migration.

### MP-IH5 specialized assisted-entry hardening

Camera/Barcode presentation now belongs to `components/CameraCaptureShell.tsx` rather than the general modal owner.

Camera/Barcode and Voice use generation-based operation guards so stale async completion cannot update state or navigate after close, unmount or background interruption.

Web Camera capture no longer creates unmanaged object URLs. Picker blob URIs are stabilized and explicitly revoked after successful copy.

Foreground/background policy is explicit on web and native. Camera is suspended while inactive and resumes from existing permission state; Voice invalidates active work, requests recorder cleanup and returns to its ready state.

Voice no longer owns custom keyboard inset/VisualViewport translation. Its text composer uses the shared focus-visibility lift established by MP-IH3.

Runtime/device evidence remains Pending.

### MP-IH6 modal and accessibility hardening

Shared web modal focus behavior now belongs to `interaction/modal/**`: initial focus, Tab/Shift+Tab containment, script-focus containment, background inert/aria-hidden isolation and trigger focus restoration are all owned by the modal scope rather than individual overlays.

Search no longer owns local `autoFocus`; it targets its input through the shared modal initial-focus API.

FormControl now owns web error relationships (`aria-invalid`, `aria-describedby`, `aria-errormessage`) and cross-platform live error announcement. Shared application error states are also announced.

SegmentedControl, QuickFilterRow and RangeSelector consume the shared roving-tab keyboard model for Arrow keys plus Home/End, skipping disabled options.

Reduced-motion ownership remains unchanged.

Runtime/browser/device evidence remains Pending.

## MP-IH7 runtime evidence checkpoint

Current source checkpoint `e38249cbb3755c63602205d9ad6ecb2379a15841` is deployed and READY.

Executed browser evidence on the immediately preceding checkpoint `70446a59a324049254c9973174827daae9c6cd92`:

- `https://fitmacros.app/` HTTP 200 — Passed
- `https://fitmacros.app/modernization` HTTP 200 — Passed
- desktop Chrome-for-Testing 141.0.7390.78 Preview Login render — Passed
- desktop Chrome login-surface console warnings/errors — zero observed
- desktop Chrome login-surface page errors — zero observed

The current IH7 source also explicitly emits web `aria-selected` for Bottom Nav and shared tab/segmented paths, with source regression coverage. A fresh authenticated browser pass against that exact delta remains Pending.

Full evidence and limitations are recorded in `modernization-preview-runtime-validation.md`.

Authenticated desktop interactions, installed-PWA checks, iOS and Android remain Pending.

## Required runtime evidence

M6 source hardening is not the final runtime/device gate. The following evidence remains Pending unless explicitly marked Passed above:

### Desktop web

- Login public chrome vs authenticated Preview navigation
- responsive wide/narrow transitions
- modal Escape dismissal, Tab/Shift+Tab containment, initial focus and trigger restoration
- Search targeted initial focus and keyboard navigation
- FormControl error announcement/relationships with a screen reader
- Segmented/tab Arrow/Home/End keyboard navigation
- camera permission/capture/upload behavior where supported
- Voice permission/record/transcribe lifecycle
- no new console warnings in touched flows

### Mobile web / installed PWA

- iOS Safari and installed-PWA safe-area behavior
- Android Chrome / installed-PWA bottom navigation clearance
- Photo and Barcode camera permissions
- Barcode keyboard opening/closing without guide drift
- Voice typing/keyboard lift in portrait and landscape
- orientation change and viewport restoration
- modal drag/close behavior
- modal focus containment/background isolation with the software keyboard open

### iOS

- safe areas on notched/home-indicator devices
- hardware/software navigation behavior
- Photo camera capture, flash, front/back switch and available lenses
- Barcode scan and manual-entry keyboard
- image library
- Voice microphone permission, recording, cancel/stop/send, background/resume cleanup
- portrait and landscape modal geometry
- VoiceOver modal focus scope, error announcement and segmented-control navigation

### Android

- safe areas/system navigation clearance
- hardware Back behavior for deep pages and overlays
- Photo camera capture/torch/front-back behavior
- Barcode scan and manual-entry keyboard
- image library
- Voice microphone permission and lifecycle
- portrait and landscape modal geometry
- TalkBack modal focus scope, error announcement and segmented-control navigation

## Acceptance rule

The source column may be marked Guarded when the code/tests/validators are present. Runtime evidence stays Pending until the corresponding environment is actually exercised. M7 must preserve this distinction in the final architecture audit.
