# Session 6 Patches — Test Coverage Foundation

## What's Included

| # | Fix | Files | Type |
|---|-----|-------|------|
| 6.1a | **LoginScreen component tests** — 9 tests covering render, login click, loading, error, navigation | `src/features/auth/LoginScreen.test.jsx` | NEW |
| 6.1b | **DashboardScreen component tests** — 4 tests covering zero-state, calorie math, entries, error | `src/features/dashboard/DashboardScreen.test.jsx` | NEW |
| 6.1c | **Button component tests** — 7 tests covering render, click, disabled, type, fullWidth, title | `src/components/ui/Button.test.jsx` | NEW |
| 6.1d | **useRouteResolution hook tests** — 9 tests covering deep links, hydration, public routes, navigation | `src/lib/hooks/useRouteResolution.test.js` | NEW |

## How to Apply

### Add these new files:
```
src/features/auth/LoginScreen.test.jsx
src/features/dashboard/DashboardScreen.test.jsx
src/components/ui/Button.test.jsx
src/lib/hooks/useRouteResolution.test.js
```

No existing files change. Purely additive.

## Test Coverage Summary

### Before Phase 6
- 34 test files, 160 tests
- Zero React component tests
- Zero hook tests for routing

### After Phase 6
- 38 test files, ~189 tests (+29 new)
- 3 component test files covering the most critical UI surfaces
- 1 hook test file covering the routing system

### What's Now Tested

**LoginScreen (9 tests)**
- Renders heading and Google sign-in button
- Calls onLogin when clicked
- Shows "Connecting…" loading state
- Disables button during loading
- Displays auth errors
- Hides error when none exists
- Renders legal links (Terms, Privacy)
- Navigates to /terms when link clicked
- Renders value proposition section with chart

**DashboardScreen (4 tests)**
- Renders zero-state with remaining calories
- Calculates remaining calories (target - consumed)
- Displays food entry names when entries exist
- Shows error notice when todayError is set

**Button (7 tests)**
- Renders children text
- Fires onClick
- Does not fire onClick when disabled
- Defaults to type="button"
- Applies fullWidth style
- Shows disabled state
- Applies title attribute

**useRouteResolution (9 tests)**
- Returns "/" for unauthenticated root
- Returns authenticated path from activeTab
- Sets public screen for /login
- Redirects unauthenticated users from protected routes
- Hydrates activeTab from URL on first auth (deep link)
- Hydrates moreContextScreen from /faq URL
- Exposes navigatePublicScreen function
- Exposes syncBrowserLocation function
- navigatePublicScreen updates browser URL

## Testing

```bash
npm test
```

All 38 test files should pass (~189 tests total). The new tests run in ~200ms combined.

## Notes

- **Recharts is mocked** in LoginScreen and DashboardScreen tests to avoid SVG rendering in jsdom. The mock returns simple divs with data-testid attributes.
- **Store selectors are mocked** in DashboardScreen tests to provide controlled data without requiring full store initialization.
- **DashboardScreen tests use `waitFor`** because the component has useEffect hooks that trigger async operations.
- **useRouteResolution tests** manipulate `window.history` directly and clean up after each test.
