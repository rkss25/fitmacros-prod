# Session 5 Patches — Routing Deep-Link Fix

## Scope Change from Original Plan

The original Phase 5 plan called for a full React Router migration (5 sub-tasks, 6-8 hours, High risk). After examining the codebase in detail, I determined that:

1. The existing routing system (useRouteResolution + Zustand) already handles 90% of cases correctly
2. The actual bug is a **race condition** during deep-link hydration, not a missing router
3. A React Router migration would touch 15+ files with massive regression risk for marginal benefit
4. The pragmatic fix — making the existing system reliable — achieves the same user-facing result with 1 file changed

This session delivers a **rewritten useRouteResolution hook** that fixes deep linking, browser back/forward, and URL synchronization without adding any new dependencies or changing any other files.

## What's Included

| # | Fix | Files | Type |
|---|-----|-------|------|
| 5.1 | **Rewritten useRouteResolution** with robust deep-link hydration, race condition fix, and reliable back/forward | `src/lib/hooks/useRouteResolution.js` | Replace |

## How to Apply

### Replace:
```
src/lib/hooks/useRouteResolution.js
```

No other files change. No new dependencies.

## What Changed

### The Bug
When a user hard-refreshes on `/history` (or any authenticated route), the old hook had a race condition:
1. Auth resolves → hydration effect reads `/history` from URL → sets `activeTab: 'history'`
2. BUT the store→URL sync effect also fires (because `activeTab` changed) and sometimes ran *before* hydration completed
3. This could cause a brief flash to `/today` (dashboard default) before settling on `/history`

On slow connections or with StrictMode double-renders, this race was more likely to produce incorrect behavior.

### The Fix
A new `suppressUrlSyncRef` flag prevents the store→URL sync effect from firing while hydration or popstate handling is in progress. The flag is released after a `requestAnimationFrame` tick, ensuring the store has settled before URL sync resumes.

### Additional Improvements
- **`resolveAuthenticatedRoute()`** — new pure function that maps any pathname to `{ tab, moreScreen }`. Handles both tab paths (`/history` → `{ tab: 'history' }`) and more-context paths (`/faq` → `{ tab: 'more', moreScreen: 'faq' }`).
- **Cleaner popstate handling** — back/forward now goes through the same `resolveAuthenticatedRoute` + `applyRouteToStore` path as hydration.
- **Redirect for invalid deep links** — if the URL doesn't match any route, redirect to `/today` instead of leaving the user on a blank screen.

## Testing Checklist

### Deep Link Restoration (the main fix)
- [ ] Navigate to `/history` → sign in → lands on History tab (not Dashboard)
- [ ] Hard refresh on `/history` → stays on History tab
- [ ] Hard refresh on `/insights` → stays on Insights tab
- [ ] Hard refresh on `/quick-log` → stays on Quick Log tab
- [ ] Hard refresh on `/profile` → stays on Profile screen
- [ ] Hard refresh on `/premium` → stays on Premium screen
- [ ] Hard refresh on `/projection-simulator` → stays on Simulator screen
- [ ] Hard refresh on `/templates` → stays on Food Library
- [ ] Hard refresh on `/more` → stays on More screen
- [ ] Hard refresh on `/faq` → stays on More > FAQ
- [ ] Hard refresh on `/about` → stays on More > About

### Browser Back/Forward
- [ ] Dashboard → History → Quick Log → press Back → lands on History
- [ ] Press Back again → lands on Dashboard
- [ ] Press Forward → lands on History
- [ ] More → FAQ → Support → press Back → lands on FAQ
- [ ] Press Back again → lands on More menu

### Bookmarking
- [ ] Bookmark `/insights` → close tab → open bookmark → sign in → lands on Insights

### Stripe Redirect
- [ ] After Stripe checkout success, `?stripe=checkout-success` param is stripped from URL

### Public Routes (should be unchanged)
- [ ] Visit `/` while logged out → landing page
- [ ] Visit `/features` → features page
- [ ] Visit `/pricing` → pricing page
- [ ] Visit `/login` → sign-in screen
- [ ] Visit `/nonexistent-route` while logged out → redirects to `/`

### Regression
- [ ] `npm test` — all tests pass
- [ ] `npm run lint` — clean
- [ ] `npm run build` — builds successfully
- [ ] All bottom nav tabs navigate correctly
- [ ] TopNav premium button works
- [ ] TopNav notifications button works
- [ ] More screen sub-navigation works (FAQ, Support, About, etc.)
- [ ] Onboarding flow works for new users
- [ ] Logout → lands on landing page
