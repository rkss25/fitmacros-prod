# fitmacros audit remediation checklist (revised)

## Phase 0 — release blockers
- [x] Implement real delete-account lifecycle: request, grace-period state, restore path, expiry handling, sign-out, and data purge.
- [x] Gate AdSense behind explicit stored consent. No ad script or request before consent exists.
- [x] Harden public form abuse controls with fail-closed origin policy, durable rate limiting, and bot protection.
- [x] Finish attachment upload/delivery for Contact and Feedback, or remove attachments until backend support exists.

## Phase 1 — pre-launch hardening
- [x] Add targeted tests for delete-account, consent-to-ad gating, and public submission abuse cases.
  - [x] Added focused coverage for consent-gated ad rendering, public submission transport/runtime handling, submission security helpers, and delete-account lifecycle helpers.
- [x] Review public trust text so product claims exactly match live behavior.
  - [x] Aligned delete-account, privacy, cookie, and public support/help text with the live Contact, Feedback, consent, and in-app deletion flows.
- [x] Add support/ops visibility for failed submissions and lifecycle errors.
  - [x] Added structured observability helpers and logging coverage for public submissions plus delete-account request, restore, and status outcomes.

## Phase 2 — stabilization
- [x] Thin oversized screens and stores that mix orchestration with rendering.
  - [x] Extract shared public document-style shells so `InfoPageScreen` and `ArticleDetailScreen` consume `PublicDocumentShell` instead of duplicating numbered section rendering.
  - [x] Extract `src/features/more/MoreScreen.jsx` menu sections and rows into feature-local shared components/config.
  - [x] Extract `src/features/history/HistoryScreen.jsx` day-card rendering and adjustment editor into feature-local shared components.
  - [x] Extract `src/features/dashboard/DashboardScreen.jsx` log section into a feature-local shared component.
  - [x] Extract `src/features/profile/ProfileScreen.jsx` sticky summary and onboarding baseline card into feature-local shared components.
  - [x] Extract `src/features/quick-log/QuickLogScreen.jsx` repeated Recent/Templates section shell behind a feature-local shared component.
  - [x] Thin `src/stores/dailyLogStore.js` by splitting read/write orchestration into dedicated action modules without changing the store API.
  - [x] Extract `src/features/templates/FoodLibraryScreen.jsx` overview and template-library presentation into feature-local shared components.
  - [x] Thin `src/stores/templateStore.js` by splitting template read and write orchestration into dedicated action modules without changing the store API.
  - [x] Thin `src/stores/billingStore.js` by splitting billing lifecycle/read-write orchestration into dedicated action modules without changing the store API.
  - [x] Thin one large store or another heavy authenticated screen without changing behavior.
  - [x] Thin `src/features/insights/components/InsightsTrendsSection.jsx` by extracting the trend slide deck and metric cards into dedicated feature-local components without changing behavior.
  - [x] Thin `src/features/projection/ProjectionSimulatorScreen.jsx` and `ProjectionInputsPanel.jsx` by extracting scenario orchestration into a hook and splitting projection input sections into dedicated feature-local components without changing behavior.
  - [x] Completed the remaining oversized authenticated screen/component thinning work that still belonged to Phase 2.
- [x] Standardize shared UI patterns: banners, cards, pills, page headers, form shells, and section rhythm.
  - [x] Standardize shared document-shell and hub-card usage across public document-style pages.
  - [x] Standardize More screen section/row presentation behind feature-local shared components.
  - [x] Standardize History screen day-card and adjustment-editor presentation behind feature-local shared components.
  - [x] Standardize Dashboard log-card section presentation behind a feature-local shared component.
  - [x] Standardize Profile sticky-summary and onboarding-baseline card presentation behind feature-local shared components.
  - [x] Standardize Quick Log section-shell presentation behind a feature-local shared component.
  - [x] Standardize Meals / Food Library overview and template-library presentation behind feature-local shared components.
  - [x] Continue shared banner/card/pill/page-header/form-shell normalization across remaining authenticated screens.
  - [x] Standardized Insights trend carousel ownership behind a dedicated slide-deck contract and shared metric-card module.
  - [x] Standardized Projection simulator input section ownership behind dedicated feature-local section components.
  - [x] Removed the landing-page mockup visual and centered the hero content so the primary headline, badge, CTAs, and support note now share one consistent hero rhythm.


