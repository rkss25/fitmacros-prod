## 2026-10-13 — Voice bounded Description and permanent composer actions

Voice Log keeps the existing neutral 96px microphone with its true external breathing edge glow and recorder-origin dBFS history. The microphone remains present in all phases; tapping while ready starts capture and tapping again while listening stops and transcribes. Other operation phases disable the mic.

The canonical two-to-four-row multiline FormControl has floating label Description and contextual focused-state placeholder “Describe what you ate...”. An accessible inline maximize/minimize icon in the field’s upper-right toggles only between two and four rows; overflow remains scrollable. The previous dynamic height measurement and large writer were removed. The canonical ModalComposerShell footer always renders Cancel and Continue. Continue is disabled until the processing phase is ready and meaningful text is available; Cancel during recording discards that take and returns to ready, otherwise closes and cleans up.

The modal keeps one viewport-bounded fixed height requested at 414–446px rather than resizing per transcription phase. Its native/web focus-scroll owner, keyboard mechanics, recording cleanup, Preview-only transcript fixture and final assisted draft handoff are unchanged. iPhone/browser/native runtime and the existing Barcode/Voice keyboard evidence gate remain pending.

## 2026-10-12 — Voice exterior edge-glow corrective after device screenshot

The next real iPhone review showed that the prior breathing `MaterialFill` had made the microphone into an opaque mint disc with insufficient glyph contrast. The canonical Voice composer now has a single neutral `Pressable` face containing a neutral-color microphone glyph, backed by a non-interactive translucent `react-native-svg` radial gradient. The SVG deliberately has a transparent center and an outward-fading accent ring beginning near the button perimeter. Its `Animated.View` lives **behind**, not inside, the button and changes opacity/scale slowly while respecting `usePreviewMotion().reducedMotion`. It cannot paint over the icon and is not the genuine audio meter. The one mic size and location remain stable across all voice phases; active operations disable taps.

The modal remains the canonical handle-only shared `ModalComposerShell` with fixedHeight and canonical keyboard/focus scroll. To accommodate the 4-row editing and Cancel/Continue controls in the review phase, its stable bounded height requests 480–512px subject to shared viewport maximum; additional content stays scrollable rather than changing outer dimensions. The actual audio dBFS history, provider/cancel/operation lifecycles, mock Preview transcription, editable single composer, transparent outlined field label and existing Add Food handoff remain untouched. Runtime iPhone/Android/web/PWA visual acceptance and the deferred keyboard issue remain open pending device verification.

## 2026-10-12 — Stable Voice composer and breathing accent corrective

The user's actual iPhone ready/starting screenshots showed that the Voice modal still fluctuated in size and the microphone disappeared when starting. The latest Voice presentation remedies **both root causes**: a single microphone Pressable stays mounted across ready/starting/recording/transcribing/processing while its disabled state prevents busy taps; phase-specific title and detail replace the former `Tap to speak` / `Describe your meal naturally` copy. A permanent 40px gauge/progress slot displays authentic recorder-origin microphone levels during recording, activity feedback during busy states, and no invented levels while idle. A reduced-motion-aware MaterialFill overlay creates a decorative breathing accent on the *mic button itself*. It is never used to simulate sound measurements.

Voice no longer renders the large `InsetSurface` or a separate `micHalo`. The canonical `ModalComposerShell` has an optional `fixedHeight` constraint, clamped to its viewport maximum, which Voice consumes using its one baseline-derived `voiceModalMinHeight`. State-driven content or multiline expansion scrolls inside `PreviewFocusScrollView` rather than altering the sheet's exterior dimensions. This is a generally reusable, opt-in shared modal layout capability, with no Voice-local keyboard lifts. All other modal consumers retain unchanged default geometry.

The text input now consumes the canonical `FormControl` rather than directly consuming `PreviewTextInput`; there is no parallel floating-label owner. `FormControl.centerEmptyLabel` is an optional general variant derived from measured input height. The empty `or type here...` label sits at the vertical center, then animates into the existing transparent upper-left outline notch on focus or nonempty value. The old Voice send-arrow is removed, leaving explicit Cancel/Continue after review; controlled multiline text and the existing shared focus owner remain intact.

