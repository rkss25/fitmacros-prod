# fitmacros

fitmacros is a nutrition, food logging, guidance, and planning application. The current checked-out repository is the source of truth.

## Current baseline

Modernization Preview is the active development priority. The Expo / React Native implementation remains available as a frozen code baseline while product direction is evaluated. Native development is intentionally deferred. Historical React Native migration phases, evidence gates, validators, Maestro flows, and helper scripts have been retired; future native work begins with a fresh code audit.

Brain/domain calculations, Firebase data and security contracts, Functions, billing/entitlements, consent/privacy, and ad eligibility remain protected product owners. Production authenticated behavior is not replaced until Modernization Preview is explicitly approved.

## Local development

This checkout supports normal local development. Install exactly from the lockfile and use the relevant checks:

```bash
npm ci
npm run modernization:preview:source:validate
npm run modernization:preview:test
npm run expo:typecheck
npm run web:build
npm test
```

Useful broader checks include `npm run repo:hygiene:validate`, `npm run expo:forward:validate`, `npm run release:workflow:validate`, and `npm run production:readiness:validate`. Passing source validation does not establish deployment, Firebase, native-runtime, store, or device readiness.

Generated/dependency/build artifacts remain untracked. Do not push or deploy as part of local development unless explicitly authorized.

See [active documentation](docs/README.md) and [engineering instructions](AGENTS.md).
