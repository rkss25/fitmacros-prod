# Authenticated experience redesign — work in progress

Date: 2026-09-24. Workflow 1 — Online Repo.

## Authority

The accepted baseline is `fitmacros-public-design-integrated-2026-09-23-full-repo.zip`, SHA-256 `5d1f7737c1ff1819d49d1c67c789aa33d7ae0e1f0e46d9d247c5427db6123776`. The user confirmed its public deployment works. Do not restore an older migration or UI repository over it.

The user explicitly authorizes reorganizing navigation, screens, menus, grouping and discovery while preserving existing capabilities and underlying behavior. One React Native UI/UX is required across browser, PWA, iOS and Android. Responsive changes may affect available width, spacing, sizing and wrapping, but must not create a different desktop product. Preserve user accent/theme preferences. Public marketing changes are outside this authenticated redesign.

## Current implementation

- `TodaySurface.tsx` is a new shared React Native presentation, used by the existing web and native Today data containers. The platform containers retain their established bootstrap/Brain behavior; native Brain memory activation is not silently expanded.
- Shared Today includes nutrition summary, macro progress, all guidance, collapsible meal groups, food detail modal, photos, template favorites, confirmed deletion, ads, and loading/error states.
- The web/native application shells and other feature screens are still the prior implementations. This is NOT a complete unified authenticated app.
- The palette is presently scoped to Today; accent customization must be incorporated before final acceptance.
- `scripts/build-authenticated-preview.mjs` produces an offline preview using the actual shared component and synthetic fixtures. No production route or auth bypass was added.

## Verified / outstanding

- Accepted ZIP checksum and CRC verified.
- First production Expo web build passed after Today integration; a subsequent final build was started and still requires its completion result to be checked.
- New Today UI interaction suite: 8/8 passed using real React Native Web components.
- Approved public integration suite: 65/65 passed.
- Source UI validators passed after replacing obsolete Today presentation markers with shared-component checks.
- Typecheck: three remaining baseline errors (Quick Log web route prop/callable inference, NativeProtectedTabs ColorValue). No new Today errors after annotations and test type import.
- Full default test suite remains red. Current run: 73 failed / 198 passed files; 266 failed / 1081 passed tests. This differs from accepted baseline (72/199 files, 273/1087 tests); Dashboard test collection/expectations must be reconciled, not described as an unchanged failure set.
- Functions test run in the new copy failed because its dependencies were not copied/installed; must restore the existing local dependency symlink or install from unchanged lock and rerun before claiming a result.
- Browser preview blocked with `ERR_BLOCKED_BY_CLIENT` at the local preview URL. No new visual screenshots or device validation have been obtained. Do not use an unauthorized alternate browser mechanism.
- No deployment, push, Firebase mutation, live sign-in, iOS/Android build or device smoke performed.

## Known parity work before route conversion

| Area | Preserve while reorganizing |
| --- | --- |
| Today | Canonical target selection, Brain guidance, photos/details, template favorite, deletion, ads, async states |
| Food logging | Curated foods, saved foods, recent history, favorites, category/search, servings, quick-add validation, template limits, scanning and photo lifecycle |
| Saved meals | CRUD, favorite, search/category filters, recurring schedule dates/weekdays/time/default meal times, Premium locks, photo upload cleanup and quotas |
| History | Date presets/custom ranges, sorting/day expansion, entitlement limits, delete, adjustments and their entitlement gate |
| Insights | Full range controls, all trends, highlights, engine-based guidance, weight logs and phases |
| Simulator | Existing scenario controller, controls, validation, charts and Premium gate; no saved-target mutation |
| Profile | Body/goal/target forms, photo/quota, initial onboarding baseline, subscription, strategy review and privacy |
| Account/settings | Theme/accent, notifications, billing platform differences, account deletion/restore, feedback, install/help/legal, admin/wiki permissions |

Next work: unified capability/navigation model and shared shell, then complete feature parity and shared screen implementation. Do not merely route web to the existing reduced native implementations. Preserve old route entry links as compatibility paths where useful. Final delivery must include full updated repository, verified test/build results, exact remaining limitations and deployment classification.


## Continuation checkpoint — 2026-09-24

Shared React Native shells and Today/Food/Saved Meals/Journal/Progress/Planning/Profile/Premium/Notifications/Feedback are now implemented in the working tree. The four primary sections are Today, Food, Progress, and You. Settings includes appearance, consent, account deletion, sign-out and existing help/legal/admin links. Account deletion is available directly within Settings, preserving the approved public information page. Platform billing/camera/security/PDF/notification adapters remain separate. Native device preferences and weekly meal-management usage persist via AsyncStorage. Custom auto-log times and dates/weekdays are retained.

This checkpoint is NOT release-ready: current complete-screen regression, source-validator reconciliation and latest exports remain in progress. Earlier passing exports predate the newest utilities. No browser visual or native device validation has occurred. No deployment or Firebase mutation. Added Expo print/share/document-picker/file-system dependencies require refreshed native binaries. Remaining checks include Today customization, profile/photo controls, scanner presentation parity, runtime fixture coverage, and deployment classification.
