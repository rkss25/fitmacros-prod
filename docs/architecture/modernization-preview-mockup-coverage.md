# Modernization Preview — approved mockup coverage

Updated: 2026-09-29

## Purpose

This document records the Stage A mockup-driven composition implemented inside the isolated Modernization Preview. It is a Preview-only UI/interaction reference and does not migrate production authenticated screens or close any production functional/domain/platform gap.

The approved masterplan images are **visual references only**. They are not embedded as screenshots inside the Preview. The Preview recreates the approved structures through the shared modernization Foundation, structural primitives, domain-aware shared components, local deterministic fixtures, and thin screen compositions.

**2026-09-29 structure-first review note:** compare Home hierarchy, spacing, Hero/section proportions, record readability and floating-nav clearance against the approved Nutrients/Weight references. Custom icon artwork and notched Hero/Bottom Nav silhouettes remain intentionally deferred, while the written shared Home tabs/date/range structure remains authoritative.

## 2026-09-30 Today mockup correction

This checkpoint supersedes the 2026-09-29 Home structure interpretation. The approved Today mockups are authoritative for Today: Nutrients and Weight are two swipeable Hero states with the two-dot indicator; there are no Home mode tabs, date navigation, Weight quick-range selector or Weight Log. Guide and Food Log remain below the Hero in both carousel states. Their main shells, and the Home Hero shell, use neutral theme surfaces without surrounding outlines. Count pills are neutral. Bottom Nav selection is a neutral moving glass-like indicator; navigation icons and labels do not inherit Accent. Custom icons and notched geometry remain deferred.

## Coverage contract

| Approved state | Preview implementation | How to reach/review it |
| --- | --- | --- |
| Home — Nutrients | `PreviewHomeScreen` + shared `Nutrients / Weight` pill tabs, shared 44px Date Navigator, 286px compact Home HeroCard, persistent collapsed Guide highlight, borderless canonical Food Log rows | Complete Preview onboarding → Home → Nutrients |
| Home — Weight | `PreviewHomeScreen` + shared `Nutrients / Weight` pill tabs, 44px `1W / 1M / 3M / 6M / 1Y` range selector, the same canonical Home HeroCard footprint, Guide, canonical Weight Log + Log weight action | Home → Weight |
| Food Details popup | Shared `ModalWindowShell` + rich food details composition | Home Nutrients → tap a food name/image |
| Top Navigation — search active | Shared `AuthenticatedTopNav` in-place search/results | Tap Search in any primary authenticated Preview destination |
| History — review | `PreviewHistoryScreen` + range summary + Daily Breakdown | Bottom nav → History → History |
| History — Day Details | Shared read-only day-details popup modal | History → tap a Daily Breakdown detail action |
| History — Adjustment | `PreviewHistoryScreen` Adjustment composition | History → Adjustment |
| Adjustment — Add Food | Shared large bottom-sheet workspace with live totals/filter/multi-add | History → Adjustment → Add food |
| Food — Quick Log | `PreviewFoodScreen` + shared `FoodWorkspace`/row/action dock | Center + → Quick Log |
| Quick Log — meal category picker | Shared non-modal `AnchoredPopover` + `MealCategoryPicker` | Quick Log → tap a row + |
| Quick Log — Photo | Shared `CameraCaptureShell` photo variant | Quick Log → Photo |
| Quick Log — Barcode | Shared `CameraCaptureShell` barcode variant | Quick Log → Barcode |
| Quick Log — Voice | Shared Voice capture popup modal | Quick Log → Voice |
| Quick Log — Manual review/create | Shared `ComposerLayout` Manual food form | Quick Log → Manual, or complete Photo/Barcode/Voice simulation |
| Food — Auto-Log | Same `FoodWorkspace` + Auto-Log filters/toggles | Use Premium fixture → Food → Auto-Log |
| Auto-Log configuration | Shared `AutoLogComposer` | Auto-Log → enable an unscheduled template or edit via configured state |
| Food — Manage | Same `FoodWorkspace` + category-neutral template list | Food → Manage |
| Manage action menu | Shared non-modal `AnchoredPopover` | Manage → tap a template overflow action |
| Insights | `PreviewInsightsScreen` + shared Overall Progress hero/Trends/Guide | Bottom nav → Insights → Insights |
| Edit Scenario | Shared `EditScenarioComposer` | Premium fixture → Insights → Simulator → Edit Scenario |
| Simulator | `PreviewInsightsScreen` Simulator mode + shared outlook/chart/summary/Guide | Premium fixture → Insights → Simulator |
| Login — standalone PWA/native | Shared `AuthLoginShell` | Enter Modernization Preview on installed PWA/native |
| Login — regular browser web | Same auth content wrapped by shared Preview `PublicSiteChrome` | Enter Modernization Preview in regular browser web |
| More | `PreviewMoreScreen` | Bottom nav → More |
| Profile — expanded onboarding state | `PreviewDeepPageScreen` + shared `ProfileSection`/expandable onboarding snapshot | More → Profile |
| Go Premium | `PreviewDeepPageScreen` + shared Premium hero/quota/plans | More → Go Premium |

## Unmocked authenticated destinations

The masterplan explicitly requires authenticated destinations without dedicated mockups to inherit the same Foundation and Shared System rather than invent another visual language. The Preview therefore includes dedicated functional compositions for:

- Subscription;
- Notifications;
- Cookie Preferences;
- Support Center;
- Troubleshooting;
- FAQ;
- Status;
- Contact;
- Send Feedback;
- Terms of Service;
- Privacy Policy;
- Delete Account confirmation/review.

All More child destinations use `DeepPageShell` with a simple Back control and no authenticated Top/Bottom navigation.

## Shared component ownership

Mockup composition remains shared-component-first. The canonical Preview inventory includes the masterplan's shared families for:

- surfaces and Hero/Section/Expandable cards;
- buttons/icon buttons/badges/dividers;
- form controls, segmented controls, quick filters, search, ranges and date navigation;
- authenticated/public/login/deep-page shells and navigation;
- structural/domain record rows;
- popup modals, composers, anchored popovers and camera capture;
- Food workspace/action dock/Auto-Log composer;
- loading/empty/error/toast/async feedback;
- metric rings/bars and Victory Native XL + React Native Skia chart shells;
- Insights/Simulator domain presentation components;
- Profile/More/Premium domain presentation components;
- provider authentication action shell.

Screen files should remain ordering/data-binding layers. Future visual corrections that affect repeated UI must be made in the owning shared component rather than duplicated screen-local implementations.

## Functional Preview state

The compositions are not static galleries. Preview-local state supports, without production side effects:

- food logging with category selected per log event;
- current-day and historical food removal in the approved contexts;
- historical multi-add;
- weight check-in create/remove;
- Quick Log loading/success feedback;
- Photo/Barcode/Voice simulated handoff into Manual review;
- Manual logging/template save and template editing;
- template enable/disable/delete;
- multiple Auto-Log occurrences for one template;
- theme/accent selection;
- Profile section editing;
- Simulator scenario editing/reset/export feedback;
- notification/cookie settings;
- Free/Premium and other deterministic review fixtures.

## Validation boundary

Source validation proves the isolated code boundary, canonical component ownership and syntax/source contracts. It does **not** prove pixel-level visual parity or real browser/native rendering. Runtime screenshot comparison, web/PWA CanvasKit rendering, iOS/Android builds, physical-device safe-area/keyboard/back behavior and accessibility review remain separate validation gates and must be completed before the Preview can be treated as visually accepted or promoted into production migration.