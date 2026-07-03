# Mobile spacing refinement

Updated: 2026-07-03

## Scope

This note records the first small shared-spacing pass after the mobile spacing audit. The goal is to make authenticated mobile screens feel easier to use without changing screen layout, route structure, billing logic, or feature behavior.

## Current implementation

Shared mobile spacing is owned by existing shell and scaffold layers:

- `src/styles/tokens.css` owns mobile bottom-nav and sticky-region spacing tokens.
- `src/components/layout/BottomNav.module.css` consumes the bottom-nav sizing tokens.
- `src/components/layout/ContentFrame.module.css` reserves scrollable content clearance from the bottom nav through the shared bottom-nav clearance token.
- `src/components/layout/ScreenScaffold.module.css` consumes the sticky-region gap and bottom-padding tokens used by History, Quick Log, Insights, and Meals.

No new shared UI component was introduced for this pass. The existing shared owners were sufficient.

## Product decision

Mobile keeps the same layout and navigation model, but receives a slightly larger and lifted bottom navigation pill. The lift is controlled by `--bottom-nav-edge-gap`, while the visual size is controlled by `--bottom-nav-pill-height` and `--bottom-nav-icon-size`.

Sticky headers keep their existing structure, but the bottom padding below sticky panels/stacks is removed on mobile so the spacing after sticky windows is not double-counted against the normal page section gap. This specifically protects History, Quick Log, Insights, and Meals because they already share `ScreenScaffold.module.css` for sticky regions.

## Boundaries

This pass intentionally did not change:

- screen-specific layouts
- food row layouts
- ad placement business logic
- ad inventory configuration
- billing / RevenueCat / Paddle logic
- Firebase Functions, Firestore rules, Storage rules, or indexes
- native manifests or native plugin setup
- onboarding, simulator math, analytics, or consent behavior

## Validation expectations

When this area is touched, run at minimum:

```bash
npm run lint
npm run lint:typography
npm run lint:typography:contrast
npm run button:validate
npm run baseline:validate
npm run mobile:validate
npm run build
```

Run native validation and `npm run cap:sync` only when native assets or Capacitor/native files are intentionally updated.
