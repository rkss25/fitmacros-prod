# fitmacros repository structure

This document defines the durable repository ownership boundaries after the Phase 5 cleanup pass. The current code remains the implementation source of truth.

## Root

The root contains deploy/runtime configuration, package manifests, the active changelog, the deletion ledger, and the main application entry points. Historical implementation notes do not belong at root.

## `src/`

- `src/core/engine/`: shared guidance, scoring, projection, physiology, and recommendation logic.
- `src/domain/`: product rules and normalized domain behavior that are independent of React rendering.
- `src/stores/`: Zustand state ownership and orchestration.
- `src/lib/`: infrastructure adapters, Firebase repositories, runtime configuration, observability, and reusable hooks.
- `src/components/`: shared UI, layout, ads, consent, system, and premium primitives.
- `src/features/`: route and feature composition. Business rules should not be duplicated here when an engine/domain owner already exists.

## `functions/`

Firebase Functions are a separate Node project. Server-owned writes, billing webhooks, account deletion, public submissions, usage enforcement, and privileged reads live here. Root and Functions dependencies must be installed and audited separately.

## `scripts/`

Repository validators, build helpers, packaging helpers, and local-native workflow scripts live here. Scripts must not contain usernames or machine-specific absolute paths. Local paths are derived from `$HOME` or overridden with environment variables.

## `docs/`

- `docs/dev-rule/`: durable development rules.
- `docs/architecture/`: stable architecture and ownership references.
- `docs/migration/`: approved architecture-transition control, parity, risk, validation, and checkpoint documentation.
- `docs/release/`: current release and environment checklists.
- `docs/ads/`: durable ads implementation and rollout notes.
- `docs/updates/`: active status documents that are still operationally useful.
- `docs/archive/`: historical phase notes and changelog history retained for traceability but not treated as current instructions.

## Phase 1B.1 universal migration foundation

The repository now contains an Expo SDK 57 foundation alongside the unchanged production/reference Vite + Capacitor application. This is one migration repository, not a permanent second product implementation.

- `app.config.ts`: Expo application identity and config-plugin source for the universal target.
- `eas.json`: development/preview/production EAS profile placeholders; no EAS project or release is configured by Phase 1B.1.
- `metro.config.js`: Expo Metro baseline.
- `tsconfig.json` and `expo-env.d.ts`: strict TypeScript baseline for new migration code while allowing existing JavaScript to remain unchanged.
- `src/expo-foundation/`: temporary two-file Expo Router placeholder root used only because the legacy Vite app already owns `src/app/`. Phase 1B.2 must replace this temporary root with the approved universal routing structure; product features must not be moved here opportunistically.
- `scripts/validate-expo-foundation.mjs`: checkpoint guard that verifies the new foundation and that legacy Vite/Capacitor owners are still present.

The committed `ios/` and `android/` directories remain Capacitor source/reference projects during this checkpoint. Expo CNG must not overwrite them.

## Cleanup rules

- Do not remove placeholders that still have active inbound references or documented product intent.
- Do not move validator-owned documents without updating the validator in the same change.
- Record actual deletions in `DELETIONS.md`.
- Archive historical information instead of deleting it when it still has traceability value.
- Run `npm run repo:hygiene:validate` before delivery.
