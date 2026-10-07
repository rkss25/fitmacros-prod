# Modernization Preview — current architecture

Updated: 2026-10-07

## Authority

This document describes the implementation currently present on `main`. The current repository implementation is the source of truth for approved Preview behavior. Git history and `CHANGELOG.md` preserve prior decisions, but older descriptions do not override the current code.

The Modernization Preview is an isolated, mock-data environment for reviewing the modernized fitmacros experience before production migration. It must not write production user data or import production Firebase, billing, authentication-runtime, Brain-engine, or domain-store ownership to satisfy Preview presentation.

## Architecture boundary

Reusable Preview UI structure belongs under `src/modernization-preview/components/**`, shared foundation behavior belongs under `src/modernization-preview/foundation/**`, and deterministic presentation semantics/selectors belong under `src/modernization-preview/view-models/**`. Screen files own route composition, local display state, interaction dispatch, theme decoration and binding of view-model outputs to shared components. They must not author Brain-like scores, guidance, projection outcomes, ranking rules or history aggregation/fallback logic. `PreviewOverlayHost` is routing-only: Search, food/meal, history/weight and destructive-confirmation content live in focused overlay modules while consuming the same shared modal foundation.

The primary shared ownership stack is:

- `AuthenticatedScreenShell` for authenticated page chrome, page scrolling, structural bottom clearance and shared scroll-controller state.
- `HeroCard`, `SectionCard`, `ExpandableSection` and `PreviewSurface` for authenticated surfaces.
- `RecordSection`, `RecordList` and `RecordRowShell` for record/list structure.
- `FoodEntryRow`, `WeightEntryRow` and `DailyBreakdownRow` for domain-aware record presentation.
- `ModalComposerShell` as the sole centered Preview modal geometry owner. `ConfirmationDialogShell` is a semantic specialization of that shell; the former `ComposerLayout` pass-through alias is retired.
- `AnchoredPopover` for lightweight anchored menus.
- `ScrollJumpButton`, `resolveScrollJumpDirection` and `AuthenticatedScrollJumpAction` for scroll-jump presentation and direction logic.
- `FoodModalSummary`, `FoodNutritionBoxes` and `FoodDetailsPanel` for food modal presentation.
- `BillboardText` inside `FoodModalContent.tsx` as the single overflow owner for food name/description marquee behavior.

## Final architecture audit

M7 final architecture findings and remaining evidence gates are recorded in `modernization-final-architecture-audit.md`. The audit closes the source-architecture remediation sequence without relabeling M6 runtime/device evidence as passed.

## Cross-platform hardening

M6 adds explicit source/test ownership for desktop web, mobile web/installed PWA, iOS and Android. The detailed matrix and open runtime evidence gates live in `modernization-cross-platform-hardening.md`.

Two shared geometry owners are now important:

- `foundation/modalGeometry.ts` clamps modal height to the actual available viewport and is consumed by both `ModalComposerShell` and Voice keyboard-spacing calculations, preventing short/landscape viewports from using two different modal-height models.
- `foundation/crossPlatformLayout.ts` resolves Bottom Nav bottom offset from the reported safe-area inset. Desktop web with zero inset keeps the approved fixed gap; installed PWA/native contexts can use a larger home-indicator/system-navigation inset.

Source guards are not runtime proof. M6 runtime/device evidence remains separately tracked as Pending until the corresponding browsers/devices are actually exercised.

## Authenticated scrolling

`AuthenticatedScreenShell` owns the physical page `ScrollView`. It tracks physical content height and a logical content height that excludes structural bottom clearance. The logical height is what shared scroll-jump direction uses, so safe-area/navigation padding is not mistaken for meaningful content.

Physical bottom padding remains intact for layout safety. Every primary authenticated screen now receives the same shared extra content clearance above Bottom Nav; Quick Log no longer gets unique trailing space merely because it owns the optional scroll-jump control. The floating control still contributes to focus collision calculations, but not a second layer of page padding. Programmatic focus and human scroll remain distinct so automatic list/reveal focus does not become a second Bottom Nav interaction model.

## Today

Today is composed from:

1. the `Today` heading;
2. a two-page `HeroCarousel` containing Nutrition and Weight summary heroes;
3. the shared `GuideSection`;
4. the shared Food Log `RecordSection -> RecordList -> FoodEntryRow` stack.

