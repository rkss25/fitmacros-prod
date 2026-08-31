# fitmacros production readiness baseline

Updated: 2026-07-14

This document records the repository-level production readiness baseline. It complements physical-device testing and platform-console verification; it does not replace them.

## Automated readiness gate

Run:

```bash
npm run production:readiness:validate
```

The gate verifies:

- Node 22+ and the pinned npm package-manager baseline
- Firebase Functions Node 22 runtime
- public, HTTPS-only npm lockfile sources
- required Vercel security headers and CSP safeguards
- authoritative Firebase, native sync, packaging, and release-planning scripts
- documentation alignment with the active release workflow
- explicit review markers for dependency upgrades that are intentionally deferred

The full release gate remains:

```bash
npm run release:validate
```

## Runtime baseline

- Root application: Node 22 or newer
- Firebase Functions: Node 22
- Package manager: npm 10.9.2, pinned authoritatively in `package.json`; `package-lock.json` remains npm-generated and is not required to duplicate the package-manager pin.
- Firebase deployment: repo-owned scripts under `scripts/`
- Frontend deployment: StackBlitz/GitHub to Vercel
- Native synchronization: `scripts/sync-local-native-repo-from-zip.sh`

## Security baseline

`vercel.json` must retain:

- Content Security Policy
- `X-Frame-Options`
- Cross-Origin Opener Policy
- `X-Content-Type-Options: nosniff`
- strict referrer policy
- Permissions Policy

Firebase server-owned daily-log and template paths must remain inaccessible to direct client writes, with backend deployment verification performed by the Firebase scripts.

## Known deferred dependency upgrades

The following major or pre-1.0 upgrades are intentionally not forced during a release-hardening pass:

- `lucide-react` 0.x to 1.x: major upgrade; requires a full icon export and visual regression audit across web, iOS, and Android.
- `@zxing/browser` 0.1.x to 0.2.x: pre-1.0 minor upgrade may contain breaking scanner behavior; requires camera, image decode, barcode fallback, and physical-device regression testing.
- `firebase-admin` 13.x to 14.x: currently outside the peer dependency range declared by `firebase-functions@7.2.5`; do not force an unsupported pairing.

Safe patch/minor dependency updates should be applied only when the matching lockfile can be regenerated from the public npm registry and the full affected validation suite can run.

## Manual production checks still required

- Vercel production environment values and domain
- Firebase project selection, Functions, rules, indexes, Storage rules, and secrets
- Paddle live mode and webhook configuration
- RevenueCat production products, entitlement, webhook authorization, and store credentials
- AdSense account approval and production slot IDs before enabling live ads
- Sentry/observability production configuration
- iOS and Android physical-device validation
- App Store and Play Store privacy, signing, metadata, screenshots, and review accounts

## Release decision

Repository validation can establish that the codebase is internally consistent. Final production readiness still requires successful platform-console checks and physical-device testing recorded in the release handoff.


## 2026-08-30 dependency security cleanup

A fresh root `npm audit` reported six development/build-tool findings in transitive dependencies only: brace-expansion, js-yaml, nanoid, postcss, tar, and undici. The lockfile was advanced within the already-declared compatible parent ranges to patched releases without changing `package.json` or forcing major upgrades:

- brace-expansion 1.x → 1.1.18
- brace-expansion 5.x → 5.0.9
- js-yaml → 4.3.1
- nanoid 3.x → 3.3.18
- postcss → 8.5.23
- tar 7.x → 7.5.22
- undici 7.x → 7.29.0

These packages are development/build dependencies in the current tree rather than shipped browser/native runtime dependencies. A registry-connected environment must still run `npm ci`, `npm audit`, and `npm audit --omit=dev` against the delivered lockfile before release. Do not use `npm audit fix --force`.
