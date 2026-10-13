## 2026-10-13 — Stable Voice editor without new keyboard behavior

Voice continues consuming the same ModalComposerShell fixed-height and PreviewFocusScrollView ownership while switching to a true two-row FormControl editor, with a field-local button expanding to four rows only. Its scrollable multiline input owns overflow; the modal's persistent footer keeps Cancel/Continue outside the focus-scrolling content. The modal's compact 414–446px requested height is stable across ready, recording, transcription, and review. No screen-local keyboard lift or parallel focus state owner was introduced.

The historical iPhone Barcode/Voice focus-visibility issue is still OPEN / DEFERRED until real browser/device evidence is collected.

## 2026-10-12 — Voice stable fixed modal and shared outlined input adoption

The modal root still owns the keyboard baseline, focus-aware scrolling, handle-only dismissal and residual reveal. Added a reusable opt-in `fixedHeight` property to the canonical `ModalComposerShell`, with height bounded to the viewport geometry. Voice passes its unchanged baseline-derived constant for both `minHeight` and `fixedHeight`, so entering starting, recording, transcription or review will not resize the outside surface. Text overflow remains inside the shared scroll owner rather than spawning a second keyboard-offset model.

Voice now consumes `FormControl` with the reusable `centerEmptyLabel` variant. Its onFocus/onBlur callbacks still update `textFocused` through the already-owned `PreviewTextInput` / `usePreviewInputFocus` path; the Voice component no longer owns a parallel input animation or keyboard calculation. The form label starts centered in the empty multiline field and animates onto its shared outlined notch when focused or filled.

Device evidence is pending and the previously known iPhone Barcode/Voice keyboard issue is still OPEN / DEFERRED. The stable outer geometry is a source property, not a claim that all iOS browser focus/keyboard paths have passed.

## 2026-10-11 — Approved compact Voice layout, no new focus mechanics

The previous 440–560px Voice-only minimum and `contentFill` request created excessive empty space in the actual iPhone ready-state screenshot. The current Voice component keeps its *stable* shared-modal minimum, but reduces the Voice-specific requested range to 300–360px and lets its inset microphone panel and nearby existing text composer size naturally. This supersedes the earlier historical tall-canvas layout choice without restoring the failed typing-only per-focus min-height switch. The modal continues consuming `PreviewFocusScrollView` and the shared mobile focus/viewport handling unchanged; no local keyboard lift, arbitrary keyboard offset, custom focus pan, new Modal instance, or production implementation was introduced.

Whether the revised, smaller stable surface prevents input occlusion with the real iOS keyboard is **not yet verified**. The existing Barcode/Voice keyboard issue remains open/deferred until device/browser evidence is collected.

## 2026-10-09 — Shared web focused-field scroll capacity, following production

The earlier web focus strategy could ask `ScrollView.scrollBy` to move farther than its real scroll limit and then shift a whole tall modal. This was unlike production's `BottomComposer`, where the established sheet stays sized independently and the body itself scrolls to reveal a focused input.

`focusVisibilityModel.resolvePreviewFocusScrollCapacity` now calculates the smallest missing scroll extent from the actual scroll offset, reveal delta, `scrollHeight`, and `clientHeight`. The web `PreviewFocusScrollView` owns temporary extra content padding in React state. The web focus provider handles scroll-first reveal and only falls back to the existing shared focus-surface translation if internal movement cannot reveal the field. `ModalComposerShell` holds its measured web session height while the keyboard is open. No new Voice-, Manual Entry-, or screen-named focus owner was created, and native scrolling is untouched.

Browser/iPhone/Android acceptance is pending. This updates the source contract, not the device-evidence gate.

# Modernization Preview — MP-IH4 shared form/modal/page focus migration

> Historical phase record. MP-IH5 later migrated the specialized Voice composer away from its custom keyboard translation and hardened Camera/Barcode/Voice lifecycle ownership in `modernization-preview-specialized-capture-hardening.md`.

Updated: 2026-10-08

Source baseline entering phase: 46c94aa6753cac57280a2c995904a37c70c541f7

## Keyboard-safe containment correction (2026-10-08)

The iPhone browser screenshots provided during Issue 2 review demonstrated that focus-driven child translation could move Barcode into the status bar and displace the Voice composer. Source implementation was corrected at the canonical owners:

- `interaction/viewport/viewportModel.ts` preserves the full-height baseline through delayed VisualViewport keyboard opening/closing signals and provides `resolvePreviewKeyboardVisibleFrame` with bounded top/bottom edges.
- `components/Overlays.tsx` measures its actual modal root height, then clamps the shared modal overlay to the visible frame while keyboard input is active. This avoids applying the keyboard inset twice on platforms that already resize the modal root. Scrollable modal content, not individual controls, remains responsible for revealing its focused input.
- Barcode retains the stable camera-root baseline extension, **removes** camera-root translation, and anchors its footer above the keyboard using the same shared visible-frame boundaries.
- Voice relinquishes the fixed-top/height override and uses the existing shared focus-aware modal scroll owner; its mic, text, submit, and processing behavior is unchanged.
- `PreviewFocusVisibilityLift.tsx` and its unused `resolvePreviewFocusLift` calculation were deleted after their final two consumers migrated. No alternative per-screen lift owner was introduced.
- Tests and source validators now require safe-area bounds and keyboard-transition behavior rather than asserting the retired translation mechanism.

