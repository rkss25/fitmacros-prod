# fitmacros repo baseline cleanup status

Last updated: 2026-08-30

## 2026-08-30 — Post-LVC-7 cleanup, test-contract repair, and route-shell hardening

This pass keeps the deployed LVC-7 product/content baseline intact while correcting repository/test drift and one verified prerender routing defect.

Verified cleanup and hardening:

- removed two source boundaries with no runtime, test, script, config, validator, or documentation callers: `src/core/engine/memory/memoryVersioning.js` and `src/lib/firebase/dailyLogs/index.js`
- added both paths to the baseline cleanup guard so the stale barrels cannot silently return
- changed repository hygiene validation so a normal ignored local dependency/build install is not treated as source pollution; tracked generated artifacts remain forbidden, and repo packaging remains responsible for excluding generated/local output
- expanded the local repo ZIP helper exclusions for dependency folders, build/cache output, platform build state, logs, and local machine files
- repaired stale test contracts for Dashboard coaching history, Quick Add selected-history identity, and profile target provenance without changing their production behavior
- aligned canonical user-document normalization with Firestore/schema compatibility by accepting legacy `activeTarget` payloads that omit `source` and normalizing them to `legacy_unspecified`
- kept Firebase Auth browser/native initialization unchanged in production while using the lightweight singleton in Vitest, removing the repeated Firebase Auth internal assertion noise from component/store tests
- stopped `GuidanceSummaryCard` from forwarding the custom `noPressEffect` prop to a native `div`

Verified route-shell correction:

- the public homepage prerender now writes to `dist/home.html`
- Vercel rewrites `/` to `/home.html`
- `dist/index.html` remains the empty React SPA fallback shell for protected routes such as `/today`
- SEO/content/AdSense validators now enforce the homepage/static-shell separation, and the production crawler validator explicitly checks both `/` and `/today`

This correction does not remove public content, change the 29 indexable-route topology, enable ads, alter AdSense review state, change Firebase rules/Functions/indexes, or change billing/nutrition/Brain decision logic.

This document defines the current cleanup baseline. It is intentionally short and practical so future sessions do not reintroduce old files, stale docs, or mismatched generated assets.

## Current baseline

- The implementation source of truth is the current uploaded repository plus approved in-session changes.
- `node_modules`, `dist`, coverage output, Vite caches, Firebase debug logs, generic log files, macOS `.DS_Store` files, Android local SDK paths, Android Studio workspace state, and Xcode per-user `xcuserdata` state are generated/local artifacts and should not be committed.
- `DELETIONS.md` is the only active deletion ledger.
- `DELETE_MANIFEST.md` must not be reintroduced.
- Open Graph/Twitter metadata in `index.html` points to the committed `public/og-image.svg` asset.
- `scripts/generate-og-image.mjs` regenerates that SVG asset and must stay aligned with `index.html`.
- `npm run baseline:validate` is the repo-level cleanup guardrail.
- `npm run seo:validate` also checks that the configured Open Graph/Twitter image asset exists in `public/`.


## 2026-07-10 AdSense and recent UI cleanup audit

The cleanup audit inspected recent menu, quick-filter, camera, ads, docs, and generated-artifact areas before packaging. No source files were deleted in this pass because no additional file met the safe-deletion threshold after checking imports, route ownership, package scripts, validators, native projects, Firebase surfaces, and documentation references.

Verified cleanup changes were limited to stale code inside active owners: removed the duplicate local QA-environment helper from `GlobalFeedbackLayer`, removed stale AdSlot placeholder-layer CSS/rendering paths, and kept Quick Log / Meals inline filter drift prevention in the shared `SearchFilterQuickAddHeader` owner.

Intentionally preserved despite cleanup suspicion: `docs/updates/redesign/status.md`, AdMob config placeholders, native `ios/` and `android/` projects, scanner/camera helper split files, and existing menu geometry helpers. These are messy/risky areas, not proven stale deletion targets.

## 2026-07-07 safe cleanup audit

A follow-up interaction pass included a repo cleanup audit before packaging. The audit checked for generated/local artifacts, stale baseline cleanup paths, unexpected durable-rule docs, duplicate deletion ledgers, and current cleanup guardrails. No additional files were removed because the repo did not contain verified stale artifacts or orphan baseline files that could be safely deleted without product risk.

Cleanup principle confirmed: full repo cleanup does not mean broad refactoring or deleting product placeholders. Remove only files that are proven stale through source, test, script, config, validator, and documentation-reference checks.

## Removed stale runtime/source files

The following files were removed after source search confirmed they had no runtime imports and no package-script ownership:

- `src/components/layout/SectionHeaderBlock.jsx`
- `src/components/layout/SectionHeaderBlock.module.css`
- `src/components/ui/LogInfoPopup.jsx`
- `src/components/ui/LogInfoPopup.module.css`
- `src/features/public/components/PublicFormSubmitState.jsx`
- `src/features/dashboard/components/hero/CalorieHistoryHeroCard.jsx`
- `src/features/dashboard/components/hero/MacroTrendHeroCard.jsx`
- `src/features/dashboard/components/hero/heroCardPrimitives.js`
- `src/features/dashboard/components/hero/DashboardHeroCards.module.css`

The following orphan CSS modules were removed after verifying their paired components no longer import them:

- `src/app/AuthenticatedShell.module.css`
- `src/components/ui/AnalyticsSectionFrame.module.css`
- `src/features/history/components/HistoryCustomRangeModal.module.css`
- `src/features/insights/components/InsightsHighlightsSection.module.css`
- `src/features/more/MoreScreen.module.css`

## Intentionally preserved files that may look old

Do not delete these categories only because names include legacy, baseline, placeholder, or deferred:

- Firebase schema compatibility and legacy profile/avatar references used for existing user data.
- Firebase operation inventory documentation used by `npm run readiness:firebase-entrypoints`.
- PWA/mobile documentation used by `npm run mobile:validate`, `npm run overlay:validate`, and related checks.
- Voice-log, ads, native app, Facebook auth, and email-link auth placeholder/docs unless the product scope is explicitly removed.
- Store action/helper/selector split files. Some are imported through store composition or kept as stable boundaries for future work even if direct static import checks are noisy.
- `src/lib/charts/rechartsAdapter.jsx`, which is owned by the Vite alias for `recharts`.

## Cleanup rule for future sessions

Before deleting anything:

1. Search runtime imports, tests, package scripts, Vite/Firebase/Vercel config, and validators.
2. Confirm whether the file protects old user data, migration compatibility, or validator contracts.
3. Remove only the proven stale file and its paired test/CSS if also unused.
4. Run `npm run baseline:validate`, `npm run lint`, and `npm run build` at minimum.
5. Update `CHANGELOG.md`, `DELETIONS.md`, and this document when the baseline changes.

## 2026-06-30 local artifact cleanup

Removed local machine artifacts that were accidentally present in the source-delivery ZIP after verifying they are not runtime source, Firebase config, app assets, rules, indexes, or intended native configuration:

- `.DS_Store`
- `ios/App/.DS_Store`
- `android/local.properties`
- `android/.idea/workspace.xml`
- `ios/App/App.xcodeproj/xcuserdata/`
- `ios/App/App.xcodeproj/project.xcworkspace/xcuserdata/`
- `ios/App/CapApp-SPM/.swiftpm/xcode/xcuserdata/`

The cleanup guardrail now fails if these artifacts re-enter the repo. Intended native source/config files such as `GoogleService-Info.plist`, `google-services.json`, project files, Gradle files, assets, rules, indexes, env files, and active docs remain preserved.

