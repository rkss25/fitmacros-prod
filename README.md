# fitmacros

fitmacros is a nutrition, food logging, guidance, and planning application. The current repository state is the source of truth.

## Current baseline

Modernization Preview is the active development priority and intended future presentation architecture.

Modernization is React Native first across desktop web, mobile web/PWA, iOS, and Android. Production authenticated UI migration, native release, store submission, and cutover remain separately authorized.

Historical React Native migration phases, evidence gates, validators, Maestro flows, and migration helper scripts remain retired.

Brain/domain calculations, Firebase data/security, Functions, billing/entitlements, consent/privacy, authentication, and ad eligibility remain protected product owners. Modernization Preview remains isolated from production writes/side effects until migration is explicitly approved.

## Engineering rules

The canonical policy is `docs/dev-rule/engineering-constitution.md`.

There are exactly two normal development workflows:

- Workflow A — ChatGPT Direct GitHub
- Workflow B — Codex Local GitHub-Connected Repo

StackBlitz, ZIP packaging, and recovery utilities are not normal development workflows. Repository-local StackBlitz sync and ZIP-packaging helper scripts are retired; exceptional handoff/recovery is explicit and non-destructive.

## Local development

```bash
npm ci
npm run development:governance:validate
npm run modernization:preview:source:validate
npm run modernization:preview:test
npm run expo:typecheck
npm run web:build
npm test
```

Passing source validation does not establish deployment, Firebase, browser/PWA runtime, iOS/Android runtime, store, or physical-device readiness.

Generated/dependency/build artifacts and generated native roots remain untracked. External release operations require explicit authorization.
