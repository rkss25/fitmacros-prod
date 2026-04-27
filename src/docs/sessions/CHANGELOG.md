## Session: Phase 3T EngineSmartInsightsList CSS Module migration
**Date:** 2026-04-27
**Phase:** Phase 3 mobile foundation

### What changed
- Migrated `EngineSmartInsightsList` shared authenticated guidance styling from JSX style objects and inline style props into a dedicated CSS Module.
- Updated the focused `EngineSmartInsightsList` badge test to assert the new CSS Module class contract instead of relying on inline style assertions.
- Preserved the existing guidance list contract: hidden-empty behavior, grouped Today guidance, collapsible item toggles, badge labels, status/tone colors, and Card/AnalyticsSectionFrame composition.
- Kept the protected public Phase 3 lane untouched and verified clean before delivery.

### Why
- `EngineSmartInsightsList` is a shared authenticated UI component and a low-risk next target after the public Phase 3 lane was completed.
- Component-scoped CSS belongs in a CSS Module here because the guidance list styles are reusable for this shared UI component but are not broad app-wide design tokens.
- The badge test needed to follow the new CSS-owned contract so it continues protecting the distinction between consistency and adherence guidance without pulling those colors back into JSX.
- This continues the CSS variables + shared components + CSS Modules direction without redesigning Dashboard/Today, altering stores, or moving business logic.

### Scope
- shared authenticated guidance-list styling only
- focused guidance-list badge test assertion only
- no Dashboard / Today hero card changes
- no auth, routing, store, Firestore, billing, auto-log, analytics, or business-logic changes

---

## Session: Phase 3S RoadmapScreen CSS ownership migration
**Date:** 2026-04-26
**Phase:** Phase 3 mobile foundation

### What changed
- Migrated `RoadmapScreen` page-owned layout styling from JSX style objects, inline style props, and component-local `<style>` into global CSS classes.
- Preserved the existing Roadmap page contract: roadmap stage lists, stage descriptions, alternating section tone, feedback CTA navigation callback, and analytics effect.
- Completed the public shared primitive and public page CSS ownership lane.

### Why
- `RoadmapScreen` was the final remaining public-page CSS ownership file in the Phase 3 public lane.
- Moving its page-owned structure into CSS completes the public page readiness pass without redesigning the page or changing content data, routing callbacks, analytics, auth, stores, Firestore, auto-log, or business logic.
- This lets the next readiness work move out of public pages and into authenticated/shared app areas with a clean public baseline.

### Scope
- public Roadmap page styling only
- no Dashboard / Today changes
- no public content data changes
- no auth, routing, store, Firestore, auto-log, or business-logic changes

---

## Session: Phase 3R InfoPageScreen CSS ownership migration
**Date:** 2026-04-26
**Phase:** Phase 3 mobile foundation

### What changed
- Migrated `InfoPageScreen` page-owned layout styling from JSX style objects, inline style props, and component-local `<style>` into global CSS classes.
- Preserved the existing Info page contract: document shell rendering, support hub links, contact form, feedback form, signed-in cookie controls, consent sheet behavior, and navigation callbacks.
- Kept the protected public shared primitive baseline plus Landing, About, Features, Pricing, and Articles migrations intact.

### Why
- `InfoPageScreen` was the largest remaining public-page CSS ownership hotspot after `ArticlesScreen`.
- Moving its page-owned structure into CSS continues Phase 3 without redesigning the page or changing content data, auth state checks, consent behavior, routing callbacks, stores, Firestore, auto-log, or business logic.
- This keeps public page refinement grounded in reusable CSS-backed structure.

### Scope
- public Info/Support page styling only
- no Dashboard / Today changes
- no public content data changes
- no auth, routing, store, Firestore, auto-log, consent, or business-logic changes

---

## Session: Phase 3Q ArticlesScreen cumulative-safe CSS ownership migration
**Date:** 2026-04-26
**Phase:** Phase 3 mobile foundation

### What changed
- Migrated `ArticlesScreen` page-owned layout styling from JSX style objects, inline style props, and component-local `<style>` into global CSS classes.
- Preserved the existing Articles page contract: page header, article registry rendering, category/read-time metadata, title/excerpt/link copy, and article navigation callback.
- Delivered from the last verified clean Phase 3P state so the protected public primitive, Landing, About, Features, and Pricing migrations stay intact.

### Why
- `ArticlesScreen` was the largest remaining public-page CSS ownership hotspot after `PricingScreen`.
- The latest uploaded ZIP path showed partial rollback in protected Phase 3 files, so this package is intentionally cumulative-safe to avoid reintroducing older JSX-owned public implementations.
- This continues Phase 3 without redesigning the page or changing content data, routing callbacks, auth, stores, Firestore, auto-log, or business logic.

### Scope
- public Articles page styling plus protected Phase 3 public baseline preservation
- no Dashboard / Today changes
- no public content data changes
- no auth, routing, store, Firestore, auto-log, or business-logic changes

---

## Session: Phase 3P PricingScreen cumulative-safe CSS ownership migration
**Date:** 2026-04-26
**Phase:** Phase 3 mobile foundation

### What changed
- Migrated `PricingScreen` page-owned layout styling from JSX style objects, inline style props, and component-local `<style>` into global CSS classes.
- Preserved the existing Pricing page content contract: Free/Premium plan cards, Premium value badge, feature include/exclude markers, FAQ cards, CTA band, feature/login navigation callbacks, and pricing analytics effect.
- Delivered from the last verified clean Phase 3O state so the protected public primitive, Landing, About, and Features migrations stay intact.

