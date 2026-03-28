# FitMacros — Full Engineering Audit Report
**Date:** March 2026
**Auditor:** Staff-Level Product Engineer + Architect
**Scope:** Full repository — all features, screens, and systems

---

## Issue count summary

| Severity | Count |
|---|---|
| Critical | 6 |
| High | 18 |
| Medium | 22 |
| Low | 10 |
| **Total** | **56** |

---

## Section 0 — System Overview

FitMacros is a macro and calorie tracking PWA. Users log meals, set nutrition targets, view daily adherence, browse history, generate AI-driven insights, and simulate weight projection.

| Attribute | Value |
|---|---|
| Platform | Web-first PWA — mobile browser optimised |
| Stack | React 19 · Zustand 5 · Firebase 12 · Vite 7 · Lucide icons |
| Routing | Custom URL-to-state (no React Router) |
| Charts | Hand-drawn SVG in InsightMasterChartCard |
| Billing | Stripe + Firebase entitlements |
| Deployment | Vercel + Firebase Functions |
| Maturity | Late Beta → Pre-Production |

### Key Strengths
- Complete CSS token system — full light/dark theme, spacing scale, 30+ typography roles
- `useMobileViewportHardening` — tracks visualViewport, keyboard inset, safe areas — better than most production apps
- Zustand stores with selector files — clean separation, minimal over-subscription
- Resilient Firestore layer — retry/backoff, offline detection, write deduplication
- Observability scaffolding — event catalog, error reporter, transport layer, release readiness snapshot
- Feature-based folder structure — logical and scalable
- Per-screen `ScreenCrashBoundary` with meaningful fallback copy
- `FormField` — recursively injects accessibility semantics into child inputs
- `useDeferredRemovalAction` — optimistic delete with snapshot reinsertion on failure
- Firestore security rules with full unit test suite

### Key Risks
- **CRITICAL:** No external observability service wired — events stored in `window.__fitmacrosObservabilityRecords` only
- **CRITICAL:** `VITE_ENABLE_CLIENT_PREVIEW_BILLING` defaults to `true` in non-production
- **CRITICAL:** Three premium features (aiCoaching, exports, notifications) are sold but completely unbuilt
- **HIGH:** "Go Premium" CTA shown to paying premium users on every screen
- **HIGH:** Logger writes every event to `console.log/warn/error` in production
- **HIGH:** Zero Zustand store tests
- **HIGH:** No security headers in `vercel.json`
- **HIGH:** Touch targets at 28px on most-used interaction (log/delete buttons)
- **HIGH:** Focus trapping absent in all modal overlays

---

## Section A — Product & UX Audit

### [HIGH] Onboarding intro sequence is a conversion anti-pattern
3 full-screen philosophical slides before setup begins. High-intent users drop off before seeing any value.
**Fix:** Remove the intro sequence. Go straight to setup.

### [HIGH] Custom reel picker for date of birth is not mobile-native
Custom ReelPicker at 32px item height with CSS transforms. No momentum scrolling, no haptic feedback.
**Fix:** Replace with native-feel date picker using three styled `<select>` elements.

### [MEDIUM] Mandatory tab tour at end of onboarding is patronising
Users taught about an interface they haven't seen. Tooltip tour masquerading as onboarding.
**Fix:** Remove from mandatory flow. Add contextual first-run coach marks after first landing.

### [MEDIUM] kcal field auto-fill silently overwrites manual user input
`useEffect` overwrites `kcal` every time protein/carbs/fat changes, even if user typed a value from a food label.
**Fix:** Track `kcalManuallyEdited` flag. Only auto-fill when user hasn't manually edited it.

### [MEDIUM] No swipe-to-delete on food log entries
Small minus-icon button requires precise tap. Fundamental mobile pattern missing.
**Fix:** Implement swipe-to-delete using touch event handlers.

### [MEDIUM] Native `<select>` for meal category is visually inconsistent on iOS
OS-native grey chevron while all other controls are custom-styled.
**Fix:** Replace with pill-button group (4 options fits in a row).

---

## Section B — UI / Design System Audit

