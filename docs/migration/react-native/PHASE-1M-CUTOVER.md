# fitmacros Phase 1M — Full parity, cutover and retirement

## Current corrective status — 2026-09-10

Expo production promotion has occurred and the user has supplied live authenticated-route evidence. By explicit user instruction, forward Vite/Capacitor/`src/legacy-app` runtime ownership has also been retired after the separate frozen legacy rollback repository was proven buildable in StackBlitz. The forward repo no longer carries `vercel.legacy.json`; rollback instructions point to the frozen artifact documented in `LEGACY-ROLLBACK-REPOSITORY.md`.

Phase 1M is **not closed**: stable production verification is still pending because authenticated parity/performance issues were observed during corrective migration, final live SEO/PWA smoke remains pending, and the Phase 1 hard exit still needs actual iOS/Android development compile/launch evidence. Protected RN/RNW feature-presentation completion also remains Phase 1 work. Older pre-cutover text below is historical evidence and is superseded where it describes active Vite/Capacitor ownership.


Status: **Expo production active — forward legacy runtime retired; stability/native hard-exit pending**

Date: 2026-09-09

Phase 1L is user-accepted for sequencing. Phase 1M is now the controlling Phase 1 checkpoint. This phase separates three different things that must not be conflated:

1. migration implementation parity already accepted from Phases 1E–1L;
2. production-like preview/cutover evidence that must still be collected;
3. actual production promotion and later legacy retirement, both of which remain gated.

The user explicitly approved switching `fitmacros.app` to the Expo/React Native Web production pipeline on 2026-09-09. The first production attempt failed before Expo export because a legacy content validator still required Vite `.html` rewrites; production remained on the prior Ready deployment. This repository is the corrected cutover retry candidate.

## Master-plan mapping

| Phase 1M requirement | Current implementation/evidence | Status |
| --- | --- | --- |
| 1. Complete parity matrix for every production route/integration | `evidence/phase1m/parity-ledger.json` covers all 48 current static/article routes and 18 production integration contracts; `PARITY-MATRIX.md` summarizes the controlling ledger. | implemented |
| 2. Full web/PWA regression against current production | focused deterministic Phase 1M regression command is defined; authenticated safe-account/emulator checks are checklist evidence rather than a giant recursive harness. | pending execution at cutover checkpoint |
| 3. Production-like Vercel preview | accepted `vercel.expo-preview.json` remains the Expo candidate and preserves production header/auth-helper semantics while publishing Expo `dist/`; preview smoke helper is provided. | implementation ready; preview deployment pending |
| 4. SEO/PWA/auth/Paddle/AdSense/consent/analytics/Firebase/Functions/Brain validation | implementation owners are audited and represented in the parity ledger; focused regression/build/preview/manual evidence is split by concern. | pending final preview/runtime evidence |
| 5. Cutover rehearsal with rollback | local no-side-effect promotion/rollback rehearsal script passes and restores exact legacy Vercel bytes; production-like preview rehearsal remains pending. | partially evidenced |
| 6. Promote after explicit approval | Explicit approval is recorded. `vercel.json` is the active Expo production configuration; rollback is preserved in the separately frozen legacy repository artifact. | approved; corrected production retry pending |
| 7. Retire Vite/Capacitor only after stable production | `LEGACY-RETIREMENT-MANIFEST.md` records the completed forward runtime retirement and replacement owners. | executed for forward runtime; Phase 1 still open |
| 8. Remove obsolete docs/validators after retirement | current docs/validators are being reconciled to Expo-only forward ownership; historical evidence remains provenance only. | implemented; ongoing doc reconciliation |

## Full-suite reconciliation before production retry

A broad pre-cutover `npm run test` run executed 1,381 test cases and exposed five failures after 1,379 assertions had already passed. Review confirmed the failures were migration-harness drift rather than product defects: three provider mocks lacked exports now imported by the web platform adapters; the universal Brain/domain boundary test accidentally scanned the platform-resolving auth runtime; and the Google auth hosting test still required the retired Vite SPA fallback. Those tests now validate the current Expo architecture while retaining the legacy rollback contract separately. No product behavior or dependency versions were changed to make the suite pass.

## Validation policy

Routine Phase 1M validation remains small:

```text
npm run migration:phase1m:source:validate
npm run migration:phase1m:test
npm run expo:typecheck
```

The normal `npm run validate` is only the Phase 1M source/readiness guard plus TypeScript. It does not replay Phases 1A–1L, run provider-heavy browser tests, build Expo web, invoke native toolchains, or deploy anything.

The focused Phase 1M test set covers deterministic contracts only: Brain golden behavior, environment mapping, Firebase schema compatibility, routes, article/public content, service-worker policy, auth-session routing, protected registry, billing/ads policy, observability transport and public submission contract.

