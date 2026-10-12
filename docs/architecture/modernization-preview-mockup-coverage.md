# Modernization Preview — current implementation coverage

Updated: 2026-10-11

## Purpose

This document maps the current isolated Modernization Preview implementation. It describes what exists now; it is not an instruction to restore older mockup interpretations or superseded interaction patterns.

The Preview uses deterministic local fixtures and Preview state. It does not migrate production authenticated screens or close production domain/platform gaps by itself.

## Primary authenticated coverage

| State / destination | Current implementation | Review path |
| --- | --- | --- |
| Today — Nutrients | `PreviewHomeScreen` + first `HeroCarousel` page + Guide + Food Log | Complete Preview onboarding → Home |
| Today — Weight | Second `HeroCarousel` page in the same Today composition | Home → swipe Hero |
| Food Details | `ModalComposerShell` + `FoodModalSummary` + `FoodNutritionBoxes` + `FoodDetailsPanel` | Tap a food image/name where details are enabled |
| Top navigation search | Shared authenticated top-nav search overlay using `ModalComposerShell` | Tap Search |
| History | `PreviewHistoryScreen` + summary and Daily Breakdown | Bottom nav → History |
| History day details | Shared centered modal composer | History → open a day |
| History adjustment | History adjustment composition | History → Adjustment |
| Adjustment add food | Shared `ComposerLayout` workspace | History → Adjustment → Add food |
| Food — Quick Log | `PreviewFoodScreen` + `FoodWorkspace`, Quick Log methods, Top Picks and Library | Center + → Quick Log |
| Quick Log food logging | Shared `FoodLogComposer` | Quick Log → select a food log action |
| Quick Log — Photo | Live camera/library → in-place processing state → prefilled Meal Composer with captured photo | Quick Log → Photo |
| Quick Log — Barcode | Auto scan or manual barcode → in-place processing state → prefilled Meal Composer with dynamic gradient barcode visual containing the actual code | Quick Log → Barcode |
| Quick Log — Voice | Shared modal Voice recorder using real microphone capture → Preview-local processing → prefilled Meal Composer | Quick Log → Voice |
| Quick Log — Manual | Shared manual-food composer | Quick Log → Manual, or complete an assisted-entry simulation |
| Food — Auto-Log | Same Food workspace and shared food-row system with Auto-Log controls | Premium fixture → Food → Auto-Log |
| Auto-Log configuration | Shared `AutoLogComposer` | Open/configure an Auto-Log record |
| Food — Manage | Same Food workspace and shared food-row system with Manage actions | Food → Manage |
| Manage action menu | Shared `AnchoredPopover` | Manage → row overflow action |
| Insights | `PreviewInsightsScreen` + shared progress/trend/Guide components | Bottom nav → Insights |
| Simulator | Insights Simulator mode + shared simulator components | Premium fixture → Insights → Simulator |
| Edit Scenario | Shared `EditScenarioComposer` | Simulator → Edit Scenario |
| More | `PreviewMoreScreen` | Bottom nav → More |
| Profile | `PreviewDeepPageScreen` + shared Profile components | More → Profile |
| Go Premium | `PreviewDeepPageScreen` + shared Premium components | More → Go Premium |
| Login | Shared auth composition; standalone and public-site shells follow the current platform entry path | Enter Modernization Preview |
| Onboarding | Shared onboarding frame/question/body/input/choice/state components | Continue from Preview Login |

The Preview exit action lives only under More → Preview → Exit Preview; it is no longer a floating overlay on every Preview screen.

## Other authenticated destinations

The Preview also contains current deep-page compositions for Subscription, Notifications, Cookie Preferences, Support Center, Troubleshooting, FAQ, Status, Contact, Send Feedback, Terms of Service, Privacy Policy and Delete Account review/confirmation.

These destinations inherit the same shared Foundation and deep-page shell rather than creating another visual system.

## Shared ownership

Current reusable ownership includes:

- authenticated/public/auth/deep-page shells and navigation;
- surfaces, Hero/Section/Expandable composition;
- form, selection, search, date and range controls;
- record sections/lists/rows and domain-aware food/weight/daily rows;
- centered modal composers, confirmation composition, anchored popovers and camera capture;
- Quick Log, Auto-Log and Food workspace components;
- food modal summary/nutrition/details presentation;
- fixed shared feedback, loading/empty/error/toast state with semantic filled status icons and no manual toast dismiss control;
- analytics, chart, Insights and Simulator components;
- Profile, More and Premium components;
- provider-auth and onboarding composition.

Screens remain composition/data-binding layers. Repeated UI structure belongs in the shared owner.

## Current Preview state capabilities

Preview-local state currently supports food logging, current/historical food removal, historical add-food flow, weight check-ins, Quick Log loading/success/error action feedback, real local Photo/Barcode camera capture, real local Voice recording, deterministic assisted-result processing, manual food create/edit, dynamic barcode visual identity, template enable/disable/delete, multiple Auto-Log occurrences, theme/accent selection, Profile editing, Simulator edits/reset/export feedback, notification/cookie settings and deterministic Free/Premium review fixtures.

