# M-PWA-07 — Mobile performance and bundle ownership

Date: 2026-06-06

## Purpose

M-PWA-07 creates a repo-local mobile performance ownership baseline without adding package dependencies or changing product behavior. It protects the current lazy route boundaries, vendor chunk ownership, and mobile/PWA bundle budgets before any later optimization work.

## Current bundle ownership baseline

The current production build keeps the main mobile costs in owned chunks rather than hiding them inside unnamed bundles.

| Owner | Chunk pattern | Current gzip baseline | Budget |
| --- | --- | ---: | ---: |
| App shell | `App-*.js` | 122.59 KiB | 130 KiB |
| React vendor | `react-vendor-*.js` | 59.24 KiB | 65 KiB |
| Firebase Lite vendor | `firebase-vendor-*.js` | 69.77 KiB | 80 KiB |
| Charts vendor | `charts-vendor-*.js` | 83.30 KiB | 90 KiB |
| Projection route | `ProjectionSimulatorScreen-*.js` | 29.08 KiB | 35 KiB |
| Insights route | `InsightsScreen-*.js` | 15.37 KiB | 18 KiB |
| History route | `HistoryScreen-*.js` | 11.35 KiB | 13 KiB |
| Quick Log route | `QuickLogScreen-*.js` | 5.66 KiB | 8 KiB |
| Today route | `DashboardScreen-*.js` | 6.29 KiB | 8 KiB |
| Global CSS | `index-*.css` | 12.24 KiB | 14 KiB |
| App shell CSS | `App-*.css` | 11.07 KiB | 13 KiB |

These values come from `npm run performance:validate` after `npm run build`. The script reports binary KiB from the generated `dist/assets` files, so values may differ slightly from Vite's printed decimal kB table.

## Implementation

### Added validation

`npm run performance:validate` runs `scripts/validate-mobile-performance-budget.mjs` after a production build. It verifies:

- key mobile chunks exist;
- current gzip budgets are not exceeded;
- route-level lazy boundaries remain in `AppShell`;
- heavy route preloading remains connection-aware;
- vendor ownership stays split for React, Firebase, charts, and icons;
- `AppShell` does not directly import `recharts`.

### Small code optimization

`src/lib/hooks/useAppBootstrap.js` now lazy-loads `sessionWarmupRepo` only when bootstrap recovery actually needs an authenticated Firebase session recovery. Normal startup does not statically pull the recovery warmup repo through the app bootstrap module.

This is intentionally small. It does not change Firebase behavior, Firestore Lite usage, retry policy, profile loading, target loading, daily log loading, or auto-log reconciliation.

## Deferred work

The following are deferred until explicitly approved:

- Playwright/Lighthouse mobile performance automation;
- bundle analyzer dependency or visualization plugin;
- route-level refactors around charts, projection, or Firebase imports;
- CSS architecture refactors;
- simulator or macro math changes;
- Firebase transport changes.

## Acceptance criteria

- `npm run build` passes.
- `npm run performance:validate` passes.
- Route lazy boundaries and connection-aware heavy preload policy remain intact.
- No package dependency versions change.
- No product behavior changes are introduced.