### Why
- `PricingScreen` was the largest remaining public-page CSS ownership hotspot after `FeaturesScreen`.
- The uploaded ZIP set contained partial rollback in protected Phase 3 files, so this package is intentionally cumulative-safe to prevent reintroducing older JSX-owned public page implementations.
- This continues Phase 3 without redesigning the page or changing copy, routing callbacks, analytics, auth, stores, Firestore, auto-log, or business logic.

### Scope
- public Pricing page styling plus protected Phase 3 public baseline preservation
- no Dashboard / Today changes
- no public content data changes
- no auth, routing, store, Firestore, auto-log, or business-logic changes

---

## Session: Phase 3O FeaturesScreen CSS ownership migration
**Date:** 2026-04-26
**Phase:** Phase 3 mobile foundation

### What changed
- Migrated `FeaturesScreen` page-owned layout styling from JSX style objects, inline style props, and component-local `<style>` into global CSS classes.
- Preserved the existing Features page content contract: page header, deep-dive feature rows, feature tags, Free/Premium comparison cards, CTA band, pricing/login navigation callbacks, and analytics effect.
- Kept the protected public shared primitive baseline plus Landing and About migrations intact.

### Why
- `FeaturesScreen` was the largest remaining public-page CSS ownership hotspot after `LandingScreen` and `AboutScreen`.
- Moving its page-owned structure into CSS continues Phase 3 without redesigning the page or changing copy, routing callbacks, analytics, auth, stores, Firestore, auto-log, or business logic.
- This keeps public page refinement grounded in reusable CSS-backed structure.

### Scope
- public Features page styling only
- no Dashboard / Today changes
- no public content data changes
- no auth, routing, store, Firestore, auto-log, or business-logic changes

---

## Session: Phase 3N AboutScreen CSS ownership migration
**Date:** 2026-04-26
**Phase:** Phase 3 mobile foundation

### What changed
- Migrated `AboutScreen` page-owned layout styling from inline style props and component-local `<style>` into global CSS classes.
- Preserved the existing About page content contract: origin narrative, philosophy cards, differentiation copy, trust commitments, roadmap link behavior, CTA band, and analytics effect.
- Kept the public shared primitive baseline intact and untouched.

### Why
- `AboutScreen` was the largest remaining public-page CSS ownership hotspot after `LandingScreen`.
- Moving its page-owned structure into CSS continues Phase 3 without redesigning the page or changing copy, routing callbacks, analytics, auth, stores, Firestore, auto-log, or business logic.
- This keeps public page refinement grounded in reusable CSS-backed structure.

### Scope
- public About page styling only
- no Dashboard / Today changes
- no public content data changes
- no auth, routing, store, Firestore, auto-log, or business-logic changes

---

## Session: Phase 3M LandingScreen cumulative-safe CSS ownership migration
**Date:** 2026-04-26
**Phase:** Phase 3 mobile foundation

### What changed
- Migrated `LandingScreen` page-owned layout styling from JSX style objects, inline style props, and component-local `<style>` into global CSS classes.
- Repackaged the delivery cumulatively with the public shared primitive baseline and `PublicGrid` migration to prevent shared-file rollback.
- Preserved the existing landing content contract: hero headline, hero subtitle, CTA routing callbacks, app-store coming-soon cards, value strip, philosophy cards, feature cards, CTA band, and landing analytics behavior.

### Why
- `LandingScreen` was the largest remaining public-page style ownership hotspot after the public shared primitive lane was cleaned.
- Because shared files such as `globals.css` and docs can roll back earlier work if delivered from an isolated copy, this package intentionally includes the cumulative public primitive baseline plus the Landing migration.
- This continues Phase 3 without redesigning the page or changing copy, routing, analytics, auth, stores, Firestore, auto-log, or business logic.

### Scope
- public landing page styling and cumulative Phase 3 public primitive preservation only
- no Dashboard / Today changes
- no public content data changes
- no auth, routing, store, Firestore, auto-log, or business-logic changes

---

## Session: Phase 3L PublicGrid CSS ownership migration
**Date:** 2026-04-26
**Phase:** Phase 3 mobile foundation

### What changed
- Migrated the final shared public primitive `PublicGrid` away from component-local generated CSS and inline style props into global CSS classes.
- Preserved the current public grid contract: 1/2/3/4 column modes, divided mode, common gap values, tablet behavior, and mobile single-column behavior.
- Kept unsupported `cols` and `gap` values normalized to safe defaults instead of reintroducing inline/generated CSS.

### Why
- `PublicGrid` was the last remaining shared public primitive with JS-owned styling after the cumulative Phase 3 repair.
- Moving it into CSS completes the public shared primitive lane without touching page content, Dashboard, auth, routing, stores, Firestore, auto-log, or business logic.
- This prevents future handoffs from relying on component-local CSS generation for public layout structure.

### Scope
- shared public responsive grid styling only
- no Dashboard / Today changes
- no public page content changes
- no auth, routing, store, Firestore, auto-log, or business-logic changes

---

## Session: Phase 3 cumulative public primitive repair
**Date:** 2026-04-26
**Phase:** Phase 3 mobile foundation / repair

