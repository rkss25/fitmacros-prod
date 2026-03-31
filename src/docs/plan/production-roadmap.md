# FitMacros — Production Roadmap
**Created:** March 2026
**Based on:** Full engineering audit (see `audit/audit-report-march-2026.md`)
**Total items:** 54 across 6 phases

---

## How to read this document

Each phase is independently deployable. Complete a phase, deploy, confirm working,
then move to the next. Items within a phase are ordered — do them top to bottom.

Status markers:
- `🔲` Not started
- `🔄` In progress
- `✅` Complete
- `⏭` Skipped / deferred

Update this file as items complete.

---

## Phase 1 — Critical Fixes
**Goal:** App is no longer broken for premium users. Passes basic security checks. Meets minimum accessibility standards.
**Environment:** StackBlitz-safe. All front-end only.
**Estimated sessions:** 1–2

| Status | # | Fix | Files changed |
|---|---|---|---|
| ✅ | 1.1 | Touch targets raised to 44px on all icon action buttons | `AsyncIconActionButton.jsx` |
| ✅ | 1.2 | "Go Premium" hidden from premium users in TopNav | `TopNav.jsx` |
| ✅ | 1.3 | Logger silenced in production | `logger.js` |
| ✅ | 1.4 | Notifications bell removed from TopNav | `TopNav.jsx` |
| ✅ | 1.5 | `--warning` + `--orange` tokens with dark-mode variants | `tokens.css` |
| ✅ | 1.6 | `BottomComposer` gets `aria-labelledby` | `BottomComposer.jsx` |
| ✅ | 1.7 | Focus trap hook + wired to all 4 modals | `useFocusTrap.js` (new) · `BottomComposer.jsx` · `GoPremiumModal.jsx` · `InsightReportSheet.jsx` · `InsightDrillDownSheet.jsx` |
| ✅ | 1.8 | `allowClientPreviewBilling` hard-fail assertion in production | `runtimeConfig.js` |
| ✅ | 1.9 | Security headers added to `vercel.json` | `vercel.json` |
| ✅ | 1.10 | Dead chart stub files deleted | `LineTrendChart.jsx` · `ProteinChart.jsx` |

---

## Phase 2 — UX & Mobile Overhaul
**Goal:** App feels native on mobile. Onboarding converts better. Core interactions work properly on touch.
**Environment:** StackBlitz-safe. Mobile testing via staging.
**Estimated sessions:** 2–3

| Status | # | Fix | Files changed |
|---|---|---|---|
| ✅ | 2.1 | Onboarding: remove 3-slide philosophical intro | `OnboardingFlowScreen.jsx` |
| ✅ | 2.2 | Onboarding: replace reel date picker with native-feel 3-select picker | `OnboardingFlowScreen.jsx` |
| ✅ | 2.3 | Onboarding: remove mandatory tab tour | `OnboardingFlowScreen.jsx` |
| ✅ | 2.4 | Meal category `<select>` → pill button group | `MealComposerForm.jsx` |
| ✅ | 2.5 | `kcal` auto-fill respects manual edits | `QuickLogScreen.jsx` |
| ✅ | 2.6 | Swipe-to-delete on food entry rows | `FoodEntryRow.jsx` · `DashboardScreen.jsx` · `HistoryScreen.jsx` |
| ✅ | 2.7 | InsightsChartsCarousel swipe gestures replace outside arrows | `InsightsChartsCarousel.jsx` |
| ✅ | 2.8 | PDF export: user-facing error when popup blocked + iframe approach | `insightsReportPdf.js` |
| ✅ | 2.9 | AdSlot: no layout reservation in unconfigured state | `AdSlot.jsx` |
| ✅ | 2.10 | Stripe upgrade: "Activating Premium…" UI during polling | `App.jsx` |
| ✅ | 2.11 | Profile resize listener: `orientationchange` only | `ProfileScreen.jsx` |
| ✅ | 2.12 | Projection Simulator: add estimates disclaimer | `ProjectionSimulatorScreen.jsx` |

---

## Phase 3 — Architecture Refactor
**Goal:** Codebase is maintainable. Files are focused. State is clean. Routing is real.
**Environment:** StackBlitz-safe. Larger changes — each item tested individually before next.
**Estimated sessions:** 3–4