### [POSITIVE] Typography system is production-grade
`typography.js` exports 30+ semantic roles using CSS variables. Professional design systems work.

### [MEDIUM] `tokens.css` has two parallel naming systems
`--font-body` (legacy) and `--type-size-body` (current) both exist and are used in different places.
**Fix:** Audit usages, migrate to `--type-size-*`, remove legacy `--font-*` tokens.

### [HIGH] `--warning` and `--orange` tokens used but never defined
`DashboardScreen.jsx` references these tokens for adherence colour bands. Dark-mode fallbacks are wrong.
**Fix:** Add `--warning` and `--orange` with dark-mode variants to `tokens.css`.

### [HIGH] Button minimum height 36px — below 44px touch target minimum
Apple HIG and Google Material both specify 44px+ minimum.
**Fix:** Set button default `minHeight` to 44px.

### [HIGH] `miniCardLabel` uses raw `10px` font size
Below WCAG minimum for readable body text on mobile.
**Fix:** Replace with `var(--type-size-caption)` (11px).

---

## Section C — Mobile Readiness Audit

### [POSITIVE] `useMobileViewportHardening` is production-grade
Tracks `visualViewport`, computes `keyboardInsetHeight`, adjusts CSS variables, calls `scrollIntoView`. Better than most shipping apps.

### [CRITICAL] `AsyncIconActionButton` hit target is 28×28px
Most-used interaction in the app (log/delete in every list row). Far below 44px minimum.
**Fix:** Add padding to all icon buttons in list rows to achieve 44×44px touch area.

### [HIGH] Carousel nav arrows positioned at `left: -18` — clipped on mobile
No swipe gesture implementation. Chart carousel is non-navigable on mobile.
**Fix:** Replace arrows with swipe gestures (touchstart/touchend delta).

### [MEDIUM] `AppShell` uses `overflow: clip` — will clip absolute-positioned popouts
Any future `position: absolute` popout will be silently clipped.
**Fix:** Use `overflow: visible` on shell, manage clipping at `ContentFrame` only.

### [MEDIUM] All 20 screens preloaded at idle time — lazy loading benefit eliminated
`requestIdleCallback` floods 20 module downloads ~600ms after boot.
**Fix:** Preload only contextually relevant next screens based on active tab.

---

## Section D — Frontend Architecture Audit

### [HIGH] No routing library — custom URL-to-state system breaks real navigation
Back button exits the app. No deep linking. Push notification navigation impossible.
**Fix:** Adopt React Router v6.

### [HIGH] Three screen files exceed 1,000 lines
- `OnboardingFlowScreen.jsx` — 1,667 lines
- `HistoryScreen.jsx` — 1,566 lines
- `QuickLogScreen.jsx` — 1,009 lines

**Fix:** Extract step components, adjustment forms, and composers into dedicated files.

### [HIGH] `App.jsx` has 12 `useEffect` hooks — God Component
Handles auth, bootstrap, billing, Stripe, routing, theme, analytics, diagnostics in one file.
**Fix:** Extract `useAppBootstrap`, `useStripeSuccessPoller`, `useRouteResolution`, `useAnalyticsContext` hooks.

### [POSITIVE] Zustand stores with selector files is excellent architecture
Named selectors prevent over-subscription. `createAsyncGuard` pattern is well-implemented.

---

## Section E — Code Quality & Maintainability

### [MEDIUM] Timestamp normalisation duplicated across 3 files
`getEntryTime` / `getDateTime` in `QuickLogScreen`, `DashboardScreen`, `HistoryScreen` — nearly identical.
**Fix:** Extract `normalizeTimestampToMs` utility into `lib/utils/date.js`.

### [LOW] Dead chart stub files mislead developers
`LineTrendChart.jsx` and `ProteinChart.jsx` return `null`. Real charts are in `InsightMasterChartCard.jsx`.
**Fix:** Delete the stub files.

### [LOW] `package.json` name is `"vite-react-starter"`
Affects build artifacts and error reporting.
**Fix:** Change to `"fitmacros"`.