These are Preview capabilities only and do not imply production persistence or platform integration.

## Validation boundary

Source validation proves source isolation and guarded architecture contracts. It does not prove pixel parity, browser/PWA runtime behavior, CanvasKit behavior, native builds, device safe-area/keyboard/back behavior or accessibility. Those remain separate runtime validation classes when applicable.


## Manual Food composer — 2026-10-11 shared refinement

`PreviewManualFoodOverlay` continues serving Manual, Photo, Barcode, Voice draft review and existing-template editing. The approved editor geometry is a 100px food-photo/placeholder action aligned beside two stacked `FormControl` fields for Name and Description, followed by `FoodNutritionBoxes` with editable slots in the existing four semantic `MetricBox` wrappers, a compact editable Serving/portion field in the nutrition heading, multiline Full Details, the canonical `ToggleSettingRow`, and paired Cancel / Log actions. Existing-template editing uses Cancel / Update Food. A new entry still selects Breakfast, Lunch, Dinner or Snack before logging, and Save as Template remains a separate optional choice.

All labeled `FormControl` consumers share the same outlined floating-label animation and border interruption. The input value stays under `PreviewTextInput` and its shared focus owner; no per-screen focus mechanics or nested editor was added. Read-only `FoodNutritionBoxes` users retain the prior metric presentation and geometry; editable cells compose shared `FormControl` and show the same semantic icon/color/unit. Special standalone capture/search editors outside `FormControl` retain their separate existing contracts.

Verification here is source-level until browser/PWA/iOS/Android runtime testing supplies evidence. The known Barcode and Voice iOS keyboard-placement issues remain OPEN / DEFERRED.

## Voice Log composer — 2026-10-11 approved visual direction

Quick Log → Voice opens a single untitled handle-dismissible `ModalComposerShell`. The initial large neutral microphone sits above a compact `Type here` composer. Listening shows a time counter and successive recorder-origin microphone bars. Stop enters transcription, then populates the *same* editable composer (four-row initial editing area with optional user-expansion), preserving mic/re-record and Cancel / Continue actions. Continuing hands the reviewed transcript into the already-existing Preview assisted-draft → Add Food composer. All input focus and keyboard handling remains shared, with no X close control.

Real microphone **level** display is distinct from the current mock Preview transcription/food estimates. Browser, PWA and native device runtime acceptance remains pending.

## Voice Log compact visual corrective — 2026-10-11

The approved Quick Log → Voice presentation is an untitled, handle-dismissible, compact centered `ModalComposerShell` with no X button. Its natural content height is governed by a responsive stable minimum (~300–360px) and a shared tinted `InsetSurface` containing a large neutral layered microphone and restrained helper text. During recording the same panel presents an actual microphone dBFS history and duration, with Cancel/Stop. The immediately adjacent `Type here` pill expands within the same modal to show the simulated Preview transcript; review remains editable with optional maximize/re-record and Cancel/Continue. Continue hands the reviewed text into the existing assisted draft → Add Food flow. No voice screen-specific keyboard geometry or new transcription provider was added. iPhone/web/PWA/native visual and keyboard acceptance remains pending.

## 2026-10-12 Voice modal state-consistency refinement

The Voice modal now maintains a single always-visible accent breathing microphone button, with ready/listening/starting/transcribing/processing/review reflected in two stable text slots beneath it. A live microphone-level history remains genuinely meter-driven during recording, and the decorative accent pulse respects reduced motion. The earlier inset panel and concentric wrapper are retired. The shared `ModalComposerShell.fixedHeight` prevents phase-driven outer-size fluctuation and preserves shared focus scrolling. The old input send arrow is gone; the `FormControl` field reads `or type here...` with its reusable center-empty floating-label variant and the same editable transcript → Continue handoff. Source check coverage does not replace actual browser/PWA/native/iPhone visual acceptance.

## 2026-10-12 — Quick Log tools section and Voice edge halo

FoodWorkspace now groups the Quick Log / Auto-Log / Manage tabs, search and four conditional Quick Log methods (Photo, Barcode, Voice, Manual) in a single `PreviewSurface` primary section. The existing segmented track uses its `borderless` variant and the shared action tiles opt into stronger contrasting neutral surfaces. The food filters, Top Picks and library remain separate below this control section. Auto-Log and Manage consume the same shared section skeleton with their relevant search, but without the Quick Log methods.

Voice mic stays a neutral button with an animated, transparent *outside-edge* radial accent glow, not a filled accent circle. It has no oversized wrapper, title or X button, remains visible in all phases, and preserves a real audio meter distinct from the decorative breathing animation. The fixed modal frame now reserves additional review space for Cancel/Continue without changing its height mid-flow. Browser/native visual validation remains pending.
