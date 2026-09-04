# fitmacros React Native migration status

Last updated: 2026-09-04

## Current controlling master-plan phase

**Phase 1A — freeze, inventory and executable baseline: source/control closure accepted with two explicit external safety gates.**

The repository phase numbering has been reconciled to the controlling PDF. Historical internal labels `Phase 1B.1` through `Phase 1B.6` remain valid names for already-approved implementation checkpoints only; they are **not** the controlling master-plan phase sequence.

The next master-plan phase to audit and complete is **Phase 1B — Create the Expo universal foundation**, using all nine requirements in section 6.2 of the PDF. Do not jump to onboarding/profile; that protected-feature migration belongs to **Phase 1I**.

## Phase 1A closure state

See `PHASE-1A-CLOSURE.md` for the seven-item ledger and evidence provenance.

- Immutable legacy archive: `fitmacros_react_native_migration_phase1_baseline_full_repo_2026-09-03(1).zip`
- Legacy archive SHA-256: `7c306eacdeb923d36ec643c00a33af787fb7b052195c40912e72750b5f28958a`
- Legacy archive Git metadata: absent
- Verified route contract: 45 routes = 29 indexable public + 5 public utility/noindex + 11 protected/noindex
- Frozen Brain/domain scenario contracts: 31
- Canonical legacy Brain tree fingerprint: `8506c8ba73ea32447fecf33262412cd5c461b371b46f030ef2779789e4e1998f`
- Public/static visual references captured from the immutable legacy archive: 6 PNGs spanning 390, 430, 768 and 1440 widths
- Firebase/Functions/entitlement/analytics/billing/ads/consent/PWA contracts: inventoried in `BASELINE-INVENTORY.md`
- Vercel rewrite/header/Firebase-auth-helper/X-Robots contracts: inventoried

Two artifacts cannot be truthfully produced from the uploaded ZIP-only environment and remain hard safety gates rather than being waived:

1. **Git recovery proof** — the real GitHub-backed workspace must verify an immutable pre-migration tag/commit and migration branch before later native-project ownership transfer/removal of legacy generated native projects.
2. **Authenticated visual reference capture** — current reference screenshots must be captured before accepting each presentation-bearing protected route migration. Synthetic screenshots are not acceptable baseline evidence.

These gates do not authorize skipping master-plan phases. They constrain the later actions that depend on the missing external evidence.

## Ongoing repository source of truth

The latest approved repository remains the ongoing implementation source of truth. The original Phase 1A legacy archive is an evidence/recovery reference only and must never be used to overwrite newer approved work.

The repository currently contains already-approved migration groundwork beyond Phase 1A. Preserve it. Do not roll it back merely because its old internal phase labels were incorrect.

## Existing groundwork mapped to the controlling PDF

| Historical internal checkpoint | Existing implementation | Correct master-plan relationship |
| --- | --- | --- |
| `1B.1` | Expo SDK/TypeScript/Router/dev-client/config foundation | substantial **Phase 1B** groundwork |
| `1B.2` | standard `src/app` route groups/shells, legacy app moved to `src/legacy-app` | early **Phase 1F** groundwork plus Phase 1B router-root configuration |
| `1B.3` | Expo static-web/PWA/SEO source/export infrastructure | early **Phase 1G** groundwork plus Phase 1B static-output configuration |
| `1B.4` | platform service/data adapter boundaries | early **Phase 1D** groundwork plus Phase 1B item 9 boundary work |
| `1B.5` | Brain/domain/runtime compatibility and parity | substantial **Phase 1C** groundwork |
| `1B.6` | deterministic cross-foundation integration gate | internal validation checkpoint; not a master-plan phase |

Presence of early groundwork does **not** automatically accept the corresponding later master-plan phase. Each phase must still be audited against every numbered requirement in the controlling PDF and any missing items completed in order.

## Current production/reference architecture

**React + Vite + Capacitor remains the live production/reference architecture until explicit Phase 1M cutover approval.**

- `src/main.jsx` boots `src/legacy-app/App.jsx`.
- current product feature behavior remains under `src/legacy-app/**`, `src/features/**`, `src/components/**`, `src/stores/**`, `src/lib/**`, `src/core/engine/**`, and `src/domain/**`.
- `vite.config.js`, `index.html`, `vercel.json`, current prerender/SEO scripts and `npm run build` remain the production web/PWA path.
- committed `ios/**` and `android/**` remain the Capacitor production/reference native projects.
- `src/app/**` is the Expo Router universal route tree and remains placeholder/routing groundwork rather than migrated product feature UI.
- `src/platform/**`, `src/data/**`, and `src/runtime/**` are already-approved migration boundaries/groundwork and must be preserved.
- production Firebase/Functions/Firestore/Storage, Paddle, RevenueCat Capacitor, ads, consent and analytics contracts remain in force until their controlling master-plan phases explicitly migrate ownership.

No Vercel production deployment, Firebase deployment, EAS release, in-place Expo Prebuild, native application cutover, or product feature migration is authorized by this Phase 1A closure reconciliation.

## Validation evidence carried forward

### Exact Phase 1A source/static evidence — 2026-09-03

The original Phase 1A run completed the source/static repository validators recorded in `VALIDATION-MATRIX.md`. Dependency-backed root installation/build/test work that could not execute in that environment remains recorded as deferred rather than retroactively claimed.

### Historical pre-migration executable evidence

Late-August production/reference hardening evidence records application tests around 245/245 files and 1345/1345 tests, Functions 126/126, Firestore rules 43/43, lint and dependency-audit closure. It is retained as historical pre-migration evidence, not mislabeled as a September 3 run.

### Current carry-forward regression evidence — 2026-09-04

The latest accepted repository subsequently passed:

- focused Brain/runtime: 45/45
- full Vitest: 246/246 files, 1347/1347 tests
- TypeScript
- lint
- Expo static export and generated web/PWA/SEO validation
- isolated CNG/prebuild validation without modifying committed Capacitor native projects
- legacy Vite production build
- 29-route prerender/SEO validation

Expo Doctor separately reported external service/network failures plus a StackBlitz workspace `.expo` warning; canonical source already ignores/rejects `.expo` through repository hygiene.

## External/native evidence not claimed

- no Git tag/commit/remote proof from the ZIP handoff
- no Xcode compilation
- no Android/Gradle compilation
- no simulator/physical-device validation
- no EAS Build/Submit/Update evidence
- no authenticated screenshot baseline from this sandbox

These remain explicit when their controlling phase/gate requires them.

## Next authorized work

**Audit and complete master-plan Phase 1B only.**

Use the nine numbered requirements in section 6.2 of the controlling PDF. Existing groundwork may satisfy some requirements, but verify each against actual code. Do not implement Phase 1C or later work as part of that Phase 1B closure unless a change is strictly necessary to preserve already-approved code.
