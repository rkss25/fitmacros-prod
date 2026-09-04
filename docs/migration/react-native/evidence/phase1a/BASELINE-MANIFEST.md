# Phase 1A immutable legacy baseline manifest

Captured: 2026-09-04

This manifest freezes the exact pre-Expo repository archive that remains the migration comparison baseline. It is evidence only; it must never be used to overwrite newer approved repository work.

## Recovery artifact

- Archive: `fitmacros_react_native_migration_phase1_baseline_full_repo_2026-09-03(1).zip`
- SHA-256: `7c306eacdeb923d36ec643c00a33af787fb7b052195c40912e72750b5f28958a`
- Archive Git metadata: **absent** — the ZIP contains no `.git` directory.
- Product identity: `fitmacros`
- Web identity: `fitmacros.app`
- Capacitor application identity: `app.fitmacros.app`

The archive checksum is the immutable content recovery point available to this AI handoff. It does not substitute for a Git tag when the GitHub-backed workspace is available.

## Critical baseline file fingerprints

| Contract | Path | SHA-256 |
| --- | --- | --- |
| root dependency manifest | `package.json` | `158cce3a32bf1ad80bf1a9bda08eb09f02840d291a5991299c592c267369274c` |
| root dependency lock | `package-lock.json` | `69194f1e75a8e35c6b09c9126cf5fa2f3ea0299f74394b8395337042d3e2b5b0` |
| canonical route manifest | `src/app/seo/routeManifest.js` | `f08e8affc60892676ddc49c661cd80ea34b9812ad95437f5c5e3327b91222b48` |
| legacy route configuration | `src/app/routes.config.js` | `699c0db5faccf3c452a6ff09e3790e471280ae9f8d61c142ee16d0437a9a8dc8` |
| Brain scenario fixture catalog | `src/core/engine/scenarios/brainScenarioFixtures.js` | `3c2b145cebd6d7351ca0e5edf9cd0f221e1fee190415b125138af32c60b6a16a` |
| Firestore rules | `firestore.rules` | `013b488b4befa952d6df2f0de5c8cc5e8437d2d73944ca96695906c6fed603e2` |
| Firestore indexes | `firebase.indexes.json` | `29b18f49830c3ea6a864786f973e8e64a90698cfee79271d3110dbe8d191c969` |
| production Vercel contract | `vercel.json` | `bd228afd35060b0e3c9edd00b258cad50807ac62f76f89a6bb02f20e82f5824b` |
| PWA manifest | `public/manifest.webmanifest` | `af06860f42f5d1f131ec893d6200d9fef6e67bd9aa7d047c74ed57048b586fef` |
| PWA service worker | `public/sw.js` | `29d98f99ca4513afdd9c97bf4cfa9fed2b668f1a90f93e67984ec5ec1be38509` |

## Canonical Brain tree fingerprint

The original baseline contains 117 files under `src/core/engine/**`.

A deterministic path+file-hash tree fingerprint is:

`8506c8ba73ea32447fecf33262412cd5c461b371b46f030ef2779789e4e1998f`

The same 117 canonical files have the same fingerprint in the current 2026-09-04 migration repository when the later engine-owned `brainRuntimeParity.test.ts` test is excluded. This proves the canonical Brain implementation itself was not rewritten by the migration groundwork.

## Git recovery-point requirement

The master plan requires a migration tag/branch structure. Because neither the original baseline ZIP nor the current AI handoff ZIP contains `.git`, this environment cannot truthfully create or verify a Git tag, branch, remote, or commit SHA.

The GitHub-backed workspace must therefore retain an immutable tag pointing at the last pre-Expo/React-Native commit and a dedicated migration branch before any later step removes legacy generated native projects. Until that Git evidence is recorded, the checksum-pinned baseline ZIP above is the mandatory fallback recovery artifact and legacy `ios/` / `android/` ownership must remain protected.
