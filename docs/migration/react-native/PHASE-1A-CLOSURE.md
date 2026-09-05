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
| 4 | representative visual screenshots | six checksum-pinned public/static screenshots in `evidence/phase1a/screenshots/`; protected/authenticated capture protocol in `evidence/phase1a/VISUAL-BASELINE.md` | **INCOMPLETE** — public/static captured; representative key authenticated/mobile runtime screenshots remain missing at agreed desktop/mobile viewports |
| 5 | golden Brain/domain fixture outputs | `evidence/phase1a/brain-domain-golden-baseline.json`: 31 scenario expected-output contracts; original/current canonical engine tree fingerprint is identical | **closed** |
| 6 | Firebase/Functions/entitlement/analytics/billing/ads/consent/PWA inventory | `BASELINE-INVENTORY.md` | **closed** |
| 7 | Vercel redirects/rewrites/security/X-Robots/auth-helper contract | `BASELINE-INVENTORY.md`, `PARITY-MATRIX.md`, current `vercel.json` reference | **closed** |

## Gate 1A decision

**Phase 1A remains incomplete. Item 2 is satisfied; item 4 remains a closure blocker.**

The controlling PDF, page 17, section 6.1 item 2 requires full applicable validation pass/fail evidence and no unexplained failing baseline; it does not require every baseline command to pass. The exact-commit run makes known failures distinguishable from later migration regressions. The user approved this disposition on 2026-09-05. Failed composite gates remain failed, and their blocked nested checks remain unverified.

This supersedes the earlier source/control closure interpretation. Item 4 cannot be postponed solely to a later per-route gate: capture representative public and key authenticated/mobile layouts at agreed desktop/mobile viewports before declaring Phase 1A complete. The six static public references do not fulfill the missing runtime coverage.

No Phase 1B native ownership transfer or Phase 1C work is authorized. Later-phase implementation remains pre-existing groundwork. Local recovery refs were observed, but remote recovery/ownership prerequisites are not accepted by this documentation reconciliation.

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

Complete the outstanding Phase 1A item 4 visual evidence before requesting Phase 1A acceptance. No capture is performed or authorized by this documentation-only reconciliation.

**Phase 1B — Create the Expo universal foundation** remains the next numbered phase after Phase 1A acceptance and separate authorization; its ownership transfer is not the current action.

Do not jump to onboarding/profile. That work belongs to Phase 1I after Phases 1B through 1H have been accepted in master-plan order.