### What changed
- Rebuilt the Phase 3 public shared primitive CSS ownership work cumulatively from the latest uploaded repo.
- Restored the missing `readiness:style-ownership` script and package command.
- Migrated the public chrome and public shared primitive structure into CSS-backed classes in one cumulative package:
  - `PublicChrome`
  - `PublicArticleShell`
  - `PublicHero`
  - `PublicFormField`
  - `PublicDocumentShell`
  - `PublicPageHeader`
  - `PublicCtaBand`
  - `PublicSectionIntro`
  - `PublicAuthShell`
  - `PublicButton`
  - `PublicCard`
  - `PublicPageShell`
  - `PublicSection`

### Why
- A previous isolated handoff did not preserve the accumulated Phase 3 state and could roll back earlier CSS migrations through shared files like `globals.css`.
- This package is intentionally cumulative so applying it once restores the agreed Phase 3 public primitive baseline from the actual latest repo.
- Future Phase 3 packages must build from the uploaded repo plus this cumulative state, not from isolated working copies.

### Scope
- Phase 3 public shared primitives and readiness tooling only
- no Dashboard / Today changes
- no public content changes
- no auth, routing, store, Firestore, auto-log, or business-logic changes

---

## Session: Today Daily Macro Status hero pass
**Date:** 2026-04-25
**Phase:** Authenticated view finalization

### What changed
- Reworked the Today overview card into a unified `Daily Macro Status` hero that combines calories, macro progress bars, and macro split in one primary surface.
- Removed the separate Today highlights grid from the Dashboard render path so calories and macros no longer compete as separate dashboard cards.
- Kept logs unchanged for this pass so meal-section logs and icon-based food thumbnails can be handled safely in a follow-up pass.

### Why
- Modern macro trackers usually make calories and macros feel like one daily status surface instead of separate analytics widgets.
- This improves screenshot value and product polish while keeping the change local to the Dashboard view.

### Scope
- Today/Dashboard visual structure only
- no auto-log, Firestore, auth, routing, store, or business-logic changes
- no food thumbnail implementation yet; auto-log indicator behavior remains separate from future food thumbnails

---

## Session: Today v2 daily macro status hero
**Date:** 2026-04-25
**Phase:** Phase 3 authenticated design foundation

### What changed
- Reworked the Today overview hero into one Daily Macro Status card that combines calorie status, macro progress bars, and macro split in a single product-first surface.
- Removed the separate Highlights section from Today so the top of the dashboard reads as one daily status moment instead of five disconnected analytics cards.
- Kept logs, auto-log behavior, guidance, stores, routing, and Firestore behavior unchanged.

### Why
- Modern macro trackers usually make the daily calorie and macro read feel like one focused dashboard moment.
- This gives fitmacros a stronger screenshot-ready authenticated surface without adding food images, upload complexity, or a broad redesign.

### Scope
- Today/Dashboard visual structure only
- no meal-section logs yet
- no icon-thumbnail implementation yet
- no auto-log, business logic, or persistence changes

---

## Session: Phase 3 shared notice primitive CSS migration
**Date:** 2026-04-25
**Phase:** Phase 3 mobile foundation

### What changed
- Rebuilt `InlineNotice` as a proper shared notice primitive that supports children, title/description copy, variants, actions, compact mode, className, and screen-level style overrides.
- Moved reusable InlineNotice structural styling into `src/styles/globals.css` under `fm-inline-notice` classes.
- Added focused component coverage for InlineNotice rendering and variant/action behavior.

### Why
- The readiness plan has moved into Phase 3, where reusable visual styling should move out of JSX style objects into CSS-backed shared primitives.
- `InlineNotice` was a low-risk shared primitive target because it is used by authenticated error surfaces and already accepts dynamic screen-level overrides.

### Scope
- shared notice primitive only
- no auto-log, auth, bootstrap, routing, or store changes

---

## Session: Auto-log retry recovery after template changes
**Date:** 2026-04-20
**Phase:** Phase 2 stability fix

### What changed
- Fixed a recurring auto-log drift where additional template changes made while reconciliation was already running could be skipped until another later trigger
- Taught app bootstrap to retry reconciliation after the in-flight reconcile finishes when the template set changed during that window
- Updated the recurring setup success copy so it reflects the live auto-log implementation instead of calling it pending

### Why
- The app could reconcile an older template signature, then miss a follow-up same-session template change because the bootstrap effect did not re-run when `autoLogReconciling` returned to false
- This could leave only a subset of due recurring meals logged for the day even though the saved template schedule was correct

### Scope
- auto-log reconciliation retry behavior
- recurring setup success copy
- targeted hook regression test

---

## Session: Phase 2 completion batch — Insights and Projection thinning
**Date:** 2026-04-20
**Phase:** Phase 2 completion

### What changed
- Extracted `InsightsTrendsSection` mobile/desktop deck ownership into `InsightsTrendSlideDeck` and moved the metric-card implementations into `InsightsTrendMetricCards`
- Extracted Projection simulator scenario orchestration into `useProjectionScenarioController`
- Split `ProjectionInputsPanel` into dedicated section components for body/goal, macro inputs, planning/execution, and quick actions
- Reconciled the readiness checklist cumulatively and closed the remaining Phase 2 items without removing earlier approved entries

### Why
- The remaining stabilization work was still concentrated in heavy authenticated insights and projection surfaces
- This pass finishes the real Phase 2 goal of thinning oversized screens/components and standardizing ownership before moving on to Phase 3 styling work