### [LOW] `FoodEntryRow` uses hardcoded pixel offset calculations
`ACTION_LANE_RIGHT`, `ACTION_LANE_WIDTH`, `TIMESTAMP_GAP_TO_ACTION_LANE` constants for layout.
**Fix:** Use CSS Grid or Flexbox instead.

---

## Section F — Performance Audit

### [HIGH] `getInsightsAnalytics` runs on every render without memoisation
Full insight computation pipeline (7 modules) runs on every state change in `InsightsScreen`.
**Fix:** Wrap in `useMemo` with `filteredHistoryDays` and `activeTarget` as dependencies.

### [MEDIUM] Bootstrap `useEffect` has `pathname` in dependency array
URL changes can trigger data re-bootstrap.
**Fix:** Remove `pathname` from bootstrap effect. Track analytics in a separate effect.

### [MEDIUM] SVG charts hardcoded at 312×124px with `preserveAspectRatio="none"`
Charts distort on narrow screens (iPhone SE).
**Fix:** Use `preserveAspectRatio="xMidYMid meet"`.

### [MEDIUM] `chunkSizeWarningLimit` raised to 750KB — suppresses legitimate warnings
**Fix:** Lower back to 500KB. Audit firebase-vendor chunk with `vite build --report`.

---

## Section G — Accessibility Audit

### [HIGH] `BottomComposer` missing `aria-labelledby`
Has `role="dialog"` and `aria-modal="true"` but no accessible name.
WCAG Violation: 4.1.2 Name, Role, Value (Level AA)
**Fix:** Add `id` to title element, reference it with `aria-labelledby`.

### [HIGH] Focus trapping absent in all modal overlays
Tab/Shift-Tab escapes modals. Screen readers explore the full page.
WCAG Violation: 2.4.3 Focus Order (Level AA)
**Fix:** Build `useFocusTrap` hook. Wire to all 4 modal components.

