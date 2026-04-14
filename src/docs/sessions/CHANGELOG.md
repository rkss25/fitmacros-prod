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
