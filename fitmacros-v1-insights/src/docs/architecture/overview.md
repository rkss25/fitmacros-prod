# FitMacros — Architecture Overview

**Last updated:** March 2026
**Stack maturity:** Late Beta → Pre-Production

---

## Stack

| Layer | Technology | Version |
|---|---|---|
| UI framework | React | 19 |
| State management | Zustand | 5 |
| Build tool | Vite | 7 |
| Backend | Firebase (Firestore, Auth, Functions) | 12 |
| Billing | Stripe + Firebase entitlements | — |
| Deployment | Vercel | — |
| Icons | Lucide React | 0.577 |
| Testing | Vitest + Testing Library | — |

---

## Folder structure

```
fitmacros/
├── src/
│   ├── app/
│   │   ├── App.jsx                  ← root component (auth, bootstrap, routing)
│   │   └── navigation.js            ← tab definitions, route map
│   │
│   ├── components/
│   │   ├── ads/                     ← AdSlot component
│   │   ├── layout/                  ← AppShell, TopNav, BottomNav, ContentFrame
│   │   ├── premium/                 ← GoPremiumModal, PremiumBadge, paywalls
│   │   ├── system/                  ← ErrorBoundary, ScreenCrashBoundary, NetworkStatusBanner
│   │   └── ui/                      ← all shared UI components
│   │
│   ├── domain/                      ← pure business logic, no React, no Firebase
│   │   ├── autoLog.js
│   │   ├── dailyLogs.js
│   │   ├── features.js              ← feature flags, plan limits
│   │   ├── profile.js
│   │   ├── subscription.js
│   │   ├── targets.js
│   │   └── templates.js
│   │
│   ├── features/                    ← screen-level feature modules
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── history/
│   │   ├── insights/
│   │   ├── more/
│   │   ├── notifications/           ← stub only (feature not built)
│   │   ├── premium/
│   │   ├── profile/
│   │   ├── projection/
│   │   ├── public/                  ← landing, about, faq, etc.
│   │   ├── quick-log/
│   │   └── templates/
│   │
│   ├── lib/
│   │   ├── ads/                     ← AdSense script management
│   │   ├── config/                  ← runtimeConfig, adsConfig
│   │   ├── firebase/                ← all Firestore repos + auth
│   │   ├── hooks/                   ← shared React hooks
│   │   ├── network/                 ← resilient reads/writes, offline detection
│   │   ├── observability/           ← analytics, error reporter, transport, logger
│   │   ├── react/                   ← asyncGuards
│   │   ├── stores/                  ← storeSafety utility
│   │   └── utils/                   ← date, format, text, dateRange
│   │
│   ├── stores/                      ← Zustand stores + selector files
│   │   ├── authStore.js + .selectors.js
│   │   ├── billingStore.js + .selectors.js
│   │   ├── dailyLogStore.js + .helpers.js + .selectors.js + .state.js
│   │   ├── onboardingStore.js
│   │   ├── profileStore.js + .selectors.js
│   │   ├── targetStore.js + .selectors.js
│   │   ├── templateStore.js + .selectors.js
│   │   └── uiStore.js + .selectors.js
│   │
│   ├── styles/
│   │   ├── globals.css              ← resets, body, input defaults
│   │   ├── tokens.css               ← all CSS custom properties (design tokens)
│   │   ├── screenTypography.js
│   │   └── typography.js            ← frozen typographyRoles object (30+ roles)
│   │
│   ├── docs/                        ← this folder
│   └── main.jsx                     ← React entry point
│
├── tests/
│   └── firestore/                   ← Firestore security rules integration tests
│
├── docs/                            ← RETIRED (old pre-audit docs folder, kept for reference only)
├── firebase.json
├── firestore.rules
├── vercel.json
├── vite.config.js
└── package.json
```

---

## Key architecture patterns

### State management — Zustand with selector files

Every store has a paired `.selectors.js` file. Components import named selectors, not the store directly.