Preserved: capture permission, cancellation, background interruption cleanup, operation guards, genuine expo-audio level history, Preview's deterministic simulated transcription, editable post-stop review and the existing assisted-entry → Add Food handoff. Not established: actual iPhone/browser/Android device stability or keyboard acceptance. The earlier Barcode/Voice keyboard issue remains OPEN / DEFERRED pending device evidence.

## 2026-10-11 — Compact Voice Log visual corrective, superseding tall canvas

The actual iPhone Voice Log ready-state screenshot showed an almost empty modal with its microphone isolated centrally and its typing pill stranded at the bottom. In the previous Voice-specific presentation, `requestedVoiceModalMinHeight` requested 440–560px and `contentFill` plus flex-filled children stretched an otherwise small recorder experience. This is a presentation geometry problem, not a need for a new modal, input, recording provider, or keyboard-offset owner.

The approved corrective keeps `ModalComposerShell` (title empty, no X, shared draggable handle, shared focus-aware scrolling), but bounds Voice's stable minimum to approximately 300–360px and removes the fill/stretch request. A single `InsetSurface` now owns the neutral microphone panel with nested halo/disc, gentle instruction copy, true recorder-driven audio-level history and timer while listening, compact microphone during text review, and neutral busy states. The `Type here` pill follows immediately after the panel in normal layout. The same `PreviewTextInput` expands for the transcript with existing maximize, re-record, Cancel and Continue functionality. There is no extra Voice modal or duplicated text/input-focus owner.

Existing recorder permissions, real metering, stop → mocked Preview transcription → editable text → existing simulated assisted-draft → Add Food workflow, cancel/cleanup, operation guard and background handling were not changed. The 2026-10-09 focus-stability correction remains structurally intact (stable small minimum, unchanged shared `PreviewFocusScrollView`, no Voice-local keyboard translation), but runtime acceptance is needed on iPhone/mobile browser and native targets before claiming keyboard success. The earlier historical tall-canvas rule is superseded by this approved compact geometry, not by a claim that the iOS keyboard defect is resolved.

## 2026-10-11 — Voice Log presentation and genuine microphone metering

Voice Log remains under the one shared `ModalComposerShell`, using `showHandle` and `showCloseButton={false}` with no visible title or extra dismiss button. Its existing stable modal min-height and shared `PreviewFocusScrollView` focus ownership remain untouched because device keyboard acceptance is still open.

`VoiceCaptureComposer` now renders a neutral, large microphone stage, a live recording status/timer, and a 28-bar history of successive real microphone samples. The provider already enables `isMeteringEnabled: true` and supplies `recorderState.metering` at approximately 100ms intervals. `foundation/audioLevelHistory.ts` normalizes valid dBFS samples and shifts only those samples through a bounded history. There is no synthesized sine-envelope or fake speech-activity output. In the absence of metering support, the gauge stays inactive and exposes a corresponding message.

Recording Cancel discards the current take; Stop invokes the already present Preview transcription seam. The resulting text appears in the **same** `PreviewTextInput` editor, where it can be edited, expanded, re-recorded or sent forward using Continue. The editor starts as a compact `Type here` pill and expands to roughly four rows when focused or filled. Continue calls the existing `processPreviewAssistedEntry` seam; structured food review continues in the existing Add Food modal. No second modal or independent input focus/keyboard owner was introduced.

Important evidence boundary: microphone metering samples are real from `expo-audio`, but `transcribePreviewVoiceRecording` remains the existing deterministic Preview-only mock. Device metering compatibility, iOS/PWA keyboard behavior and actual visual acceptance are not yet established. The previous iPhone Barcode/Voice keyboard defect remains OPEN / DEFERRED.

## 2026-10-09 — Camera web-root modal correction (supersedes the portal-based desktop frame fixes)

The 2026-10-09 desktop Photo/Barcode report showed the scrim but **no visible camera controls** after two frame-only corrections. The source still used React Native Web's browser-wide transparent `Modal` portal to host the capture interface. Fixing a flex basis inside that separate portal did not ensure the camera was mounted in the app's workable viewport.