### [HIGH] `--text-soft` (#9ca3af) fails WCAG AA contrast
2.8:1 contrast ratio. Threshold is 4.5:1.
**Fix:** Replace `--text-soft` usage in text content with `--text-muted` (#5f6773, ~4.6:1).

### [HIGH] `Button` component has no `aria-label` prop support
Icon-only buttons have no accessible name.
**Fix:** Add `aria-label` prop to `Button` and all icon button variants.

### [MEDIUM] Onboarding step transitions don't manage focus
Focus stays on Next button. Screen reader users miss new step content.
**Fix:** Move focus to step heading or first input on step advance.

### [POSITIVE] `FormField` injects accessibility semantics automatically
Recursively finds and enhances inputs with `id`, `name`, `aria-label`, `aria-describedby`. Production quality.

---

## Section H — QA / Reliability Audit

### [POSITIVE] Crash boundaries and resilient Firestore writes are production-quality

### [HIGH] `verifyPremiumUpgrade` polling loop has no error handling
If `refreshBillingSnapshot` throws, polling stops silently. User stuck on checkout-success URL.
**Fix:** Wrap in try/catch. Show "Activating Premium..." banner during polling.

### [MEDIUM] Sign-out error silently swallowed in `MoreScreen`
`console.error` only. User believes they signed out when they didn't.
**Fix:** Show error toast on sign-out failure.

### [LOW] Empty states flash before first data load
`templatesLoading` briefly false on first render, showing empty state before spinner.
**Fix:** Track `hasLoaded` flag per data type.

---

## Section I — Production Readiness

### [CRITICAL] Observability transport sends nothing to any external service
All events stored in `window.__fitmacrosObservabilityRecords`. Zero visibility in production.
**Fix:** Integrate Sentry for errors. Wire `VITE_OBSERVABILITY_INGEST_URL` to a real endpoint.

### [CRITICAL] No security headers in `vercel.json`
No CSP, no `X-Frame-Options`, no `X-Content-Type-Options`, no `Referrer-Policy`.
**Fix:** Add full headers block to `vercel.json`.

### [CRITICAL] `VITE_ENABLE_CLIENT_PREVIEW_BILLING` defaults to `true` in non-production
Misconfigured deployment = all users get premium for free.
**Fix:** Hard runtime assertion — fail startup if `allowClientPreviewBilling` is `true` in production.

### [HIGH] Logger writes to console unconditionally in production
Every event, retry, and bootstrap step emits a console line. Information disclosure.
**Fix:** Gate `writeToConsole` behind `runtimeConfig.app.isDevelopment`.

### [HIGH] "Go Premium" shown to paying premium users on every screen
`TopNav` never checks billing state.
**Fix:** Hide "Go Premium" when `isPremium === true`.

---

## Deep Dive I — Stores & Data Architecture

### [HIGH] `dailyLogStore` has 37 top-level keys — God State
Separate loading flags for today/selected/history, five cache maps, per-day flags.
**Fix:** Split into `todayLogStore` + `historyStore`.

### [MEDIUM] `QUERY_CACHE_TTL_MS = 45,000ms` — today's data can be 45s stale
**Fix:** Switch today's summary to `onSnapshot` real-time listener.

### [MEDIUM] Auto-log reconciliation (45 days) exceeds free history window (14 days)
Can write entries invisible to free users.
**Fix:** Cap backfill to `min(45, effectiveHistoryDays)`.

---

## Deep Dive II — Billing System

### [CRITICAL] Three premium features sold but completely unbuilt
- `NotificationsScreen` — permanent empty state
- `aiCoaching` — no screen, no logic, no backend
- `exports` — no screen, no logic

**Fix:** Remove from premium benefits list or mark "Coming soon" before launch.

### [HIGH] Billing listener disconnection undetected
`onSnapshot` drop silently reverts user to free plan.
**Fix:** Detect disconnection. Show "subscription status could not be verified" banner.

---

## Deep Dive III — Charts, PDF, Ads & Misc

### [POSITIVE] `InsightMasterChartCard` contains real, functional SVG charts
`CaloriesChart`, `ProteinChart`, `DriftChart`, `PatternChart` — all real, all rendering user data.
Stub files (`LineTrendChart.jsx`, `ProteinChart.jsx`) are dead legacy code — delete them.

### [HIGH] Insights PDF export silently fails when popup is blocked
`window.open` returns `null` on iOS Safari. Zero user feedback.
**Fix:** Add toast on failure. Migrate to iframe approach (same as Projection Simulator).

### [MEDIUM] `AdSlot` reserves 132px even when unconfigured
Visible empty gap on Dashboard for all free users.
**Fix:** Render `null` in unconfigured state.

### [HIGH] Notifications bell leads to permanent empty state
Bell icon navigates to a screen that will always be empty until the feature is built.
**Fix:** Remove bell from `TopNav` until notifications exist.

---

## Deep Dive IV — Test Coverage

### [HIGH] Zero test files in `src/stores/`
Most critical logic layer — billing transitions, auto-log gating, limit enforcement — completely untested.
**Fix:** Add tests for `billingStore`, `dailyLogStore`, `templateStore`, `uiStore`.

### [MEDIUM] 50 feature JSX files, 3 test files — 94% untested
**Fix:** Add integration tests for Quick Add flow, Template limit enforcement, Onboarding completion gate.

### [POSITIVE] Domain logic tests are thorough
`dailyLogs`, `profile`, `targets`, `subscription`, `autoLog`, `templates` — all tested. Firestore rules test suite is strong.

---

## Final Verdict

FitMacros has a **mature, well-engineered foundation** that exceeds what most teams produce at this stage. The design token system, mobile viewport hardening, Zustand selector architecture, resilient Firestore layer, and `FormField` accessibility injection are all genuinely production-grade.

The gap between the current state and a shippable premium product is **not architectural**. It is six targeted fixes:

1. Wire Sentry to the existing transport layer
2. Add security headers to `vercel.json`
3. Guard `allowClientPreviewBilling` from being `true` in production
4. Remove the notifications bell until the feature is built
5. Hide "Go Premium" from paying users
6. Silence the logger in production

Complete those six, raise touch targets to 44px, and add focus trapping — and this app ships to real users as a genuine premium product.