Food Log uses shared keyed mutation/reveal behavior, shared semantic nutrition metrics and the shared destructive record action. Food name/image sub-actions open the shared Food Details composer.

## Semantic / view-model ownership

Preview remains intentionally isolated from production stores, Firebase, auth, billing and Brain runtime. That isolation does not make screens alternate product engines.

The current Preview semantic flow is:

`deterministic Preview fixture/state -> Preview view model/selector -> shared presentation component`

Current owners:

- `view-models/insightsViewModel.ts` — Overall Progress fixture outputs, trend values/KPIs and Guide semantics;
- `view-models/projectionViewModel.ts` — Simulator outlook/status, projection paths, scenario summary, advanced influence labels and Guide semantics;
- `view-models/foodViewModel.ts` — deterministic reference meal period and Top Picks ranking;
- `view-models/historyViewModel.ts` — daily aggregation, deterministic fallback days, summary totals/averages, Adjustment aggregation and date derivation;
- `view-models/semanticFixtures.ts` — explicit deterministic mock semantic outputs used by those builders.

These Preview owners imitate the shape and layering of canonical production view-model/domain output without importing production `src/features/insights/**`, `src/features/projection/**`, `src/core/engine/**` or authenticated stores. They are review fixtures/selectors, not a second source of truth for Brain scoring or production simulation logic.

Screens may map semantic tone roles to current theme colors/icons, choose a visible metric/range/mode and dispatch user intent. They must not recompute or reinterpret the semantic outputs.

## Food workspace

The Food destination has three current modes: Quick Log, Auto-Log and Manage.

Quick Log uses the shared method grid, Top Picks shelf and Library record list. The Library starts with ten records and uses the current paged `Show More / Show Less` RecordList contract. Search results render through the same record system. The Library page may expose the shared authenticated scroll-jump action when the non-search Library is active.

Auto-Log and Manage use the same `FoodEntryRow -> RecordRowShell` foundation with mode-specific trailing/supporting content. Their current filtering, enabled-state semantics and fixture behavior are product behavior and are not redefined by this architecture document.

## Caller consolidation

Modernization callers must consume the most specific existing semantic owner before dropping to a low-level primitive.

Current caller-convergence rules:

- navigation destinations in More, Support and Search consume `NavigationRow`; Search passes its keyboard-active result through the shared row selected state instead of owning a second icon/title/detail/forward-row implementation;
- boolean setting rows consume `ToggleSettingRow` when they are a label/detail/switch composition, including Manual Food's `Save as Template` control;
- food/history records continue through `FoodEntryRow`, `WeightEntryRow`, `DailyBreakdownRow`, `RecordSection` and `RecordList` as appropriate;
- modal callers continue through `ModalComposerShell` or its semantic specialization rather than recreating modal geometry.

Direct `RecordRowShell` use is still valid when the row itself is the canonical generic skeleton—for example read-only profile facts, service-status rows, Simulator read-only facts and Preview fixture rows. M4 does not create artificial semantic wrappers merely to eliminate a low-level import.

## Record/list ownership

`RecordList` owns both current reveal modes:

- `all` for ordinary sections;
- `paged` for collections such as the Quick Log Library.

It owns `Show More / Show Less`, reveal timing, mutation presentation where enabled, and shared focus behavior. `RecordSection` owns section composition only; it does not own a second Library disclosure mechanism.

`FoodEntryRow` has one current rendering path. Differences between Today, History, Quick Log, Auto-Log and Manage are expressed through data, callbacks, supporting content and trailing controls rather than a hidden card/divider presentation fork.

## Modal ownership

`ModalComposerShell` is the canonical centered modal owner. Search, History day details, the shared calendar picker, Food Details, Weight Check-In, Manual Food and other modal compositions consume it directly or through semantic wrappers. `PreviewOverlayHost` only selects the appropriate focused overlay/composer and does not own their UI implementation.

Food Log, Food Details and delete-food-log confirmation share food presentation primitives. Food Details uses `FoodDetailsPanel` for bounded details expansion/internal scrolling rather than defining a separate modal-scroll system.

## Camera capture

