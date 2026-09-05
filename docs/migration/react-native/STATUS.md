# fitmacros React Native migration status

Last updated: 2026-09-05

## Current controlling master-plan phase

**Phase 1A — Freeze, inventory and executable baseline: incomplete. Item 2 is satisfied; item 4 remains incomplete.**

The 2026-09-05 documentation reconciliation supersedes the earlier claim of Phase 1A closure. Exact-baseline failures are recorded and explained in `evidence/phase1a/EXACT-BASELINE-VALIDATION.md`; failed commands remain failed. Existing Phase 1B and later implementation is pre-existing groundwork, not phase acceptance. Neither Phase 1B native ownership transfer nor Phase 1C work is authorized.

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

The exact remaining visual closure blocker is **Phase 1A item 4**: representative key authenticated/mobile runtime screenshots at agreed desktop/mobile viewports. Six public/static captures do not satisfy this missing coverage. The repository now contains the approved 20-state capture manifest and a guided Chrome/Chromium capture helper, but no authenticated runtime PNGs have been fabricated in this tool environment. This requirement remains part of Phase 1A, not merely a later pre-route gate.

Input approved handoff checkpoint: `d3733c0feb35294b3ea4e90be408a004381a4364` (`docs: reconcile Phase 1A item 2 baseline evidence`). This item-4 capture-tooling checkpoint is layered on top of that source state. The ZIP intentionally contains no `.git`, so the input checkpoint identity is user-provided handoff provenance rather than locally re-resolved Git evidence. The user separately confirmed GitHub `main` and `migration/react-native-universal` at that commit before this handoff. Recovery references remain protected and native-transfer prerequisites are not changed by this task.

The following Phase 1B inventory is historical candidate context only; it grants no authority to proceed.

## Real Phase 1B nine-item status

See `PHASE-1B-FOUNDATION.md` for the controlling ledger.

- Items 1–3: implemented — Expo SDK 57/TypeScript/Router, standard `src/app` + Metro, static web output.
- Item 4: `expo-dev-client` and isolated CNG are implemented; migration-branch native ownership transfer remains **externally blocked** until the real Git recovery tag/branch is verified. StackBlitz recovery runs confirmed that its Git shim rejects both `git rev-list` and `git log --format`. Repo helpers therefore use plain `git log`, positional `git rev-parse`, direct `.git/HEAD` branch reading, plain `git remote`/`git fetch`, and plain `git status` only; destructive native removal remains fail-closed.
- Item 5: implemented — `app.config.ts`, `eas.json`, canonical production identity `app.fitmacros.app`.
- Item 6: implemented — development/preview/production variants use distinct device identities and schemes.
- Item 7: implemented — `.nvmrc` pins Node `22.23.1`; npm/lockfile and Functions Node 22 compatibility are preserved.
- Item 8: implemented — Expo Doctor and dependency validation scripts exist.
- Item 9: implemented — platform/data adapter directories and dependency-boundary guards exist.

The current ZIP therefore remains a **Phase 1B candidate**, not an accepted Phase 1B checkpoint.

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

- ZIP handoff lacked Git proof; local refs are now observed above, remote preservation not reassessed
- no Xcode compilation
- no Android/Gradle compilation
- no simulator/physical-device validation
- no EAS Build/Submit/Update evidence
- no authenticated screenshot baseline from this sandbox; managed Chromium blocks the local legacy runtime and no authenticated fitmacros credentials/session are available to the tool environment

These remain explicit when their controlling phase/gate requires them.

## Next authorized work

Phase 1A item 4 capture preparation is now implemented and authorized. The next closure action is to run `npm run migration:phase1a:visual:capture` against the real legacy Vite runtime from a normal authenticated Mac/Chrome session, review the 20 PNGs for privacy/state correctness, then rerun the formal Phase 1A validator and reconcile closure docs. Stop at Phase 1A; do not begin Phase 1B native ownership transfer or Phase 1C.

Do not begin Phase 1C until the immutable `pre-rn-migration-2026-09-03` tag and `migration/react-native-universal` branch are verified against the Phase 1A fingerprints, the migration branch no longer tracks legacy generated native projects, and the Phase 1B acceptance commands pass.