This is Preview-only corrective source work. Browser/PWA and iOS/Android runtime/device evidence remain Pending and should be executed with the keyboard focused before typing, while typing, on blur, and across repeated cycles.

## Current shared text-input primitive (2026-10-08)

The subsequent Modernization Preview input-ownership migration completes the shared-focus architecture without changing the historical MP-IH4 phase record below.

- `components/PreviewTextInput.tsx` is the only component that renders the React Native `TextInput`. It owns the `usePreviewInputFocus` integration, standard placeholder fallback, forwarded native input ref, focus/blur forwarding, and 16px web text sizing to avoid iOS Safari zoom.
- `components/FormControl.tsx` composes `PreviewTextInput` with labels, helper/error messages, accessibility semantics, and focused border presentation. `SearchField` and all ordinary Preview forms continue to consume `FormControl`.
- `components/CameraCaptureShell.tsx` uses `PreviewTextInput` for Barcode manual entry. Its camera remains at the baseline height while the entry footer is anchored to the safe visible frame; camera provider, number keyboard, digit normalization, and lifecycle resets remain intact.
- `components/VoiceCaptureComposer.tsx` uses `PreviewTextInput` for editable text inside `ModalComposerShell`, retaining multiline sizing, composer-state transitions, and recording lifecycle; the modal owns keyboard-safe containment and scrolling.
- `interaction/focus/usePreviewInputFocus.ts` remains the single shared focus-entry interaction owner; the input primitive is its sole UI consumer.
- `interaction/focus/previewInputConsumerCoverage.test.ts` discovers all Preview TSX inputs and rejects any new raw `TextInput` outside the primitive or unapproved parallel input compositions.

This migration remains entirely inside Modernization Preview (except for Preview-specific validators). It does not alter production UI, authentication, Brain, Firebase, billing, or native providers. Runtime/browser/device evidence remains Pending.

## Result

MP-IH4 moves the ordinary input-bearing Preview shells onto the viewport/focus ownership established by MP-IH2 and MP-IH3.

The migration is shared-owner-first. It does not add keyboard or focus code to individual screens.

## Shared control ownership

`FormControl` now consumes the shared focus visibility context.

On focus it requests a visibility re-check through `requestFocusedControlReveal`.

Web resolves that request against the actual focused element and its registered scroll owner. Native now measures the focused host input and its nearest registered scroll ancestor to apply only the bounded necessary movement, adding temporary scroll capacity only when needed.

This keeps SearchField and all FormControl consumers on one focus contract without screen-specific hooks.

## Shared scroll owner

`PreviewFocusScrollView` now exposes one cross-platform ref contract based on the standard React Native ScrollView API.

This preserves the existing authenticated-shell behaviors that need:

- measureInWindow
- scrollTo
- scrollToEnd

while native additionally supports measured and bounded focused-input scrolling.

The web implementation registers the real scrollable DOM node with MP-IH3.

## Migrated shared shells

The following reusable owners now render `PreviewFocusScrollView` instead of ordinary ScrollView:

- AuthLoginShell
- AuthenticatedScreenShell
- DeepPageShell
- ModalComposerShell
- OnboardingFrame

Each supplies a stable semantic focus owner ID.

The authenticated shell retains its existing section-jump, Bottom Nav shrink/restore, and scroll snapshot behavior. Those are navigation/section mechanics, not a second keyboard-focus implementation.

## Consumer coverage

Because ownership is at the shared shell/control layer, existing consumers inherit the behavior without local migration logic.

This includes:

- Magic Email Login
- Search modal autofocus and search input
- Profile inline editing
- Notifications reminder input
- Support search
- Contact and Feedback forms
- Onboarding name/metric inputs
- ordinary Food/History modal FormControls
- Simulator scenario FormControls
- other FormControl consumers inside authenticated pages and modal composers

The consumer screens remain composition/data owners only.

## Modal behavior

ModalComposerShell now owns a unique focus scroll owner for its content.

Ordinary scroll-enabled modal forms therefore reveal focused controls through the shared contract.

Specialized modal surfaces that deliberately disable modal scrolling keep their existing specialized behavior until their scheduled hardening phase.

In particular, Voice remains an MP-IH5 specialized consumer and is not opportunistically redesigned in MP-IH4.

## Onboarding

OnboardingFrame now owns the focus-aware scroll surface for every onboarding step.

The inputs themselves remain shared FormControl consumers.

No onboarding-specific keyboard offset or viewport calculation is introduced.