**Phase 2 closeout note**
- The remaining approved stabilization work was completed through the Insights and Projection thinning pass. Further JSX→CSS migration, shared structural CSS ownership, and broader style normalization continue under Phase 3.
  - [x] Repaired Phase 3 public primitive CSS migration as a cumulative package from the latest uploaded repo, restoring `readiness:style-ownership` and the shared public primitive CSS-backed baseline without Dashboard, auth, routing, store, Firestore, or business-logic changes.
  - [x] Migrated shared `PublicGrid` structure from component-local generated CSS and inline style props into global CSS classes while preserving 1/2/3/4 column modes, divided mode, common gap values, tablet behavior, and mobile single-column behavior.
  - [x] Migrated `LandingScreen` page-owned structure from JSX style objects, inline style props, and component-local `<style>` into global CSS classes while preserving content, CTA routing callbacks, store availability cards, and landing analytics behavior; delivered cumulatively with the public primitive baseline to prevent shared-file rollback.
  - [x] Migrated `AboutScreen` page-owned structure from inline style props and component-local `<style>` into global CSS classes while preserving origin narrative, philosophy cards, differentiation copy, trust commitments, roadmap link behavior, CTA band, and analytics behavior.
  - [x] Migrated `FeaturesScreen` page-owned structure from JSX style objects, inline style props, and component-local `<style>` into global CSS classes while preserving deep-dive feature rows, feature tags, Free/Premium comparison cards, CTA band, navigation callbacks, and analytics behavior.
  - [x] Migrated `PricingScreen` page-owned structure from JSX style objects, inline style props, and component-local `<style>` into global CSS classes while preserving Free/Premium plan cards, Premium value badge, feature include/exclude markers, FAQ cards, CTA band, navigation callbacks, and pricing analytics behavior; delivered from the last verified clean Phase 3O baseline to prevent shared-file rollback.
  - [x] Migrated `ArticlesScreen` page-owned structure from JSX style objects, inline style props, and component-local `<style>` into global CSS classes while preserving article registry rendering, category/read-time metadata, title/excerpt/link copy, and article navigation callback; delivered from the last verified clean Phase 3P baseline to prevent shared-file rollback.
  - [x] Migrated `InfoPageScreen` page-owned structure from JSX style objects, inline style props, and component-local `<style>` into global CSS classes while preserving document shell rendering, support hub links, contact form, feedback form, signed-in cookie controls, consent sheet behavior, and navigation callbacks.
  - [x] Migrated `RoadmapScreen` page-owned structure from JSX style objects, inline style props, and component-local `<style>` into global CSS classes while preserving roadmap stage lists, stage descriptions, alternating section tone, feedback CTA navigation callback, and analytics behavior; this completes the public shared primitive and public page CSS ownership lane.

## Phase 3 — mobile foundation
- [ ] Move reusable visual styling out of JSX/JS style objects and into CSS-backed shared primitives.
  - [x] Began authenticated Today visual finalization by unifying calories and macros into one Daily Macro Status hero with animated macro bars and a stacked macro split bar.
  - [x] Started authenticated Today v2 visual structure by combining calories, macro progress bars, and macro split into one shared Daily Macro Status hero while leaving logs and auto-log behavior unchanged.
  - [x] Began Phase 3 shared primitive CSS migration by moving `InlineNotice` structural notice styling into global CSS classes while preserving screen-level dynamic overrides.
  - [x] Reclassified the shared authenticated entry-section CSS migration from the stabilization stream into Phase 3 groundwork; shared entry shell, list, stack, and History day-card structural rules now live in shared CSS classes.
  - [x] Migrated `EngineSmartInsightsList` shared authenticated guidance styling from JSX style objects and inline style props into a component-scoped CSS Module while preserving grouped/collapsible behavior, badge tone/status colors, and AnalyticsSectionFrame composition.
  - [x] Accelerated Phase 3 by moving high-leverage shared primitives and low-risk authenticated/public-adjacent screens into CSS Modules: `Card`, `Button`, `Tabs`, `IconActionGroup`, `MiniStatCard`, `CenteredLoader`, `MacroSplitPreview`, `FoodEntryRow`, `DateRangeControls`, `PremiumPlansScreen`, `LoginScreen`, `DeleteAccountScreen`, and `AppCrashScreen`.
  - [x] Continued Phase 3 shared/authenticated CSS ownership by migrating `MoreScreen`, `SearchFilterQuickAddHeader`, `BottomComposer`, `ProfileCommon`, and embedded `ProfileInformationSection` presentation styling into CSS Modules while preserving behavior.
