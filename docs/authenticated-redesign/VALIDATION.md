# Verification record — 2026-09-24

Workflow 1 source handoff. This record does not close any native runtime, provider, store or Phase 2M gate.

| Check | Result |
| --- | --- |
| `npm run build` | PASS: Expo web export, service-worker stamp and web/PWA/SEO export validator |
| `npm run expo:typecheck` | PASS |
| `npm run lint` | PASS with zero errors; one existing react-refresh warning in ProtectedNavigationContext.jsx |
| `npm run uiux:source:validate` | PASS; source ownership only |
| `npm run test:authenticated-design` | 22/22 PASS across 4 files |
| Scanner controller/profile/Quick Log focused tests | 10/10 PASS across 4 files |
| Approved public integration suite | 65/65 PASS across 2 files |
| Functions tests | 138/138 PASS |
| Expo iOS JS export, no bytecode | PASS; not an Xcode compile or device run |
| Expo Android JS export, no bytecode | PASS; not a Gradle compile or device run |
| Complete default Vitest suite | See full-suite results below; NOT a passed gate |
| Expo dependency compatibility | Online check blocked by HTTP proxy timeout. Offline check reports dependencies up to date, with Expo's offline reliability caveat. Added package versions also match installed Expo 57 bundled metadata. |
| Source comparison | No changes to public marketing/assets, canonical Brain, Functions, Firebase rules/indexes or Vercel configuration |
| Release planner | Web deployment and native build/validation required. Dependency installation required. No Firebase backend/rules/indexes deployment; not an EAS Update-only change. |

The focused shared suite renders real React Native Web screens and real extracted controllers/domain models with service/store boundaries mocked. It checks manual food validation/calorie authority, logging payloads, recurring schedule times/weekdays, Premium gates, journal deletion confirmation, progress model rendering, scenario report without target writes, profile editing without writes on opening, native user selection, account deletion confirmation/logout, scanner busy/result actions, Today interactions and preference/quota persistence. These tests do not replace live provider/device QA.

## Dependency audit

Root production audit: 5 findings (3 moderate, 2 high). Functions production audit: 4 findings (3 moderate, 1 high). 39 entries were reported outdated. These existing dependency findings were not remediated as an unrelated upgrade campaign. Lockfile comparison shows only Expo print, sharing, document-picker additions and file-system 57.0.6→57.0.7. Existing ads pin remains 16.3.4. Do not describe the dependency audit as clean.

## Unperformed or blocked checks

- Authenticated browser visual review/screenshots: local preview was rejected with ERR_BLOCKED_BY_CLIENT.
- Real iOS/Android compile, installation, launch, hardware camera, keyboard/safe-area/accessibility and provider/store testing: pending.
- Live authentication, billing, notifications, feedback submission and account deletion: not exercised against production.
- No Git push, Vercel deployment or Firebase deployment/mutation performed.

The source handoff can be reviewed and built, but production acceptance remains contingent on resolving relevant test failures and authenticated runtime/device review.

## Complete suite result

Final broad run: 1294 passed tests, 53 failed tests, 43 pending tests; 243 passed files and 29 failed files. This includes the Firestore rules suite without its required running emulator. `full-suite-results.json` lists every failed file and failed assertion/collection reason. These are observed failures, not proof that all failures predate this redesign.

Failure categories include old UI/source-location expectations, missing protected-navigation providers in fixtures, React Native module transforms/globals, unavailable Firestore emulator, and existing routing/ads/PWA contract discrepancies. Do not suppress these or describe this as a green regression gate. Three source guards were subsequently updated to follow the moved profile, progress and food controllers; their separate focused result is recorded below. The broad-suite totals are retained as executed, rather than arithmetically rewritten.

Post-move boundary checks: **7/7 passed across 3 files**, covering persisted profile target ownership, canonical Brain coaching history and quiet food/history prefetch behavior. Only source paths/shorthand expectations were updated; guarded invariants were preserved.