### Scope
- no business-logic changes
- no CSS migration work
- no redesign
- preserves existing runtime behavior

---

## Session: Phase 2 billing store thinning
**Date:** 2026-04-19
**Phase:** stabilization

### What changed
- Extracted billing state helpers into `src/stores/billingStore.helpers.js`
- Extracted billing lifecycle/read-write orchestration into `src/stores/billingStore.actions.js`
- Reduced `src/stores/billingStore.js` to a thinner store shell while preserving the existing store API and auth-event bridge behavior
- Appended the new Phase 2 checklist bullet without removing any earlier approved progress

### Why
- `src/stores/billingStore.js` was still a mixed-responsibility store combining subscription normalization, listener lifecycle, snapshot refresh, and usage-access helpers in one file
- The next correct Phase 2 move was another store-thinning pass instead of more JSX-to-CSS migration work
- The readiness checklist must remain cumulative so approved work is never replaced by newer updates

### Scope
- `src/stores/billingStore.js`
- `src/stores/billingStore.helpers.js`
- `src/stores/billingStore.actions.js`
- `src/docs/readiness/fitmacros_audit_checklist_v2.md`
- `src/docs/sessions/CHANGELOG.md`

---

## Session: Phase 2 template store thinning
**Date:** 2026-04-19
**Phase:** stabilization

### What changed
- Extracted template read orchestration into `src/stores/templateStore.readActions.js`
- Extracted template write orchestration into `src/stores/templateStore.writeActions.js`
- Reduced `src/stores/templateStore.js` to a thinner store shell while preserving the existing store API
- Appended the new Phase 2 checklist bullet without removing any earlier approved progress

### Why
- `src/stores/templateStore.js` was still a mixed-responsibility store combining read and write orchestration in one file
- The next correct Phase 2 move was more store thinning, not additional JSX-to-CSS migration work
- The readiness checklist must remain cumulative so approved work is never replaced by newer updates

### Scope
- `src/stores/templateStore.js`
- `src/stores/templateStore.readActions.js`
- `src/stores/templateStore.writeActions.js`
- `src/docs/readiness/fitmacros_audit_checklist_v2.md`
- `src/docs/sessions/CHANGELOG.md`

---

## Session: Food library screen thinning and checklist preservation
**Date:** 2026-04-19
**Phase:** Phase 2 stabilization

### What changed
- Extracted the Food Library overview panel into a feature-local shared component
- Extracted the templates list section into a feature-local shared component
- Preserved cumulative Phase 2 checklist progress by appending missing approved bullets instead of replacing prior updates

### Why
- `FoodLibraryScreen.jsx` was still oversized and mixing orchestration with reusable presentation blocks
- The next correct Phase 2 move was further screen thinning without crossing back into CSS migration work
- The readiness checklist needed to remain append-only so approved progress is never lost in later passes

### Scope
- `src/features/templates/FoodLibraryScreen.jsx`
- `src/features/templates/components/TemplateLibraryOverviewCard.jsx`
- `src/features/templates/components/TemplateLibrarySection.jsx`
- `src/docs/readiness/fitmacros_audit_checklist_v2.md`
- `src/docs/sessions/CHANGELOG.md`

---

## Session: Phase 2 daily log store thinning and phase-boundary correction
**Date:** 2026-04-19
**Phase:** stabilization

### What changed
- Extracted `dailyLogStore` read and write action groups into dedicated store modules while keeping the existing store API intact
- Re-evaluated the recent shared authenticated entry-section work so the component-contract side stays tracked under Phase 2 and the JSX-to-CSS side is explicitly tracked under Phase 3 groundwork
- Appended the new Phase 2 and Phase 3 checklist detail without removing any earlier approved progress

### Why
- `src/stores/dailyLogStore.js` was still one of the largest mixed-responsibility stores in the repo
- Phase 2 should stay focused on thinning oversized screens/stores and shared component contracts, while the JSX-dependency reduction stream belongs under Phase 3
- The readiness checklist must remain cumulative so approved progress is never lost during reclassification

### Scope
- `src/stores/dailyLogStore.js`
- `src/stores/dailyLogStore.readActions.js`
- `src/stores/dailyLogStore.writeActions.js`
- readiness/checklist documentation correction only
- no business-logic changes

---

## Session: Phase 2 profile screen extraction
**Date:** 2026-04-19
**Phase:** stabilization

### What changed
- Extracted the Profile sticky summary into a feature-local shared component
- Extracted the onboarding baseline card into a feature-local shared component
- Appended the new Profile extraction progress to the readiness checklist without removing prior Phase 0, Phase 1, or Phase 2 detail bullets

### Why
- `ProfileScreen.jsx` still mixed orchestration with reusable summary and baseline-card presentation
- The readiness checklist must stay cumulative so approved progress is never replaced by newer entries
- This keeps Phase 2 moving with another low-risk screen-side extraction instead of jumping into a large store refactor

### Scope
- profile screen presentation extraction only
- readiness/checklist documentation append only
- no business-logic changes
- no store changes

---

## Session: landing hero simplification and checklist preservation
**Date:** 2026-04-19
**Phase:** stabilization

### What changed
- Removed the landing-page mockup visual from the hero section
- Center-aligned the landing hero badge, headline, supporting copy, CTAs, and note on all viewport sizes
- Restored the readiness checklist to keep Phase 1 detail bullets cumulative while appending the latest Phase 2 landing-hero update