`FullScreenCaptureModal` now gives **web** capture a single inline, root-relative overlay under `PreviewOverlayHost` (which is already mounted in `PreviewRoot`). The overlay has explicit absolute positioning, high stacking order, backdrop dismissal, and the existing shared modal accessibility/focus isolation. Its desktop dialog size is derived by `foundation/modalGeometry.ts` from the stable viewport and authenticated workspace width, capped at 640×820 with 24px gutters. This means only the actual camera interface is bounded; the normal modal backdrop can still dim the underlying Preview. Mobile web/PWA retains the immersive camera area within the same root-relative web host, and native iOS/Android retains the existing full-screen native `Modal`.

Photo and Barcode still consume the **same** `CameraCaptureShell`, permission/preview provider, lens/flash/zoom handling, barcode manual input, processing, and close behavior. No camera capability, page, or second feature implementation was created. The old web `transparent={contained}` / conditional `presentationStyle` portal path is retired.

Source and viewport-geometry tests verify mounting ownership and dimension constraints. Actual desktop browser camera rendering, permissions, photo capture, barcode scanning, mobile PWA behavior, and native-device behavior require runtime verification; source assertions do not establish acceptance.

## 2026-10-09 — Desktop capture regression: fixed-frame flex ownership

The previous desktop capture wrapper could open the scrim while collapsing its frame. Its shared root kept `flex: 1` (zero flex basis) while the contained variant set only `flexGrow: 0` and `flexShrink: 0`. Height props alone do not reliably restore a zero-basis flex item. `FullScreenCaptureModal` now assigns flex sizing **only** to the immersive branch; the contained branch owns explicit width/height and `flexBasis: 'auto'`, with a foreground stacking layer above the backdrop. The Photo and Barcode camera internals, provider lifecycle, and native/mobile immersive experience remain untouched.

The verified source-level acceptance includes a dedicated regression guard for removing `root: { flex: 1 }`. Actual desktop browser camera rendering, permission, Barcode scanning and Photo capture require fresh runtime evidence and must not be relabeled passed.

# Modernization Preview — MP-IH5 Camera, Barcode and Voice hardening

> Historical phase record; the previous focus-lift references below were superseded by the 2026-10-08 shared keyboard-safe containment correction. MP-IH6 later completed the shared modal focus trap, trigger restoration, initial-focus policy, background isolation and shared accessibility semantics documented in `modernization-preview-modal-accessibility-hardening.md`.

Updated: 2026-10-09

Source baseline entering phase: ec31bb675af453cecf00e7bd2f70ecf407ad989f

## Desktop web capture containment correction (2026-10-09)

`FullScreenCaptureModal` is the **single** Photo and Barcode capture presentation owner. It now retains edge-to-edge/full-screen presentation on iOS, Android, and mobile web/PWA, while desktop web (at a 768px minimum baseline width **and** 500px baseline height, to keep landscape phones immersive) presents the exact same `CameraCaptureShell` content inside a centered, bounded dark capture dialog with a dimmed backdrop. The desktop frame is capped at 640px wide and 820px high with viewport gutters, and may be dismissed with its existing close button or backdrop. No second Camera/Barcode feature UI was created.

`CameraCaptureShell` now derives its shade and footer geometry from the *rendered capture frame* in contained mode rather than from browser-wide baseline height. Native/mobile Barcode continues its approved immersive baseline/reveal flow; permission handling, zoom, capture, scanning, and lifecycle remain unchanged. This is source-only completion; browser and camera-device acceptance remains pending.

## Result

MP-IH5 hardens the specialized assisted-entry surfaces that remain outside ordinary form scrolling:

- Photo Camera
- Barcode Camera/manual entry
- Voice capture/transcription/text composer

The phase preserves approved presentation and Preview-only assisted-entry behavior. It does not introduce production scanner, speech-to-text, Firebase, auth, billing, Brain or domain dependencies.

## Camera / Barcode presentation ownership

Camera and Barcode presentation no longer lives inside `components/Overlays.tsx`.

The dedicated owner is:

`src/modernization-preview/components/CameraCaptureShell.tsx`

