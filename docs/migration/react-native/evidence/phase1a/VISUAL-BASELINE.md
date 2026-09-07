# Phase 1A visual baseline evidence

Captured/updated: 2026-09-05

The controlling migration master plan requires representative screenshots for public pages and key authenticated/mobile layouts at agreed desktop/mobile viewports before Phase 1A can close. The same plan separately requires route-level visual regression capture before major presentation migrations. This evidence set keeps those obligations distinct and never treats synthetic images as baseline proof.

## Captured from immutable legacy archive

Source archive:

`fitmacros_react_native_migration_phase1_baseline_full_repo_2026-09-03(1).zip`

SHA-256:

`7c306eacdeb923d36ec643c00a33af787fb7b052195c40912e72750b5f28958a`

The following PNGs are rendered directly from the archive's committed prerendered public HTML under `ios/App/App/public/**`. They are crawler/static public-page references, not reconstructed mockups and not claims about authenticated runtime UI.

| Evidence | Viewport | SHA-256 |
| --- | ---: | --- |
| `screenshots/public-about-390x844.png` | 390×844 | `02927b6f5fdd50d0eeed7d19bbeb14020a6675d23eb0c3b4a018b717ab733961` |
| `screenshots/public-features-390x844.png` | 390×844 | `3eec74da54479574d503d2e264247e440f5f3507ceca398fea909340ee7c979d` |
| `screenshots/public-pricing-430x932.png` | 430×932 | `8c30b3f0e4f98b103eaa89d39a2fbb1a5f89f1262a4822f16bd5a6fcf18d3c41` |
| `screenshots/public-about-768x1024.png` | 768×1024 | `79e7c04b18e8632a6dd6bc719978c1ea6f9e287852841beb77fee80c159e4c74` |
| `screenshots/public-features-1440x900.png` | 1440×900 | `c9881ce2e8e32781f97941fa6baaa00776bb0df9fb4c3aa48ea688c6c9d69de1` |
| `screenshots/public-pricing-1440x900.png` | 1440×900 | `ac591632dc80740c94d5a1b150ba79733692dfae425a3cf98e8541811efb05c6` |

These six captures already cover the agreed reference widths 390×844, 430×932, 768×1024 and 1440×900. Do not regenerate them without a verified reason.

## Authenticated/mobile runtime capture implementation

**WAIVED FOR PHASE 1A CLOSURE — not falsely marked complete.**

The repository now contains an explicit, checksum-ready capture plan in:

`evidence/phase1a/runtime-visual-baseline.json`

and a dependency-free guided capture helper:

`npm run migration:phase1a:visual:capture`

The helper is intentionally outside application UI ownership. It does not change product code, does not store credentials, and captures the real current React + Vite + Capacitor reference runtime through Chrome/Chromium DevTools after the user establishes a legitimate authenticated test/admin session. It writes PNGs into this evidence directory and records SHA-256 fingerprints in the runtime manifest.

Use a dedicated non-sensitive onboarded test/admin account with representative data. When admin access is available, onboarding evidence should use the existing Admin → Onboarding Simulator → **Don't Save** path so the real `OnboardingFlowScreen` is rendered without persisting onboarding/profile/target changes.

The approved runtime matrix contains 20 representative captures:

| Area | Approved viewport(s) |
| --- | --- |
| Login / unauthenticated startup | 390×844 |
| Authenticated session restoration to Today | 430×932 |
| Onboarding input | 390×844 |
| Onboarding measurement/ruler | 430×932 |
| Onboarding recommended plan | 768×1024 |
| Onboarding welcome | 390×844 |
| Today | 390×844, 430×932, 768×1024, 1440×900 |
| History | 390×844 |
| Quick Log | 430×932 |
| Meals/templates | 390×844 |
| Insights | 768×1024 |
| Profile | 1440×900 |
| Premium | 430×932 |
| More/settings overlay | 390×844 |
| Representative composer/overlay | 390×844 |
| Representative date/range surface | 430×932 |
| Representative consent surface | 390×844 |

The runtime capture matrix is retained as historical/reference tooling. On 2026-09-05 the user explicitly waived completion of these 20 runtime screenshots for Phase 1A closure and instructed the migration to proceed. The waiver is recorded in `phase1a-item4-waiver.json`. Synthetic screenshots remain prohibited, and no missing runtime PNG is marked complete.

### Manual-target onboarding exception

The current legacy/reference implementation has no manual-target onboarding branch. `OnboardingFlowScreen.jsx` progresses through `recommendedPlan`, `savingPlan` and `welcome`; `RecommendedPlanStep.jsx` tells the user that calories and macros can be edited later in Profile.

The approved Phase 1A disposition is therefore:

- capture the real `recommendedPlan` state;
- record `onboarding-manual-target` as `not-applicable-to-current-reference` in `runtime-visual-baseline.json`;
- do **not** invent, restore, or redesign a manual-target onboarding screen solely to manufacture screenshot evidence.

This is an evidence exception only. It does not authorize a product change and does not silently rewrite the master plan's later feature-parity requirements.

## Validation behavior

`npm run migration:phase1a:source:validate` checks the frozen evidence, the preserved 20-state runtime capture plan, the manual-target exception, the explicit item-4 waiver, and migration phase mapping.

`npm run migration:phase1a:validate` is the **formal Phase 1A gate**. With the explicit waiver present, it verifies the waiver instead of requiring the 20 runtime PNGs. It must not report those screenshots as completed evidence.

## Acceptance rule

**Phase 1A item 4 is WAIVED BY USER for Phase 1A closure.** Six public/static references are valid and preserved. The 20 authenticated/mobile runtime captures remain uncompleted and are not claimed as evidence. Phase 1B later closed under its separate explicit backup-recovery native-ownership exception.