## Deliberately unchanged

MP-IH4 does not change:

- visual design or content hierarchy
- production auth/Firebase/billing/Brain/state
- domain/business logic
- Camera provider behavior
- Voice provider or specialized composer geometry
- modal focus trap/restoration/initial-focus policy, which remains MP-IH6
- error announcement semantics, which remains MP-IH6

The two legal-content debt edges and 26 shared static assets remain unchanged.

## Acceptance

MP-IH4 source acceptance requires:

- FormControl requests the shared reveal contract
- AuthLoginShell uses PreviewFocusScrollView
- AuthenticatedScreenShell uses PreviewFocusScrollView without losing existing scroll APIs
- DeepPageShell uses PreviewFocusScrollView
- ModalComposerShell uses PreviewFocusScrollView
- OnboardingFrame uses PreviewFocusScrollView
- consumers inherit behavior without screen-local keyboard/focus ownership
- no unrelated production implementation changes

Runtime/browser/device evidence remains Pending.

## Edge-to-edge capture modal follow-up (2026-10-08)

The shared `FullScreenCaptureModal` is the canonical full-screen capture presentation for both Photo and Barcode. It has no visible card, border, or pointed outer edges. Its rendered root height owns capture geometry only; focused-control keyboard placement is not a responsibility of this modal.

Barcode manual entry now consumes the same focused-control visibility model through `PreviewFocusRevealSurface`. The active input's measured rect is compared with `safeVisibleRect`; the footer group receives only the minimum temporary transform required to reveal the field and that transform is clamped so the correction cannot push the group outside the safe viewport. Photo controls and camera providers remain in the existing shared `CameraCaptureShell`. Device/browser verification is still pending.


## Focused-control-only modal correction (2026-10-08)

The shared focus system now treats the **active text input's measured position** as the visibility authority.

`ModalComposerShell` no longer shrinks and re-centers the entire modal inside the keyboard-visible frame. That previous containment policy could over-correct small floating modals because it treated all space below the modal as if it were occupied by the keyboard.

Current behavior:

- the modal keeps its natural baseline layout canvas while the keyboard is visible
- `PreviewFocusScrollView` / the root focus provider owns focused-control reveal
- web compares the actual active element rect with the shared safe visible rect and scrolls only the minimum required delta
- native uses the shared measured `ScrollView` owner and residual non-scroll surface for obscured floating modals
- a focused field already inside the safe visible rect causes no correction
- layout geometry is not permanently resized, padded, or rewritten to solve focus
- non-scroll surfaces use the shared `PreviewFocusRevealSurface`, which applies the same focused-rect calculation through a temporary clamped transform instead of owning separate keyboard offsets
- full-screen Photo/Barcode capture keeps its edge-to-edge capture geometry, but no longer owns a separate focused-control keyboard-position formula

This is a shared-owner correction, not a Voice-, meal-, Simulator-, or modal-specific keyboard workaround. Full-screen pages and modal forms continue to consume the same focus-aware scroll contract.

Runtime/browser/device verification remains separate evidence.

## 2026-10-08 follow-up — root coordinate ownership and Voice typing

The first attempt to hold `AuthenticatedScreenShell` at its natural height did not stop bottom navigation from appearing above the iOS keyboard. That screen-local height override has now been retired. `PreviewRoot` owns the baseline layout height for all Preview screens and uses `pageAnchor.correctionY` from the single shared viewport model to counter document-panning on focused mobile web. The modal and keyboard-focused scroll owners continue to work independently.

`VoiceCaptureComposer` retains its tall, centered microphone/listening surface when recording or ready without a focused editor. When the user focuses or retains text in the editor, the component requests natural height from `ModalComposerShell` rather than imposing the listening-stage minimum. This does not introduce any new modal or focus geometry owner, nor does it modify transcription and audio handling.

Actual iPhone/PWA and iOS/Android runtime acceptance is pending. The prior iPhone screenshots verify a failure of the earlier implementation, not completion of this change.

## 2026-10-09 — Production-pattern modal keyboard correction

The user's iPhone screenshots demonstrated that the previous Voice typing-only minimum-height change hid the editor. The new Preview implementation restores `VoiceCaptureComposer`'s stable modal minimum and delegates the geometry completely to the shared modal and focus owners.

The web focus provider now registers a shared non-scroll modal reveal callback, after applying measured scroll to the nearest owner and allowing the scroll position to settle. `focusedInputTarget.web.ts` adapts `document.activeElement.getBoundingClientRect()` to the same measurement interface used by native. `PreviewFocusRevealSurface` supplies only any residual focus-target movement. Its model prioritizes a field in an overflowing tall modal, while the standalone Barcode footer retains the existing strict viewport clamp.

This mirrors the production `BottomComposer` separation of stable surface geometry and focused-input scrolling without importing the production implementation into Preview. Real mobile-web/PWA and native device verification is still pending.
