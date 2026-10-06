# Modernization Preview — current architecture

Updated: 2026-10-05

## Authority

This document describes the implementation currently present on `main`. The current repository implementation is the source of truth for approved Preview behavior. Git history and `CHANGELOG.md` preserve prior decisions, but older descriptions do not override the current code.

The Modernization Preview is an isolated, mock-data environment for reviewing the modernized fitmacros experience before production migration. It must not write production user data or import production Firebase, billing, authentication-runtime, Brain-engine, or domain-store ownership to satisfy Preview presentation.

## Architecture boundary

Reusable Preview UI structure belongs under `src/modernization-preview/components/**` and shared foundation behavior belongs under `src/modernization-preview/foundation/**`. Screen files own route composition, local view state, filtering and binding of Preview state to shared components. Repeated geometry or interaction structure must not be recreated screen by screen.

The primary shared ownership stack is:

- `AuthenticatedScreenShell` for authenticated page chrome, page scrolling, structural bottom clearance and shared scroll-controller state.
- `HeroCard`, `SectionCard`, `ExpandableSection` and `PreviewSurface` for authenticated surfaces.
- `RecordSection`, `RecordList` and `RecordRowShell` for record/list structure.
- `FoodEntryRow`, `WeightEntryRow` and `DailyBreakdownRow` for domain-aware record presentation.
- `ModalComposerShell` for centered Preview modal geometry. `ComposerLayout` and `ConfirmationDialogShell` compose that same shell rather than defining competing modal systems.
- `AnchoredPopover` for lightweight anchored menus.
- `ScrollJumpButton`, `resolveScrollJumpDirection` and `AuthenticatedScrollJumpAction` for scroll-jump presentation and direction logic.
- `FoodModalSummary`, `FoodNutritionBoxes` and `FoodDetailsPanel` for food modal presentation.
- `BillboardText` inside `FoodModalContent.tsx` as the single overflow owner for food name/description marquee behavior.

## Authenticated scrolling

`AuthenticatedScreenShell` owns the physical page `ScrollView`. It tracks physical content height and a logical content height that excludes structural bottom clearance. The logical height is what shared scroll-jump direction uses, so safe-area/navigation padding is not mistaken for meaningful content.

Physical bottom padding remains intact for layout safety. Programmatic focus and human scroll remain distinct so automatic list/reveal focus does not become a second Bottom Nav interaction model.

## Today

Today is composed from:

1. the `Today` heading;
2. a two-page `HeroCarousel` containing Nutrition and Weight summary heroes;
3. the shared `GuideSection`;
4. the shared Food Log `RecordSection -> RecordList -> FoodEntryRow` stack.

Food Log uses shared keyed mutation/reveal behavior, shared semantic nutrition metrics and the shared destructive record action. Food name/image sub-actions open the shared Food Details composer.

## Food workspace

The Food destination has three current modes: Quick Log, Auto-Log and Manage.

Quick Log uses the shared method grid, Top Picks shelf and Library record list. The Library starts with ten records and uses the current paged `Show More / Show Less` RecordList contract. Search results render through the same record system. The Library page may expose the shared authenticated scroll-jump action when the non-search Library is active.

Auto-Log and Manage use the same `FoodEntryRow -> RecordRowShell` foundation with mode-specific trailing/supporting content. Their current filtering, enabled-state semantics and fixture behavior are product behavior and are not redefined by this architecture document.

## Record/list ownership

`RecordList` owns both current reveal modes:

- `all` for ordinary sections;
- `paged` for collections such as the Quick Log Library.

It owns `Show More / Show Less`, reveal timing, mutation presentation where enabled, and shared focus behavior. `RecordSection` owns section composition only; it does not own a second Library disclosure mechanism.

`FoodEntryRow` has one current rendering path. Differences between Today, History, Quick Log, Auto-Log and Manage are expressed through data, callbacks, supporting content and trailing controls rather than a hidden card/divider presentation fork.

## Modal ownership

`ModalComposerShell` is the canonical centered modal owner. Search, History day details, the shared calendar picker, Food Details and other modal compositions consume it directly or through semantic wrappers.

Food Log, Food Details and delete-food-log confirmation share food presentation primitives. Food Details uses `FoodDetailsPanel` for bounded details expansion/internal scrolling rather than defining a separate modal-scroll system.

## Camera capture

`CameraCaptureShell` is the shared Preview camera owner for Photo and Barcode. It uses the real Expo `CameraView` for device capture while keeping scanner processing isolated from production Firebase/auth during Preview review.

Photo opens directly into the camera with no visible mode title. Close, library, flash and flip are compact neutral icon controls. On mobile web/PWA, Photo uses the same browser MediaStream ownership as the production scanner so zoom constraints and capture flash are applied to the actual live track rather than simulated through Expo Camera's normalized zoom prop. Native Photo continues to use Expo Camera's real capture flash. Native iOS/Android library selection opens the platform image library directly; mobile web/PWA remains subject to the browser-owned system image chooser. Photo capture/selection immediately stops the live camera and shows the selected photo beneath one generic, unwrapped processing notification before moving directly into the Meal Composer; there is no extra photo-confirmation screen.

Camera zoom preset construction is owned by the shared production camera-hardware helper rather than Modernization. When a camera platform can report explicit quick-zoom factors, those factors are authoritative; the existing browser fallback remains capability-filtered `0.5× / 1× / 2×` because MediaStream exposes a continuous zoom range rather than native optical switch labels. On web/PWA those values are applied directly to the live MediaStreamTrack, so `0.5×` is a real track zoom request rather than a normalized Expo-camera approximation. Native iOS continues to use device-reported physical lenses where Expo exposes them. Front/back changes restart the active camera capability session. The compact zoom selector keeps 48px option slots while its moving selection indicator is narrower and centered within each slot so selected states do not visually collide with neighboring slots or the outer pill.

Barcode opens directly into automatic barcode scanning with no visible mode title. Its framing guide uses the same four-corner camera language as Photo, but in a shorter/wider barcode proportion; no instructional copy is rendered because the guide itself communicates the target area. Barcode torch remains a continuous flashlight and therefore uses Flashlight/FlashlightOff semantics rather than Photo's Zap/ZapOff capture-flash semantics. A detected or manually submitted code best-effort captures the current camera frame before processing; that frame is darkened as the full processing background with the shared Barcode icon and barcode number drawn directly over it, without a card/wrapper. If no frame can be captured, the same overlay falls back to the neutral dark camera background.

The processing presentation deliberately mirrors the future production handoff but uses `previewAssistedProcessing.ts` with deterministic local results. Photo and Barcode share the same generic `Processing, please wait…` notification, using existing Preview label typography plus a small spinner with no notification wrapper. It does not import production scanner API, Firebase or auth ownership and does not transmit Preview-captured media. The returned draft is passed straight into the existing Meal Composer. Photo carries the selected/captured image into the composer's Photo section; Barcode continues to carry the shared generic barcode visual into the composer while its captured live frame is only the transient processing background.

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
