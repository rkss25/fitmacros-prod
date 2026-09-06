# Phase 1A — freeze, inventory and executable baseline closure ledger

Last updated: 2026-09-05

Controlling source: `fitmacros_react_native_universal_migration_master_plan_2026-09-03.pdf`, section 6.1.

This document reconciles the repository to the master plan's real Phase 1A definition. Historical internal labels such as `Phase 1B.1` through `Phase 1B.6` are retained only as names of already-approved implementation checkpoints; they do **not** replace the master-plan phase numbering.

## Phase 1A requirement ledger

| # | Master-plan requirement | Verified evidence | Closure state |
| ---: | --- | --- | --- |
| 1 | migration tag/branch + exact baseline checksum/version | immutable archive and fingerprints in `evidence/phase1a/BASELINE-MANIFEST.md`; archive SHA-256 is pinned | Local tag and legacy branch resolve to `8b51ec5465b22f3d07060d04f37852649a5cdcd8`; active migration branch exists. Earlier **external Git evidence pending** wording described ZIP-only evidence. Remote preservation was not reassessed here; native ownership remains protected |
| 2 | full currently applicable validation baseline recorded | exact-commit 2026-09-05 results and dispositions in `evidence/phase1a/EXACT-BASELINE-VALIDATION.md` and `VALIDATION-MATRIX.md` | **satisfied** — failures are explained and retained; this does not mark failed commands as passing |
| 3 | route/feature inventory and parity seed | `BASELINE-INVENTORY.md` and `PARITY-MATRIX.md`; 45 manifest routes = 29 indexable public + 5 public utility/noindex + 11 protected/noindex | **closed** |
| 4 | representative visual screenshots | six checksum-pinned public/static screenshots in `evidence/phase1a/screenshots/`; approved 20-state runtime capture manifest retained in `evidence/phase1a/runtime-visual-baseline.json`; explicit user waiver recorded in `evidence/phase1a/phase1a-item4-waiver.json` | **WAIVED BY USER** — runtime/authenticated PNG completion is not claimed; the user explicitly waived this Phase 1A evidence requirement on 2026-09-05 and instructed the migration to proceed |
| 5 | golden Brain/domain fixture outputs | `evidence/phase1a/brain-domain-golden-baseline.json`: 31 scenario expected-output contracts; original/current canonical engine tree fingerprint is identical | **closed** |
| 6 | Firebase/Functions/entitlement/analytics/billing/ads/consent/PWA inventory | `BASELINE-INVENTORY.md` | **closed** |
| 7 | Vercel redirects/rewrites/security/X-Robots/auth-helper contract | `BASELINE-INVENTORY.md`, `PARITY-MATRIX.md`, current `vercel.json` reference | **closed** |

## Gate 1A decision

**Phase 1A is closed. Item 4 is closed by explicit user waiver, not by screenshot completion.**

The controlling PDF, page 17, section 6.1 item 2 requires full applicable validation pass/fail evidence and no unexplained failing baseline; it does not require every baseline command to pass. The exact-commit run makes known failures distinguishable from later migration regressions. The user approved this disposition on 2026-09-05. Failed composite gates remain failed, and their blocked nested checks remain unverified.

The controlling plan ordinarily requires item 4 before Gate 1A. On 2026-09-05 the user explicitly overrode that requirement for Phase 1A closure, confirmed an older legacy-repository backup is retained, and instructed the migration to move on without the runtime screenshot set. The repository therefore records a waiver instead of inventing missing evidence. The six public/static references remain valid; the 20-state runtime matrix is preserved for historical/reference use and no pending runtime PNG is represented as complete.

Phase 1B is now the active controlling phase. Its own Git recovery/native-ownership safety prerequisite is **not** waived by the screenshot decision: legacy `ios/` and `android/` must remain untouched until the Phase 1B recovery verifier passes in the GitHub-backed migration checkout. Later-phase implementation remains pre-existing groundwork until its controlling phase is accepted.


## Phase 1A item 4 capture implementation — 2026-09-05

The approved capture matrix is now machine-readable in `evidence/phase1a/runtime-visual-baseline.json` and covers 20 representative authenticated/mobile states across 390×844, 430×932, 768×1024 and 1440×900. `scripts/capture-phase1a-visual-baseline.mjs` uses Chrome/Chromium DevTools directly, stores no credentials, modifies no application code, and checksum-pins each completed PNG.

The current legacy/reference onboarding implementation has no manual-target branch. The approved evidence disposition is recorded as `onboarding-manual-target: not-applicable-to-current-reference`; the real `recommendedPlan` state is required instead. No onboarding behavior was added or removed.

`npm run migration:phase1a:source:validate` and the formal `npm run migration:phase1a:validate` verify the preserved evidence structure plus `phase1a-item4-waiver.json`. Formal acceptance does not require the 20 runtime PNGs after the explicit waiver, and the validator reports that distinction rather than claiming screenshot completion.

## Exact baseline recovery identity

- archive: `fitmacros_react_native_migration_phase1_baseline_full_repo_2026-09-03(1).zip`
- SHA-256: `7c306eacdeb923d36ec643c00a33af787fb7b052195c40912e72750b5f28958a`
- archive Git metadata: absent
- canonical Brain tree fingerprint: `8506c8ba73ea32447fecf33262412cd5c461b371b46f030ef2779789e4e1998f`
- Brain scenario contract count: 31
- route count: 45

## Validation provenance

Do not collapse these into one claimed run:

### Exact Phase 1A archive/source validation — 2026-09-03

The Phase 1A environment executed the source/static repository validators recorded in `VALIDATION-MATRIX.md`. Dependency-backed root tests/build were explicitly deferred because a complete dependency install could not be established in that sandbox.

### Pre-migration executable hardening evidence — late August 2026

The immediately preceding production/reference hardening evidence recorded a clean application baseline around 245/245 Vitest files and 1345/1345 tests, Functions 126/126, Firestore rules 43/43, lint and dependency-audit closure after the approved Functions dependency correction. This is historical evidence, not mislabeled as a September 3 rerun.

### Current carry-forward regression evidence — 2026-09-04

The accepted migration repository subsequently passed 246/246 Vitest files and 1347/1347 tests, lint, TypeScript, legacy Vite production build, 29-route prerender/SEO validation, Expo static export and isolated CNG validation. This demonstrates that the preserved legacy/reference app and canonical Brain remain healthy after the already-approved migration groundwork; it does not rewrite the historical Phase 1A baseline.

## Next master-plan work

**Phase 1B — Create the Expo universal foundation** is now active. Items 1–3 and 5–9 are already implemented as verified groundwork. The next action is Phase 1B item 4: verify the immutable recovery tag plus `migration/react-native-universal` branch in the GitHub-backed checkout, then use the guarded native-ownership transfer helper.

Do not jump to Phase 1C or onboarding/profile. Phase 1C starts only after Phase 1B item 4 and the Phase 1B acceptance gates pass; onboarding/profile remains Phase 1I.