### Why
- The hero still carried a mockup-style visual that no longer matched the simpler product-first direction
- The hero content needed one centered focal point instead of split attention between copy and a decorative device mockup
- The readiness checklist must remain append-only so approved progress is never lost in future handoffs

### Scope
- landing hero presentation only
- readiness/checklist documentation correction only
- no routing changes
- no business-logic changes

---

## Session: Phase 2 dashboard screen extraction
**Date:** 2026-04-19
**Phase:** stabilization

### What changed
- Extracted the Dashboard logs section into a feature-local shared component
- Kept Dashboard screen behavior the same while reducing repeated section/card rendering inside `DashboardScreen.jsx`
- Restored the readiness checklist to be cumulative for all approved Phase 0, Phase 1, and Phase 2 progress so later entries append instead of replacing earlier work

### Why
- Dashboard still mixed orchestration with repeated section-level rendering
- The Phase 2 checklist had drifted and no longer reflected all approved stabilization work, which created handoff risk
- This pass keeps the repo aligned with the approved append-only progression rule

### Scope
- dashboard feature presentation extraction only
- readiness/checklist documentation correction only
- no business-logic changes
- no store changes

---

- Added shared authenticated-screen scroll reset through `ContentFrame` so navigating between app routes always reopens at the top, matching the public-page navigation behavior without screen-specific hacks.
- Unified authenticated More > About with the production public About screen so the same product/company story appears in both contexts, and hardened the onboarding gate integration test to reflect the current authenticated-shell transition contract.
## Session: public polish hardening patch
**Date:** 2026-04-14
**Phase:** public UI refinement

### What changed
- Removed duplicate numbering from Terms and Privacy section headings because numbering is already rendered by the shared legal document shell
- Added a subtle shared public-page content enter transition in `src/components/layout/PublicChrome.jsx`
- Restored theme-sized form controls on larger viewports while forcing `16px` control text on smaller/mobile viewports to prevent zoom and keep control types visually consistent
- Extended shared control-class coverage to public form fields and onboarding date selects
- Updated stale Login screen tests to match the current approved screen copy and CTAs
- Added critical startup styles in `index.html` to reduce the visible unstyled flash before the app bundle mounts

### Why
- The public pages were visually close to production but still had a few small consistency and startup-quality issues
- Mobile form controls needed a clearer shared contract: theme sizing on larger screens, `16px` on smaller screens
- Login tests had drifted behind the current implementation and were failing for outdated expectations

### Scope
- public pages and shared input styling only
- no business-logic changes
- no data-model changes

---

# FitMacros — Session CHANGELOG

---

## Session: Phase 5A docs hygiene cleanup
**Date:** 2026-04-02
**Phase:** Cleanup / documentation hygiene

### What changed
- Moved `analytics-system-g2.md` from repo root into `src/docs/architecture/analytics-system-g2.md`
- Refreshed `src/docs/README.md` so it matches the actual docs structure and canonical-doc rules
- Kept `src/docs/architecture/stripe-firebase.md` as the billing canonical doc and removed duplicate billing setup doc
- Kept `src/docs/architecture/firestore-rules.md` as the canonical Firestore rules doc and removed the duplicate spec file
- Kept `src/docs/operations/stripe-runbook.md` and `src/docs/operations/observability-runbook.md` as the canonical runbooks and removed duplicate architecture copies
- Kept `src/docs/architecture/auto-log.md` as the canonical auto-log doc and removed the duplicate detailed doc
- Removed the stale generated file header from `src/docs/architecture/firestore-rules.md`

### Why
- fitmacros documentation had drifted into duplicate files with different names for the same content
- one active engineering doc still lived at repo root even though the repo now treats `src/docs/` as the documentation hub
- the docs index no longer matched the current structure, which made future handoffs less reliable

### Scope
- docs only
- no runtime code change
- no routing change
- no UI change
- no business logic change

---

---

## Session: G5 growth pages render hotfix
**Date:** 2026-04-01
**Phase:** G5 follow-up hotfix

### What changed
- Restored `src/features/public/FeaturesScreen.jsx` to the stable implementation
- Restored `src/features/public/PricingScreen.jsx` to the stable implementation
- Included `src/components/layout/ContentPageScreen.jsx` to keep the growth page render contract aligned

### Why
The previous combined hotfix introduced a render-time regression on `/features` and `/pricing`.
This hotfix only restores the stable render path for the two growth pages.

### Scope
- fixes render breakage only
- no routing change
- no analytics change
- no consent change
- no UI redesign


---

## Session: Consent banner auth gating hotfix
**Date:** 2026-04-01
**Phase:** G3 follow-up hotfix

### What changed
- Updated `src/components/consent/ConsentBanner.jsx` so the consent banner only renders for authenticated users

### Why
-The consent banner was appearing again after logout because it still rendered for anonymous viewers.
-For fitmacros, consent prompting should happen only for logged-in users where analytics can actually apply.

### Scope
- fixes consent banner visibility only
- no routing change
- no analytics runtime change
- no storage schema change
- no UI redesign

---

## Session: G5 public growth completion pass
**Date:** 2026-04-01
**Phase:** G5 completion

### What changed
- Updated `src/components/layout/ContentPageScreen.jsx` to render a shared action slot above the page header
- Updated `src/features/public/FeaturesScreen.jsx` to accept and pass through the shared action slot
- Updated `src/features/public/PricingScreen.jsx` to accept and pass through the shared action slot
- Verified the existing G5 SEO assets already include `/features` and `/pricing` in metadata, sitemap, and robots coverage