```js
// ✅ Correct — precise subscription
import { useTodayTotals } from '../../stores/dailyLogStore.selectors';

// ❌ Avoid — subscribes to entire store
import { useDailyLogStore } from '../../stores/dailyLogStore';
const totals = useDailyLogStore((state) => state.todayTotals);
```

### Domain layer — pure logic, no React

The `src/domain/` folder contains all business calculations with no React imports, no Firebase imports. This makes it testable and reusable.

### Resilient network writes

All Firestore writes go through `runResilientWrite` in `lib/network/resilientFirestore.js`:
- Retry with backoff on network error
- Offline detection + wait-for-online
- In-flight deduplication by operation key

### CSS token system

All visual properties use CSS custom properties from `tokens.css`. Never hardcode colours, font sizes, spacing, or radii. Typography uses the frozen `typographyRoles` object from `typography.js`.

```js
// ✅ Correct
color: 'var(--text-muted)'
fontSize: 'var(--type-size-caption)'

// ❌ Avoid
color: '#9ca3af'
fontSize: '11px'
```

### Crash boundaries

Every screen is wrapped in a `ScreenCrashBoundary`. Never let a screen crash take down the whole app.

### Feature flags and billing

Feature access is checked via `useFeatureAllowed(featureKeys.X)` or `useFeatureAccess(featureKeys.X)`. Never check `plan === 'premium'` directly in components — always go through the feature access layer.

---

## Routing (current — pre-Phase 3)

The app uses a custom URL-to-state system — no React Router. Navigation between authenticated screens is tab-state only, not URL-based. Public routes (`/terms`, `/privacy`, etc.) use `window.history.pushState` + `popstate` listener.

**Known limitations:**
- No deep linking into authenticated screens
- Back button exits the app
- Cannot share URLs to specific states

**Phase 3 migration:** React Router v6 will replace this entirely.

---

## Billing flow

```
User clicks "Go Premium"
  → PremiumPlansScreen → createPremiumCheckoutSession (Firebase Function)
  → Stripe Checkout (external)
  → Return to app with ?stripe=checkout-success
  → App.jsx polls refreshBillingSnapshot (up to 30s)
  → Firebase Function webhook updates user entitlements in Firestore
  → billingStore picks up change via onSnapshot listener
  → UI updates to premium state
```

---

## Mobile viewport hardening

`useMobileViewportHardening` in `lib/hooks/` tracks `visualViewport` and manages:
- `--keyboard-inset-height` CSS variable
- `--header-effective-height` (collapses to 0 when keyboard open)
- `--bottom-nav-effective-height` (collapses to 0 when keyboard open)
- `scrollIntoView` on focused inputs

This hook runs at the app root in `App.jsx`.

---

## Environment variables

| Variable | Purpose | Required |
|---|---|---|
| `VITE_APP_ENV` | `development` / `staging` / `production` | Yes |
| `VITE_FIREBASE_*` | Firebase config | Yes |
| `VITE_ENABLE_CLIENT_PREVIEW_BILLING` | Dev-only premium preview | Must be `false` in production |
| `VITE_SENTRY_DSN` | Error reporting | Phase 6 |
| `VITE_OBSERVABILITY_INGEST_URL` | Analytics ingest endpoint | Phase 6 |
| `VITE_ANALYTICS_DEBUG` | Console analytics output | Dev only |

---

## Known architectural debt (being addressed in phases)

| Debt | Phase fix |
|---|---|
| No routing library | Phase 3 (item 3.5) |
| `App.jsx` God Component (12 useEffects) | Phase 3 (item 3.1) |
| `OnboardingFlowScreen` 1,667 lines | Phase 3 (item 3.2) |
| `HistoryScreen` 1,566 lines | Phase 3 (item 3.3) |
| `dailyLogStore` God State (37 keys) | Phase 3 (item 3.6) |
| Zero store tests | Phase 5 |
| Observability not wired to external service | Phase 6 (item 6.1) |