| Status | # | Fix | Files changed |
|---|---|---|---|
| ✅ | 3.1 | Extract App.jsx into dedicated hooks | `useAppBootstrap.js` (new) · `useStripeSuccessPoller.js` (new) · `useRouteResolution.js` (new) · `useAnalyticsContext.js` (new) · `App.jsx` |
| ✅ | 3.2 | Split `OnboardingFlowScreen` into step components | `steps/IntroStep.jsx` · `steps/NameStep.jsx` · `steps/DateStep.jsx` · `steps/GoalStep.jsx` · `steps/MacroStep.jsx` · `steps/TourStep.jsx` · `OnboardingFlowScreen.jsx` |
| ✅ | 3.3 | Split `HistoryScreen` — extract adjustment form + entry editor | `HistoryAdjustmentForm.jsx` (new) · `HistoryEntryEditor.jsx` (new) · `HistoryScreen.jsx` |
| ✅ | 3.4 | Split `QuickLogScreen` — extract Quick Add composer | `QuickAddComposer.jsx` (new) · `QuickLogScreen.jsx` |
| 🔲 | 3.5 | Adopt React Router v6 | `main.jsx` · `AppShell.jsx` · `router.jsx` (new) · `routes.config.js` (new) · `useRouteResolution.js` · `useStripeSuccessPoller.js` |
| 🔲 | 3.6 | Split `dailyLogStore` → `todayLogStore` + `historyStore` | `todayLogStore.js` (new) · `historyStore.js` (new) · `todayLogStore.selectors.js` (new) · `historyStore.selectors.js` (new) · migrated screen imports |
| 🔲 | 3.7 | Today summary switched to `onSnapshot` real-time listener | `todayLogStore.js` · `dailyLogRepo.js` |
| 🔲 | 3.8 | Consolidate duplicate tokens — remove legacy `--font-*` | `tokens.css` |
| 🔲 | 3.9 | Migrate all form inputs to `FormField` component | `MealComposerForm.jsx` · profile form components |
| 🔲 | 3.10 | Extract `normalizeTimestampToMs` — remove timestamp duplication | `lib/utils/date.js` · `QuickLogScreen.jsx` · `DashboardScreen.jsx` · `HistoryScreen.jsx` |

---

## Phase 4 — Performance
**Goal:** No unnecessary re-renders. Bundle is lean. Charts don't distort on small screens.
**Environment:** StackBlitz-safe. Fast wins.
**Estimated sessions:** 1

| Status | # | Fix | Files changed |
|---|---|---|---|
| ✅ | 4.1 | `getInsightsAnalytics` wrapped in `useMemo` | `InsightsScreen.jsx` |
| ✅ | 4.2 | Smart preloading — contextual by active tab | `AppShell.jsx` |
| ✅ | 4.3 | Remove `pathname` from bootstrap effect deps | `useAppBootstrap.js` |
| ✅ | 4.4 | `hasLoaded` flags — suppress empty state flash | `QuickLogScreen.jsx` · `HistoryScreen.jsx` |
| ✅ | 4.5 | SVG chart `preserveAspectRatio` fixed | `InsightMasterChartCard.jsx` |
| ✅ | 4.6 | `chunkSizeWarningLimit` restored to 500KB | `vite.config.js` |

---

## Phase 5 — Test Coverage
**Goal:** Stores are tested. Critical user flows have coverage. Refactoring is no longer high-risk.
**Environment:** Primarily home sessions (Vitest). Some StackBlitz-safe.
**Estimated sessions:** 2 home sessions

| Status | # | Fix | Files changed |
|---|---|---|---|
| 🔲 | 5.1 | `billingStore` tests — plan transitions | `billingStore.test.js` (new) |
| 🔲 | 5.2 | `todayLogStore` tests — cache, loading states | `todayLogStore.test.js` (new) |
| 🔲 | 5.3 | `templateStore` tests — limit enforcement | `templateStore.test.js` (new) |
| 🔲 | 5.4 | `uiStore` tests — feedback normalisation | `uiStore.test.js` (new) |
| 🔲 | 5.5 | Integration test: Quick Add flow | `QuickAdd.test.jsx` (new) |
| 🔲 | 5.6 | Integration test: Template deletion + limit | `TemplateLimit.test.jsx` (new) |
| 🔲 | 5.7 | Integration test: Onboarding completion gate | `Onboarding.test.jsx` (new) |
| 🔲 | 5.8 | Auto-log reconciliation cap test | `autoLog.test.js` (extend) |

---

## Phase 6 — Polish & Production Wiring
**Goal:** App is fully production-wired. Monitored. Accessible. Legally clean.
**Environment:** Mix of StackBlitz and home.
**Estimated sessions:** 1–2

| Status | # | Fix | Files changed |
|---|---|---|---|
| ✅ | 6.1 | Wire Sentry to observability transport | `transport.js` · `main.jsx` · `.env.example` |
| ✅ | 6.2 | Billing listener disconnect detection + UI banner | `billingStore.js` · `NetworkStatusBanner.jsx` |
| ✅ | 6.3 | Auto-log reconciliation capped to effective history limit | `dailyLogStore.js` · `autoLog.js` |
| ✅ | 6.4 | Live macro proportion bar in Quick Add | `MealComposerForm.jsx` |
| ✅ | 6.5 | `package.json` name updated to `fitmacros` | `package.json` |
| ✅ | 6.6 | `robots.txt` + `sitemap.xml` added | `/public/robots.txt` (new) · `/public/sitemap.xml` (new) |
| ✅ | 6.7 | `--text-soft` contrast raised to WCAG AA | `tokens.css` |
| ✅ | 6.8 | `miniCardLabel` / `badgeCompact` raw 10px → token | `typography.js` |

---

## Summary

| Phase | Items | Status |
|---|---|---|
| Phase 1 — Critical Fixes | 10 | ✅ Complete |
| Phase 2 — UX & Mobile | 12 | ✅ Complete |
| Phase 3 — Architecture | 10 | 🔄 In progress |
| Phase 4 — Performance | 6 | ✅ Complete |
| Phase 5 — Tests | 8 | 🔲 Not started |
| Phase 6 — Polish & Wiring | 8 | ✅ Complete |
| **Total** | **54** | |