`CameraCaptureShell` is the shared Preview presentation owner for Photo and Barcode. Camera permission, provider rendering, native Expo Camera operations, browser MediaStream startup/zoom/flash, frame capture, and photo-library selection now sit behind `src/platform/camera/**` and `src/platform/media/**` capabilities. The Preview shell consumes provider-neutral camera/media contracts while keeping assisted processing isolated from production Firebase/auth.

Photo opens directly into the camera with no visible mode title. Close, library, flash and flip are compact neutral icon controls. Photo remains the camera-geometry baseline. Barcode consumes that Photo-derived guide/shade geometry, but its manual-entry pill is positioned independently at the vertical center of the lower dark region rather than sitting on the safe-area floor. `useKeyboardViewport` is now a platform capability: web owns `visualViewport` resize/scroll compensation and native owns the dimension-shrink fallback. The guide keeps stable camera geometry while a focused barcode field moves above the software keyboard before typing begins. On mobile web/PWA, the camera capability keeps the existing production scanner MediaStream path so zoom constraints and capture flash still apply to the real live track. Native keeps Expo Camera capture/lens/flash behavior. `mediaPickerService` owns Expo Image Picker on both targets. Photo capture/selection still stops the live camera and shows the selected photo beneath the same generic processing notification before moving directly into the Meal Composer; there is no extra photo-confirmation screen.

Camera zoom preset construction is owned by the shared production camera-hardware helper rather than Modernization. When a camera platform can report explicit quick-zoom factors, those factors are authoritative; the existing browser fallback remains capability-filtered `0.5× / 1× / 2×` because MediaStream exposes a continuous zoom range rather than native optical switch labels. On web/PWA those values are applied directly to the live MediaStreamTrack, so `0.5×` is a real track zoom request rather than a normalized Expo-camera approximation. Native iOS continues to use device-reported physical lenses where Expo exposes them. Front/back changes restart the active camera capability session. The compact zoom selector keeps 48px option slots while its moving selection indicator is narrower and centered within each slot so selected states do not visually collide with neighboring slots or the outer pill.

Barcode opens directly into automatic barcode scanning with no visible mode title. Its framing guide uses the same four-corner camera language as Photo, but in a shorter/wider barcode proportion; no instructional copy is rendered because the guide itself communicates the target area. Barcode torch remains a continuous flashlight and therefore uses Flashlight/FlashlightOff semantics rather than Photo's Zap/ZapOff capture-flash semantics. A detected or manually submitted code best-effort captures the current camera frame before processing; that frame is darkened as the full processing background with the shared Barcode icon and barcode number drawn directly over it, without a card/wrapper. If no frame can be captured, the same overlay falls back to the neutral dark camera background.

The processing presentation deliberately mirrors the future production handoff but uses `previewAssistedProcessing.ts` with deterministic local results. Photo and Barcode share the same generic `Processing, please wait…` notification, using existing Preview label typography plus a small spinner with no notification wrapper. It does not import production scanner API, Firebase or auth ownership and does not transmit Preview-captured media. The returned draft is passed straight into the existing Meal Composer. Photo carries the selected/captured image into the composer's Photo section. Barcode carries a shared dynamic barcode result visual: a neutral dark gradient, shared Barcode icon and the actual scanned/manual barcode number. The live camera frame remains transient processing background only.

## Voice logging

Voice Log consumes the canonical `ModalComposerShell` through `VoiceCaptureComposer`; it is not a separate overlay dialect. The modal remains a larger handle-only assistant canvas with no modal close X. Keyboard appearance must not resize/recenter or internally scroll that whole modal. Voice consumes the same `src/platform/keyboard/**` capability as Barcode, keeps the modal height against the stable pre-keyboard viewport, compensates web/PWA visual-viewport top panning, disables the modal body's own scrolling while typing, and translates only the bottom composer above the keyboard overlap. The rest of the modal may remain behind the keyboard rather than allowing the focused input to be auto-scrolled to the top of the screen.

At rest, the input wrapper is slightly taller than its 44-point icon buttons (56 points total) so the controls have visible breathing room inside a compact pill. Focusing the one persistent text field morphs that same wrapper into a rounded two-row composer: a shallow text row above and the action row below. Focus alone must not create a large editor. Empty/focus-only content-size events are ignored, and measured growth is bounded by a text-length/explicit-line plausibility guard so the browser cannot feed the laid-out textarea height back into itself and inflate the editor. The text row starts at two lines (42 points) and grows only when real content actually wraps, up to the normal 126-point writing limit; the existing maximize/minimize control can then provide a larger writing area without replacing the text field or spawning another modal. All generated transcript words are written back into this same input.

