# fitmacros development session rules

## Source of truth

Read `engineering-constitution.md` first.

Workflow A pins live GitHub `main`. Workflow B inspects the real local working tree together with live `origin/main`. Approved published changes become the next source of truth. Preserve valid concurrent/local work and verify documentation against code before acting.

Modernization Preview is the current development priority and intended future presentation architecture. Modernization is React Native first across desktop web, mobile web/PWA, iOS, and Android. Production UI migration, native release, and store delivery remain separately authorized programs.

Historical React Native migration control material is retired and must not be recreated as active instruction.

## Implementation boundaries

Keep Brain calculations in `src/core/engine/**`; product rules in `src/domain/**`; persistence behind `src/data/**`, Firebase repositories/rules, and Functions; platform/provider differences behind `src/platform/**`; privileged behavior in Functions.

Expo Router owns routes. Generated native projects are not repository source. UI consumes product/view-model semantics and must not invent business logic.

Search before creating. Identify the semantic owner, extend/compose it when shared, and create a new owner only when genuinely different.

## Working method

Use exactly one of the two normal workflows in `development-workflows.md`.

Make the smallest complete change. Prefer shared foundation and shared skeletons before screen-specific fixes. Consider desktop web, mobile web/PWA, iOS, and Android for shared scope.

Prove removals with imports, runtime/configuration, scripts, tests, and external-contract checks. Keep generated artifacts, dependencies, build output, and generated native roots untracked.

Do not force-push, destructively reset, rewrite history, or discard valid work as part of normal development.

## Evidence

Run focused checks and relevant typecheck, tests, build, hygiene, governance, architecture, and release checks. Browser/PWA, iOS/Android, deployment, provider, and store claims require real evidence.

Touched UI scope should introduce no avoidable accessibility or console/runtime warning regression. Update active documentation, `CHANGELOG.md`, and `DELETIONS.md` truthfully.
