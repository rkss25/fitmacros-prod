# Phase 1A — freeze, inventory and executable baseline closure ledger

Last updated: 2026-09-04

Controlling source: `fitmacros_react_native_universal_migration_master_plan_2026-09-03.pdf`, section 6.1.

This document reconciles the repository to the master plan's real Phase 1A definition. Historical internal labels such as `Phase 1B.1` through `Phase 1B.6` are retained only as names of already-approved implementation checkpoints; they do **not** replace the master-plan phase numbering.

## Phase 1A requirement ledger

| # | Master-plan requirement | Verified evidence | Closure state |
| ---: | --- | --- | --- |
| 1 | migration tag/branch + exact baseline checksum/version | immutable archive and fingerprints in `evidence/phase1a/BASELINE-MANIFEST.md`; archive SHA-256 is pinned | **external Git evidence pending** because handoff ZIPs contain no `.git`; legacy native ownership remains protected until a real tag is verified |
| 2 | full currently applicable validation baseline recorded | original Phase 1A source/static run in `VALIDATION-MATRIX.md`; historical pre-migration executable evidence; current regression evidence including 1347/1347 tests and production build | **sufficient executable baseline recorded**, with provenance separated by date/source rather than retroactively claiming unrun commands |
| 3 | route/feature inventory and parity seed | `BASELINE-INVENTORY.md` and `PARITY-MATRIX.md`; 45 manifest routes = 29 indexable public + 5 public utility/noindex + 11 protected/noindex | **closed** |
| 4 | representative visual screenshots | six checksum-pinned public/static screenshots in `evidence/phase1a/screenshots/`; protected/authenticated capture protocol in `evidence/phase1a/VISUAL-BASELINE.md` | **public/static captured; authenticated external capture remains a hard pre-route gate** |
| 5 | golden Brain/domain fixture outputs | `evidence/phase1a/brain-domain-golden-baseline.json`: 31 scenario expected-output contracts; original/current canonical engine tree fingerprint is identical | **closed** |
| 6 | Firebase/Functions/entitlement/analytics/billing/ads/consent/PWA inventory | `BASELINE-INVENTORY.md` | **closed** |
| 7 | Vercel redirects/rewrites/security/X-Robots/auth-helper contract | `BASELINE-INVENTORY.md`, `PARITY-MATRIX.md`, current `vercel.json` reference | **closed** |

## Gate 1A decision

**Phase 1A source/control baseline is closed for continued non-destructive migration work.**

The legacy implementation is reproducible enough to distinguish source/domain/integration regressions from later migration work because the exact archive is checksum-pinned, route/integration contracts are inventoried, the 31 Brain scenario expectations are frozen, and strong historical/current executable evidence is recorded.

Two environment-dependent artifacts are deliberately not fabricated:

1. the Git tag/branch/commit proof cannot be created from ZIP handoffs without `.git`;
2. authenticated visual screenshots cannot be generated faithfully in this sandbox without a real authenticated reference session.

Those are therefore **hard safety gates**, not waived requirements:

- do not remove/replace the committed legacy Capacitor native projects until the real Git recovery tag is verified in the GitHub-backed workspace;
- do not accept a presentation-bearing route migration until its current reference screenshots are captured at the required representative viewports.

This interpretation preserves the master-plan safety intent without claiming evidence that was never produced.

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

The next phase to audit/complete is **Phase 1B — Create the Expo universal foundation**, using the nine numbered requirements in section 6.2 of the controlling PDF.

Do not jump to onboarding/profile. That work belongs to Phase 1I after Phases 1B through 1H have been accepted in master-plan order.