Voice keeps a separate large central Mic affordance for the voice-first path. Recording never auto-starts. Tapping either Mic invokes the `src/platform/audio/**` voice-capture capability, which owns Expo Audio permission, recorder, metering, and audio-mode lifecycle. The central stage still shows the large Mic, `Listening…`, the live metering gauge, and real duration in that order. The bottom composer becomes Cancel X / Stop / Send controls while recording. Cancel discards the take, Stop returns the transcript to the same expanded text input for editing, and Send transcribes then submits directly. Starting, transcribing and processing keep their status in the central stage while the input remains the single text owner.

Modernization Preview does not yet have a production speech-transcription/food-understanding provider. Recorded audio therefore stays within the isolated Preview flow: `transcribePreviewVoiceRecording` supplies a deterministic local transcript placeholder for interaction review, and `processPreviewAssistedEntry` supplies the deterministic local food draft. This is Preview simulation rather than a production speech-recognition claim. A future production provider can replace that seam without changing the shared composer interaction or creating another Meal Composer.

## Shared action feedback

Quick Log's compact row/shelf action keeps one visual fill throughout `+ → spinner → check/X`. Loading, success and failure all retain the authenticated accent fill; terminal semantic color belongs to the shared toast rather than the initiating button.

`ToastHost` is the single action-notification owner. Toast geometry is fixed at one height and width cap, copy is short/generic, and there is no manual dismiss X. Success uses a filled positive status circle with a white Check, failure uses a filled negative circle with a white X, and warning uses the shared warning/yellow status fill with a white warning icon. Toasts auto-dismiss as before.

## Preview testing limits

Modernization Preview interactions are intentionally unlimited for review. Photo, Barcode and Voice assisted-entry actions do not keep or enforce usage counters, and no quota fixture can block continued testing. Product-plan quota copy may still appear where the product design itself is being reviewed, but it is presentation only and never gates Preview behavior.

## Preview exit

The always-floating `Close Preview` control is retired. Preview exit is now an explicit `More -> Preview -> Exit Preview` row backed by `PreviewRuntimeContext`. This keeps the exit action available only inside the isolated Preview without overlaying camera or app UI.

## Food text overflow

`BillboardText` is shared by the food modal summary. The current contract is:

- name: one visible line, horizontal movement only when it overflows;
- description: at most two visible lines, vertical movement only when it overflows;
- tap pauses/resumes an active billboard at its current offset;
- reduced-motion renders bounded static text instead of animated overflow.

No screen should create a second marquee implementation.

## Foundation and styling

Theme roles, spacing, radii, authenticated geometry, control sizing and motion values live in the Preview foundation. Shared components consume those values. Screen-local styling must not recreate reusable UI geometry.

Metric colors remain semantic and independent of the authenticated Accent family. Navigation keeps its dedicated active/inactive rules rather than inheriting generic Accent treatment indiscriminately.

## Validation contract

`scripts/validate-modernization-preview.mjs` guards the current architecture, including Preview isolation, canonical shared owners and absence of retired duplicate paths. It must describe current code rather than historical implementations.

Source validation does not prove browser, PWA, iOS or Android runtime appearance. Runtime/device evidence remains a separate acceptance gate whenever a change actually affects runtime behavior.

## Cross-platform capability ownership

Modernization presentation must not import camera/audio/media providers, browser MediaStream/DOM camera mechanics, or browser `visualViewport` directly.

Current capability owners:

- `src/platform/camera/CameraCapturePreview.web.tsx` — browser Photo MediaStream plus the current web Barcode provider rendering;
- `src/platform/camera/CameraCapturePreview.native.tsx` — Expo Camera capture, native lenses, flash/torch, and barcode callbacks;
- `src/platform/media/mediaPickerService.*` — image-library selection;
- `src/platform/audio/voiceCaptureProvider.ts` through `useVoiceCapture.web/native.ts` — microphone permission, recording, metering, and audio-mode lifecycle;
- `src/platform/keyboard/useKeyboardViewport.web/native.ts` — web visual-viewport and native keyboard-inset adaptation.

Preview components consume these capabilities and own only product-facing presentation, local interaction state, and assisted-entry handoff.
