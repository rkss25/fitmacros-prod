# fitmacros development session rules

## Source of truth

The current checked-out repository is authoritative. Approved changes become the next source of truth. Preserve existing local work and verify documentation against code before acting.

Modernization Preview is the current development priority. The Expo / React Native implementation is retained as a frozen baseline. Native development is deferred; future native work starts with a fresh code audit, not a resumed migration phase.

Historical React Native migration control material is retired: phase sequencing, ledgers, evidence gates, migration validators, Maestro flows, native migration helpers, and migration-specific skills must not be treated as active instructions or recreated.

## Implementation boundaries

Keep Brain calculations in `src/core/engine/**`; product rules in `src/domain/**`; Firebase/persistence behind `src/data/**` and Firebase boundaries; platform differences behind `src/platform/**` and platform file resolution; privileged behavior in Functions. Preserve Firebase contracts, security rules, billing/entitlement, consent/privacy, ads eligibility, authentication, and saved-data semantics unless explicitly authorized to change them.

Expo Router owns routes. Generated native projects are not repository source. No UI layer should acquire business logic that belongs to a domain, data, or service owner.

## Working method

Inspect the implementation and consumers first. Make the smallest complete, behavior-preserving change. Test public contracts, state transitions, persistence, security, and user-visible behavior; diagnose harness failures separately from product failures. Consider web, PWA, iOS, and Android for touched scope.

Prove removals with imports, runtime/configuration, scripts, tests, and external-contract checks. Keep generated artifacts, dependencies, and build output untracked. Use local commits as coherent checkpoints. Do not push, deploy, reset, rebase, pull, merge, or discard local work without explicit instruction.

## Evidence

Run focused checks during work and relevant typecheck, test, build, hygiene, architecture, and release checks before delivery. Native/runtime/deployment claims require real evidence. Update active documentation, `CHANGELOG.md`, and `DELETIONS.md` truthfully; historical records may remain historical.

For an explicitly authorized Firebase release, use the repository-owned scripts rather than reconstructing commands: `bash scripts/deploy-firestore.sh fitmacros-219b1`, `bash scripts/deploy-firebase-full.sh fitmacros-219b1`, and `bash scripts/verify-firebase-backend.sh fitmacros-219b1`. These commands are release operations, not routine local validation.