`Overlays.tsx` remains the shared modal/composer owner.

`PreviewOverlayHost` routes Camera overlays directly to `CameraCaptureShell`.

This removes camera-specific provider imports, lifecycle state and roughly the camera-only style surface from the general modal owner without changing the approved camera presentation.

## Async operation guard

Camera/Barcode and Voice now use the Preview-local operation guard:

`interaction/lifecycle/usePreviewOperationGuard.ts`

Every new specialized async operation receives a generation ID.

Closing, unmounting or background interruption invalidates the current generation.

After awaited work, state updates and `onComplete` callbacks are allowed only when that generation is still current.

This protects:

- photo capture -> assisted processing
- photo-library selection -> assisted processing
- barcode backdrop -> lookup simulation
- barcode lookup completion
- microphone permission/start
- recording stop -> transcription
- Voice text assisted processing

The Preview simulator promises themselves are not force-cancelled; stale completion is ignored safely.

## Foreground/background policy

Cross-platform app activity is owned under:

- `interaction/lifecycle/usePreviewAppActivity.web.ts`
- `interaction/lifecycle/usePreviewAppActivity.native.ts`

Web uses document visibility/page lifecycle signals.

Native uses React Native `AppState`.

### Camera

When Camera/Barcode leaves the foreground:

- the active operation is invalidated
- camera readiness is reset
- processing/busy state is released
- scan lock is released
- flash/torch state is reset
- the camera preview is not rendered while inactive

On return, the platform Camera component mounts again under the existing permission state.

If processing was interrupted, the existing surface reports that capture was paused and the user can retry.

### Voice

When Voice leaves the foreground:

- the active operation is invalidated
- start/record/transcribe/process work cannot complete into the UI
- recorder cleanup is requested
- focused typing state is released
- phase returns to ready
- an interruption message is shown when active work was interrupted

The existing text is preserved.

## Web media URI ownership

Preview-generated web Camera photos no longer use `URL.createObjectURL`.

Captured Files are converted to data URLs inside the Preview Camera support layer before leaving the capability.

For browser photo-library results, a returned temporary `blob:` URI is copied to a stable data URL when possible and then explicitly released with `URL.revokeObjectURL`.

If stabilization fails, the original picker URI is left untouched rather than revoking a URI that is still required.

## Native Camera stale capability guard

Native iOS lens discovery is asynchronous.

The native Camera component now tracks mount state and a capability generation. A lens-discovery result is ignored if the component has unmounted or a newer capability request superseded it.

## Voice focus ownership

Voice no longer calculates:

- a custom keyboard inset translation
- a custom VisualViewport top compensation

The Voice composer delegates focused-control visibility to the shared `ModalComposerShell` / `PreviewFocusScrollView` owner while its text input is focused.

The modal keeps its natural baseline geometry. Its scroll owner measures/reveals the active field without restoring the retired Voice-specific keyboard translation or `PreviewFocusVisibilityLift`.

## Shared modal dismissal

The existing Escape/native-Back dismissal behavior was moved to:

`interaction/modal/usePreviewOverlayDismiss.ts`

Both the generic modal owner and specialized Camera owner consume this one dismiss hook.

This is only ownership extraction. Full modal focus trap, initial-focus and focus-restoration work remains MP-IH6.

## Deliberately unchanged

MP-IH5 does not change:

- Camera or Barcode visual design
- Voice visual design
- camera permissions product policy
- Expo Camera / Expo Image Picker / Expo Audio provider choice
- Preview assisted-entry mock results
- production runtime or production platform implementations
- business/domain state

## Acceptance

MP-IH5 source acceptance requires:

- Camera/Barcode presentation outside Overlays.tsx
- stale Camera/Barcode async completion blocked
- stale Voice async completion blocked
- background/interruption policy explicit for Camera and Voice
- no generated web Camera object URLs
- temporary picker blob URL release after successful stabilization
- stale native Camera lens discovery blocked
- Voice custom keyboard translation removed
- Voice uses shared focus visibility lift
- Escape/native Back dismissal remains shared
- no production implementation coupling introduced

Runtime/browser/device evidence remains Pending.