- [x] Repaired the accelerated Phase 3 visual regressions reported after deployment: restored CSS Module loader animation keyframes, compacted `FoodEntryRow` typography/timestamp spacing, centered the Notifications empty state, aligned mini macro card icon treatment with chart badge styling, and removed the empty lazy onboarding Suspense frame without changing business logic.
- [x] Repaired Quick Log search/filter header visual drift from the Phase 3 CSS Module migration by restoring the approved input/filter/add-button styling while keeping CSS ownership in `SearchFilterQuickAddHeader.module.css`.
- [x] Refined the public landing hero store badges to a compact top-centered same-row App Store / Google Play treatment and explicitly restored the `FoodEntryRow` entry-title font to the approved 12px compact density without changing business logic.
- [x] Repaired Phase 3 quick-filter visual drift by restoring Quick Log/Templates filter casing, 12px compact typography, Add button weight, rounded search-box styling, and History/Insights date-range filter sizing while keeping CSS Module ownership.
- [x] Stabilized the full-suite onboarding gate path by letting `AuthenticatedShell` subscribe directly to the onboarding-completion selector, so profile-store completion immediately switches the authenticated surface from onboarding to app shell.
- [x] Stabilized the onboarding gate under the full test suite by preventing the account-deletion status check from holding the entire authenticated app on the loading surface while preserving the restore prompt takeover when a pending/deleted status resolves.
- [x] Repaired Today guidance / Insights analysis typography to match the compact 12px food-entry rhythm, standardized public/authenticated/loading `fitmacros` brand sizing, and stabilized the onboarding gate completion selector without changing business logic.
- [x] Corrected the remaining food-entry row typography to keep all visible row text at the approved 12px compact size and replaced the Google Play hero badge mark with a closer multicolor Play triangle.
- [ ] Reduce per-screen `<style>{css}</style>` ownership on public pages.
- [ ] Keep only truly dynamic values in JS styles; move structural rules to CSS classes.
  - [x] The shared authenticated entry-section path now keeps repeated shell/list/stack layout rules in CSS while leaving only dynamic values in JSX for row-based app surfaces.
- [ ] Continue extracting pure business logic into `src/domain` and `src/core/engine`.

## Phase 4 — cleanup and scale
- [ ] Remove committed build artifacts such as `dist/` unless intentionally required.
- [ ] Reconcile duplicate helper ownership across repo root and `functions/`.
- [ ] Delete obsolete style constants and placeholder TODO scaffolding after refactors land.
  - [x] Polished the public landing hero availability messaging with dedicated App Store / Google Play coming-soon cards instead of a single generic badge.
  - [x] Re-aligned the mobile public overlay navigation with the approved top-nav link set so desktop and mobile discovery menus stay in sync.
  - [x] Replaced article-detail numbered document rendering with a dedicated article-reading shell so public articles read like proper long-form content.
  - [x] Refined the landing hero availability cards into a smaller, quieter treatment with colored icons and restored startup/test stability by unblocking onboarding/app-shell rendering from the account-deletion status check.

  - [x] Refined the landing hero app badges to follow the approved store-badge reference, removed the unrequested value-strip icons, strengthened the authenticated onboarding/app-shell surface split, and thinned dashboard entry/feed orchestration into a dedicated feature-local hook.
  - [x] Reduced authenticated first-paint delay by removing templates from the blocking bootstrap path, replacing the blank app-screen suspense fallback, and deferring Today history prefetch until after initial render settles.

  - [x] Continued Phase 2 Food Library thinning by wiring `FoodLibraryScreen.jsx` to the existing `templateLibraryScreen.js` helper module for reusable template defaults, overview calculations, sorting helpers, form hydration, inline error styling, and success-copy ownership without changing behavior.
