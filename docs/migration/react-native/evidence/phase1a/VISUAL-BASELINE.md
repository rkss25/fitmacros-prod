# Phase 1A visual baseline evidence

Captured/updated: 2026-09-04

The migration master plan requires representative visual references and separately requires route-level visual regression capture before major presentation migrations. This evidence set records what can be captured reproducibly from the immutable legacy archive in the current AI environment and makes the remaining authenticated capture obligation explicit.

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

These captures intentionally cover the master-plan reference widths 390, 430, 768 and desktop/wide.

## Authenticated/mobile runtime capture status

**Pending external evidence — not falsely marked complete.**

The uploaded baseline contains no authenticated screenshots. This sandbox cannot sign in as a fitmacros user, and its browser policy blocks navigation to local or file-hosted application origins needed to execute the archived SPA bundle with a real authenticated session. Creating a synthetic UI image would not be valid baseline evidence.

Before the first migration of any presentation-bearing protected route, capture the current production/reference implementation at the applicable viewports and add the files to this evidence directory (or a later route-specific evidence directory) before approving that route's migration. Minimum protected coverage:

- login/startup and session-restoration states
- onboarding representative input, measurement, recommendation/manual-target and welcome states
- Today
- History
- Quick Log
- Meals/templates
- Insights
- Profile
- Premium
- More/settings
- representative composer/overlay/date/consent surfaces

Required reference widths include 390×844, 430×932, 768×1024 and a desktop/wide viewport. Platform-specific known WebView defects may be documented as known differences rather than preserved.

## Acceptance rule

**Phase 1A item 4 remains INCOMPLETE.** The 2026-09-05 reconciliation supersedes the earlier pre-route-only disposition: representative key authenticated/mobile runtime captures at agreed desktop/mobile viewports are required for Phase 1A closure. The hard pre-route gate also remains; it does not replace item 4. No screenshots were captured in this documentation task.