### Why
- Logged-in users were missing the shared header back button on `/features` and `/pricing` even though the existing More-context flow already passed the correct action into those screens
- The missing render path lived in the shared content layout, so the back button could not appear with the same implementation used by FAQ and the other public pages

### Scope
- completes the shared logged-in back-button path for G5 public growth screens
- preserves the existing public growth pages, routing, analytics, and consent behavior
- no new UI pattern
- no routing architecture change\n\n## 2026-04-01 — More screen local style upgrade

- Moved the More screen section labels for `APP`, `HELP`, and `COMPANY & LEGAL` outside their cards so the sections are defined before the grouped rows.
- Preserved the existing card, row, and navigation patterns instead of introducing a separate screen-specific UI system.
- Carried forward the approved logged-in G5 CTA behavior so `Open app` and cross-navigation inside More stay in-app without a full page reload.\n

## 2026-04-01 — Macro Split highlight test expectation fix

- Updated `highlightsWidgets.test.js` so the Macro Split widget assertions match the current approved output format.
- The test now expects all macro percentages on the detail line and calories only on the summary line.
- No production widget logic was changed.

## 2026-04-01 — Insights reference cleanup after reset

- Removed stale `uiStore` imports and state/actions that still referenced deleted insights widget modules.
- Removed matching insights widget selectors from `uiStore.selectors.js`.
- Kept the bare-minimum `InsightsScreen.jsx` route/tab in place so Insights remains available for future rebuild work without the deleted internals.

---

## Session: Public landing and articles follow-up polish
**Date:** 2026-04-21
**Phase:** G5 follow-up polish

### What changed
- Updated `src/features/public/LandingScreen.jsx` to replace the single “iOS & Android coming soon” pill with two dedicated store availability cards for App Store and Google Play.
- Updated `src/features/public/publicNavConfig.js` so the mobile overlay navigation stays aligned with the public top navigation links.
- Added `src/features/public/components/layout/PublicArticleShell.jsx` and updated `src/features/public/ArticleDetailScreen.jsx` so article pages render as article-style reading surfaces instead of numbered document cards.

### Why
- The landing hero needed a more deliberate “coming soon” presentation for the mobile apps.
- The mobile overlay menu had drifted from the approved top-nav link set.
- The article detail experience read like a numbered checklist instead of a proper article surface.

### Scope
- public growth surface polish only
- no auth flow change
- no analytics change
- no routing architecture change
- no business-logic change


## Session: Landing refinement and startup/test follow-up
**Date:** 2026-04-21
**Phase:** Phase 2 follow-up

### What changed
- Updated `src/features/public/LandingScreen.jsx` to tighten the app-availability cards, move them higher in the hero, and add restrained colored icon treatment.
- Updated `src/app/App.jsx` so the account-deletion status check no longer blocks onboarding/app-shell rendering during startup.
- Updated `src/lib/firebase/dailyLogRepo.js` to restore `buildAutoLogEntryWritePayload` and reuse it for auto-log writes so backfilled `loggedAt` timestamps remain preserved.

### Why
- The landing hero cards were visually oversized and too noisy for the approved public surface.
- Startup tests were hanging on the global loading state because the account-deletion check was being treated as a render-blocking bootstrap dependency.
- The daily-log repo test contract expected the auto-log write payload helper to exist and to preserve historical slot timestamps.

### Scope
- focused landing hero polish
- startup gating/test stabilization
- auto-log write-payload restoration only
- no routing architecture change
- no unrelated business-logic refactor


---

## Session: Hero badge alignment and dashboard entries thinning
**Date:** 2026-04-21
**Phase:** Phase 2 follow-up

### What changed
- Updated `src/features/public/LandingScreen.jsx` so the hero app badges now follow the supplied App Store / Google Play reference more closely and removed the unrequested value-strip icons below the hero.
- Updated `src/app/AuthenticatedShell.jsx` to separate onboarding and app-shell surfaces into distinct keyed authenticated boundaries.
- Thinned `src/features/dashboard/DashboardScreen.jsx` by extracting dashboard entry/feed orchestration into `useDashboardEntriesController.js` and moving the dismiss style into `dashboardScreen.utils.js`.

### Why
- The hero badge treatment needed to match the approved visual reference more closely.
- The authenticated onboarding-to-app-shell transition still needed a stronger surface boundary reset.
- Dashboard still held a small amount of feature-local orchestration that belonged outside the screen shell.

### Scope
- hero-only public landing refinement
- authenticated shell transition hardening
- dashboard thinning only
- no routing redesign
- no business-logic change


---

## Session: First-paint authenticated loading optimization
**Date:** 2026-04-21
**Phase:** Phase 2 performance follow-up

### What changed
- Updated `src/lib/hooks/useAppBootstrap.js` so templates start loading immediately but no longer block the first authenticated shell render.
- Updated `src/components/layout/AppShell.jsx` to replace the blank lazy-screen fallback with a lightweight authenticated loading placeholder and to defer full-tab preloading until after initial render settles.
- Updated `src/features/dashboard/DashboardScreen.jsx` to stop the immediate redundant today refresh and move 7-day history prefetch into background idle work.

### Why
- The authenticated startup path was showing a long full-screen loader, then a blank Today center panel, before the screen fully resolved.
- The goal of this pass was to improve first paint without changing business logic.

