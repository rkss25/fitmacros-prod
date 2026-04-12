# Session 3 Patches — Store Architecture & Decoupling

## What's Included

| # | Fix | Files | Type |
|---|-----|-------|------|
| 3.1a | **Store event bus** — lightweight pub/sub for cross-store coordination | `src/lib/stores/storeEvents.js` | NEW |
| 3.1b | **Event bus tests** | `src/lib/stores/storeEvents.test.js` | NEW |
| 3.1c | **authStore decoupled** — emits events instead of importing billingStore | `src/stores/authStore.js` | Replace |
| 3.1d | **billingStore subscribes** to auth events for billing lifecycle | `src/stores/billingStore.js` | Replace |
| 3.2 | **PublicRouter extracted** from App.jsx | `src/app/PublicRouter.jsx` | NEW |
| 3.3 | **AuthenticatedShell extracted** from App.jsx | `src/app/AuthenticatedShell.jsx` | NEW |
| 3.4 | **App.jsx refactored** — thin orchestrator, ~230 lines (down from 426) | `src/app/App.jsx` | Replace |

## How to Apply

### Replace these files:
```
src/stores/authStore.js
src/stores/billingStore.js
src/app/App.jsx
```

### Add these new files:
```
src/lib/stores/storeEvents.js
src/lib/stores/storeEvents.test.js
src/app/PublicRouter.jsx
src/app/AuthenticatedShell.jsx
```

## What Changed

### Store Decoupling (3.1)
**Before:** authStore.js imported useBillingStore directly and called `startBillingListener` / `stopBillingListener` inside `initAuth` and `logout`.

**After:** authStore.js emits two events via a lightweight event bus:
- `auth:user_changed` — fired when the auth state resolves (user signs in or out)
- `auth:logout_started` — fired at the beginning of the logout flow

billingStore.js subscribes to these events at module load time and manages its own listener lifecycle. The two stores no longer know about each other.

**Why this matters:** authStore can now be tested without mocking billingStore. Initialization order no longer matters. If billingStore's listener throws, it doesn't affect auth state resolution.

### App.jsx Decomposition (3.2 + 3.3)
**Before:** App.jsx (426 lines) contained all public page routing logic, all authenticated rendering, premium upgrade banners, onboarding gate, and error boundary wiring inline.

**After:**
- `App.jsx` (~230 lines) — hooks + state + orchestrator render with 4 branches (runtime fallback, loading, public, authenticated)
- `PublicRouter.jsx` — all unauthenticated page rendering (landing, login, features, pricing, terms, privacy, info pages)
- `AuthenticatedShell.jsx` — onboarding gate, AppShell, premium upgrade banners

Each component is independently testable. A crash in PublicRouter doesn't affect the authenticated shell and vice versa.

## Testing Checklist

### Critical Path (must all pass)
- [ ] `npm test` — all tests pass (including the new storeEvents tests)
- [ ] `npm run lint` — clean
- [ ] `npm run build` — builds successfully
- [ ] Google Sign-In works (popup + redirect)
- [ ] Sign out works
- [ ] Premium billing state syncs after login
- [ ] Stripe checkout flow works end-to-end
- [ ] Landing page renders for unauthenticated visitors
- [ ] /login, /features, /pricing, /terms, /privacy all render
- [ ] Onboarding flow shows for new users (onboardingCompleted: false)
- [ ] Dashboard renders after onboarding completion
- [ ] All 5 bottom nav tabs work
- [ ] More > Profile, More > Premium, More > Notifications all work
- [ ] Runtime fallback screen shows on critical errors (if testable)

### Regression Watch
- [ ] Login → billing listener starts (check DevTools Network for Firestore listener)
- [ ] Logout → billing listener stops, UI resets to landing page
- [ ] Rapid login/logout cycle doesn't leave stale billing listeners