### Explicit cutover-only checks

These are run once when the production-like preview and native-capable environment are available:

```text
npm run web:build
npm run migration:phase1m:preview:smoke -- https://<preview-host>
npm run migration:phase1m:rehearse
npm run native:compile:ios
npm run native:compile:android
npm run native:smoke:ios -- /today
npm run native:smoke:android -- /today
```

Provider/account/PWA-install checks remain human/runtime checklist evidence. They are not encoded as brittle exact-value tests.

## Expo static hydration CSP compatibility

Production Chrome identified the remaining blank-screen blocker as an inline Expo Router script element (`script-src-elem`) during static hydration. A hash-only allowance in the general `script-src` directive remained blocked in the deployed static response, so the Expo production/preview CSP now declares the element policy explicitly: `script-src-elem` permits the inline Expo bootstrap plus the existing trusted script origins, while `script-src-attr 'none'` continues to prohibit inline event-handler JavaScript. This is a cutover compatibility boundary for Expo static web, not permission for feature code to introduce inline event handlers. The stricter hash remains in `script-src` as a fallback and the legacy Vite rollback CSP is unchanged.

## Production-like Vercel candidate

`vercel.json` is now the approved Expo production configuration and is intentionally byte-equivalent to `vercel.expo-preview.json`. the separately frozen legacy repository preserves rollback. The active Expo configuration uses:

- build: `npm run web:build`;
- output: `dist`;
- clean static URLs rather than legacy `.html` rewrites/SPA fallback;
- Firebase auth-helper rewrite retained;
- every production security/SEO header surface retained byte-semantically;
- migrated `/onboarding`, `/feedback` and `/install-app` noindex headers added.

Environment **values** are not stored in this document. `src/runtime/config/clientEnvironment.ts` remains the client-safe VITE→EXPO_PUBLIC allowlist. During Vercel web builds, `scripts/expo-public-env-bridge.mjs` populates only missing `EXPO_PUBLIC_*` aliases from existing allowlisted client-safe `VITE_*` values before Expo export. Existing explicit `EXPO_PUBLIC_*` values win. Server-only/Functions values are never bridged. Native/EAS environments should continue to configure the `EXPO_PUBLIC_*` names directly.

## Cutover rehearsal / rollback contract

`npm run migration:phase1m:rehearse` performs a local no-side-effect configuration rehearsal:

1. hash the current legacy `vercel.json`;
2. simulate replacing it with the Expo preview candidate in a temporary workspace;
3. verify the candidate is byte-identical to `vercel.expo-preview.json`;
4. restore the legacy configuration;
5. verify rollback restores the exact original bytes.

This does not deploy or mutate the repository. The rehearsal result is recorded in `evidence/phase1m/cutover-evidence.json`.

Before production promotion, the same candidate must pass a real Vercel preview plus the runtime checklist. If production verification requires rollback, deploy the separately frozen legacy rollback repository; do not reconstruct Vite/Capacitor inside the forward Expo repository.

## Hard blockers before production promotion

Production promotion remains blocked until all of these are evidenced:

- focused Phase 1M regression + TypeScript + one Expo web build;
- production-like Vercel preview smoke;
- authenticated safe-account compatibility across core web flows;
- SEO/static HTML + installed-PWA update/offline verification;
- auth/Paddle/AdSense/consent/analytics/Firebase/Functions/Brain cutover checklist completion;
- actual iOS and Android development compile/launch viability required by the Phase 1 hard exit;
- production-like cutover/rollback rehearsal;
- separate explicit user approval to switch production.

## Out of Phase 1 by approved master-plan design

The following are not Phase 1 parity defects:

- polished native feature UI;
- native Google/Apple/deep-link provider completion;
- native RevenueCat purchase/restore activation;
- native AdMob;
- native analytics/crash provider completion;
- native camera/scanner implementation;
- native chart renderer, gestures, keyboard/sheets and store-release polish.

Those remain Phase 2 work. Phase 1 only requires that the universal architecture can compile/launch basic iOS and Android development builds without browser-provider leakage.

## Current safety boundary

No Phase 1M pre-cutover implementation changes Brain formulas, Firebase schema/rules/Functions contracts, billing entitlement semantics, ads/consent policy, analytics event catalog, auth UIDs/session semantics, product routes or product UI.

`vercel.json`, Vite, React DOM bootstrap and Capacitor remain active/recoverable until production promotion plus stable verification explicitly permit retirement.

### Production build validation ownership

The production Expo build deliberately uses deployment-neutral public-content validation. Vercel rewrite/configuration semantics are validated separately by the Phase 1M/release configuration checks. This keeps content correctness and deployment policy as separate gates and prevents legacy Vite `.html`/SPA rewrite assumptions from blocking Expo static export.