### Scope
- authenticated first-paint optimization only
- no routing change
- no auto-log rule change
- no UI redesign

---

## Session: Food Library helper ownership thinning
**Date:** 2026-04-25
**Phase:** Phase 2 follow-up

### What changed
- Updated `src/features/templates/FoodLibraryScreen.jsx` to reuse the existing feature-local `templateLibraryScreen.js` helpers for template defaults, category/filter options, overview calculations, timestamp sorting, form hydration, inline error styling, and template save success copy.

### Why
- Food Library still duplicated helper logic that already belonged to a feature-local utility module, keeping the screen larger than needed.
- This continues Phase 2 screen-thinning without touching auth, bootstrap, auto-log, Firestore, or shared runtime behavior.

### Scope
- Food Library ownership cleanup only
- no UI redesign
- no store contract changes
- no business-logic changes

---

## Session: Phase 3 accelerated CSS ownership pass
**Date:** 2026-04-27
**Phase:** Phase 3 accelerated pass

### What changed
- Migrated shared UI primitives `Card`, `Button`, `Tabs`, `IconActionGroup`, `MiniStatCard`, `CenteredLoader`, `MacroSplitPreview`, `FoodEntryRow`, and `DateRangeControls` toward CSS Module-owned styling.
- Migrated low-risk feature screens/components `PremiumPlansScreen`, `LoginScreen`, `DeleteAccountScreen`, and `AppCrashScreen` into component-scoped CSS Modules.
- Preserved dynamic values as CSS variables or component props where the value is runtime-driven, including loader min-height, macro colors, macro segment widths, action-lane offsets, and caller-provided style overrides.
- Updated the focused Button test to assert the full-width CSS class instead of an inline width style.

### Why
- The Phase 3 cadence was too slow for launch timing, so this pass converts a wider set of shared/authenticated surfaces without touching sensitive Dashboard/Today hero cards.
- Shared UI primitives are higher-leverage than one-off screen hacks because they reduce JSX-owned styling across many downstream screens.

### Scope
- CSS ownership migration only
- no Tailwind
- no routing, auth, Firestore, billing, analytics, auto-log, or domain logic changes
- protected public Phase 3 files were rechecked and remained clean

---

## Session: Phase 3 accelerated pass regression repair
**Date:** 2026-04-27
**Phase:** Phase 3 regression repair

### What changed
- Restored the full-screen loader dot animation by keeping the CSS Module-owned animation keyframes local to `CenteredLoader.module.css`.
- Re-tightened `FoodEntryRow` typography back to the compact entry scale and increased the timestamp/action lane separation for log rows.
- Realigned the Notifications empty state with the centered shared empty-state treatment used elsewhere.
- Brought `MiniStatCard` and macro split labels closer to the Insights chart icon badge treatment without changing chart data or macro calculations.
- Replaced the lazy onboarding import with the direct onboarding screen import in `AuthenticatedShell` to avoid an empty Suspense frame during onboarding-gate tests and onboarding render handoff.

### Why
- The accelerated CSS ownership pass moved too much visual styling at once and caused visible regressions in login loading, food-entry density, notification empty-state alignment, and macro preview icon treatment.
- This repair keeps the CSS Module direction but restores the approved compact/consistent UI behavior.

### Scope
- regression repair only
- no auth behavior change
- no Firestore, billing, analytics, auto-log, routing, or domain logic changes
- protected public Phase 3 files were not modified


## Session: Phase 3 public hero badge and food-entry typography refinement
**Date:** 2026-04-27
**Phase:** Phase 3 follow-up refinement

### What changed
- Restored the compact `FoodEntryRow` entry title size explicitly to `12px` so food names in Today, History, Quick Log, and template/library-adjacent entry rows match the approved compact density.
- Reworked the public landing hero store badges to a top-centered two-badge row that follows the approved App Store / Google Play reference more closely.
- Kept the landing store badges on one row at smaller screen widths while reducing their size so they stay compact instead of dropping below the hero CTAs.

### Why
- The previous CSS Module migration still left the food-entry name at a token size that rendered as `14px` in the live app, which was visibly larger than the approved row density.
- The hero store cards were positioned below the CTAs and their visual treatment did not match the requested store-badge direction.

### Scope
- small UI refinement only
- no auth, store, routing, Firestore, analytics, or business-logic changes
- protected public files remain JSX-style clean


## Session: Phase 3 food-entry row and Google Play badge correction
**Date:** 2026-04-27
**Phase:** Phase 3 follow-up correction

### What changed
- Corrected `FoodEntryRow` typography so the visible row text — food name, category/serving text, nutrition summary, date, and time — uses the same explicit 12px compact size.
- Replaced the landing hero Google Play mark with a closer multicolor Play badge triangle so it better matches the approved reference badge direction.

### Why
- The prior correction only fixed the food name and left the rest of the row text on token sizing, which still rendered too large/inconsistent in the deployed view.
- The previous Google Play SVG did not visually match the reference badge icon closely enough.

### Scope
- small visual correction only
- no auth, routing, store, Firestore, analytics, billing, auto-log, or domain logic changes


## Session: Phase 3 guidance typography and brand consistency repair
**Date:** 2026-04-27
**Phase:** Phase 3 follow-up refinement

### What changed
- Aligned the shared `EngineSmartInsightsList` typography used by Today guidance and Insights analysis with the compact 12px food-entry rhythm, using clearer text colors and tighter line-height.
- Standardized the `fitmacros` brand wordmark size across the public top navigation, authenticated top navigation, and full-screen loading surface.
- Added a boolean onboarding-completion selector so the authenticated shell reacts directly to onboarding completion changes and the deep-link onboarding gate test can move from onboarding into the app shell reliably.

### Why
- Today guidance and Insights analysis were visually dull compared with the approved compact food-entry typography.
- The public/authenticated top-nav brand sizes drifted from the loading brand size.
- The onboarding gate test showed the UI staying on the onboarding branch after the profile store was updated to completed.

### Scope
- small UI consistency and test-stability repair only
- no Firestore, billing, analytics, auto-log, routing, or domain logic changes


## Session: Full-test onboarding gate stabilization
**Date:** 2026-04-27
**Phase:** Phase 3 regression repair

### What changed
- Removed account-deletion status loading from the global app loading gate so onboarding/app-shell rendering is not blocked by the asynchronous deletion-status check.
- Kept the pending/deleted account restore prompt behavior intact once the status resolves.

### Why
- Full `npm run test` exposed a timing issue where the onboarding gate could remain on the loading surface while the account-deletion status check was still pending.
- The deletion-status check should not prevent the onboarding gate from rendering; it only needs to take over the authenticated surface if a pending/deleted status is actually returned.

### Scope
- onboarding-gate/runtime loading stabilization only
- no auth, Firestore, billing, analytics, auto-log, routing, typography, or visual redesign changes

---

## Session: Phase 3 shared/authenticated CSS ownership continuation
**Date:** 2026-04-27
**Phase:** Phase 3 continuation

### What changed
- Migrated `MoreScreen` menu structure from local JSX style objects into `MoreScreen.module.css` while preserving all nested More routes, sign-out handling, cookie preferences, premium simulator gating, and public-page sub-screen behavior.
- Migrated `SearchFilterQuickAddHeader` search/filter layout and action treatment into a component-scoped CSS Module while keeping caller-provided card styling as the only extension point.
- Migrated `BottomComposer` modal/bottom-sheet shell layout, backdrop, rail, header, body, footer, handle, and hidden-title styling into `BottomComposer.module.css`, leaving only z-index, width, and max-height as runtime CSS variables.
- Migrated shared profile presentation primitives in `ProfileCommon` and embedded profile-information header structure into component-scoped CSS Modules.

### Why
- Continue Phase 3 by reducing JSX-owned styling in shared/authenticated surfaces without touching Dashboard/Today hero cards, Projection report surfaces, stores, Firestore, auth, billing, analytics, or auto-log behavior.
- These targets are shared primitives and low-risk authenticated surfaces, so they improve style ownership without broad redesign risk.

### Scope
- CSS ownership migration only
- no business-logic changes
- no product redesign
- no route/store/domain changes
- public protected Phase 3 files were not modified


## Session: Phase 3 onboarding gate full-suite stabilization
**Date:** 2026-04-27
**Phase:** Phase 3 regression repair

### What changed
- Hardened `AuthenticatedShell` so it subscribes directly to the profile onboarding-completion selector in addition to receiving the parent App prop.
- This lets the authenticated surface switch from onboarding to app shell as soon as the profile store updates, even if a full test-suite render path leaves the parent prop stale for one frame.

### Why
- The Phase 3 shared/auth CSS ownership pass did not intentionally change onboarding, but the full `npm run test` surfaced a flaky integration path where the second onboarding-gate test stayed on `Onboarding flow ready` after `setProfileLocal()` marked onboarding complete.
- The focused test could pass in isolation while the full suite still failed, so the shell needed its own direct subscription to the same source of truth.

### Scope
- onboarding render stabilization only
- no profile persistence, Firestore schema, auth, billing, routing, auto-log, or CSS migration changes

## Session: Phase 3 Quick Log visual parity repair
**Date:** 2026-04-27
**Phase:** Phase 3 regression repair

### What changed
- Restored the Quick Log search/filter/add header visual treatment after the CSS Module migration by copying the previously approved input, filter, and quick-add button presentation into `SearchFilterQuickAddHeader.module.css`.
- Preserved CSS Module ownership while restoring the prior search input background, border, control typography, filter typography, and quick-add icon/button sizing.

### Why
- Phase 3 is a CSS ownership migration, not a redesign. The previous migration moved structure into CSS but allowed shared class defaults to visually drift from the approved inline-style baseline.

### Scope
- Quick Log/shared search header visual parity only
- no behavior, store, auth, Firestore, billing, analytics, auto-log, routing, or domain changes


## Session: Phase 3 quick-filter visual parity correction
**Date:** 2026-04-27
**Phase:** Phase 3 regression repair

### What changed
- Restored the shared quick search/filter header typography after the CSS Module migration: category filters now keep their original title casing, compact 12px sizing, and lighter control weight instead of forced uppercase/bold treatment.
- Restored the search field border/radius styling that was lost during migration so Quick Log and Templates search boxes keep the approved rounded control shape.
- Re-tightened the Quick Log/Templates Add button typography to the compact 12px control style.
- Re-tightened shared date-range quick filters used by History/Insights to 12px compact control sizing without changing behavior.

### Why
- Phase 3 CSS ownership migration must preserve the approved visual design; moving styles from JSX to CSS Modules should not change casing, sizing, button weight, or control shape.

### Scope
- visual parity correction only
- no business logic, routing, store, Firestore, auth, billing, analytics, or auto-log changes
