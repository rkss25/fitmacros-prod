# fitmacros development session rules

## Source of truth

Read `engineering-constitution.md` and `.agents/skills/fitmacros-development-alignment/SKILL.md` first.

Workflow A pins live GitHub `main`. Workflow B inspects the real local working tree together with live `origin/main`. Approved published changes become the next source of truth. Preserve valid concurrent/local work and verify documentation against code before acting.

Handoff prompts and prior-chat memory are context only. If their recorded SHA/state differs from the live repository, inspect the delta and preserve newer valid repository work.

Modernization Preview is the current development priority and intended future presentation architecture. Modernization is React Native first across desktop web, mobile web/PWA, iOS, and Android. Production UI migration, native release, and store delivery remain separately authorized programs.

Historical React Native migration control material is retired and must not be recreated as active instruction.

## Ownership declaration before implementation

Before coding, establish:

- semantic responsibility being changed
- current canonical owner
- relevant consumers inspected
- known parallel/duplicate implementations
- correct architectural layer
- whether a new owner is genuinely required

Search before creating. Same responsibility means extend/compose the canonical owner and migrate relevant equivalent consumers in the approved scope.

## Implementation boundaries

Keep Brain calculations in `src/core/engine/**`; product rules in `src/domain/**`; persistence behind `src/data/**`, Firebase repositories/rules, and Functions; production platform/provider differences behind `src/platform/**`; privileged behavior in Functions.

Modernization Preview owns Preview implementation under `src/modernization-preview/**`. Preview-local platform and interaction owners stay under `src/modernization-preview/platform/**` and `src/modernization-preview/interaction/**`. Production implementation roots are not convenience dependencies for Preview.

Expo Router owns routes. Generated native projects are not repository source. UI consumes product/view-model semantics and must not invent business logic.

## Working method

Use exactly one of the two normal workflows in `development-workflows.md` when implementation is authorized.

Make the smallest complete change. Prefer shared foundation and shared skeletons before screen-specific fixes. Consider desktop web, mobile web/PWA, iOS, and Android for shared scope.

Prove removals with imports, runtime/configuration, scripts, tests, and external-contract checks. Keep generated artifacts, dependencies, build output, and generated native roots untracked.

Do not force-push, destructively reset, rewrite history, or discard valid work as part of normal development.

## Evidence

Run focused checks and relevant typecheck, tests, build, hygiene, governance, architecture, and release checks. Browser/PWA, iOS/Android, deployment, provider, and store claims require real evidence.

Touched UI scope should introduce no avoidable accessibility or console/runtime warning regression. Update active documentation, `CHANGELOG.md`, and `DELETIONS.md` truthfully.

## Session continuation

When handing work to another agent/session, use `.agents/skills/fitmacros-session-handoff/SKILL.md`.

The handoff must contain the verified repository state, completed work, locked decisions, separate implementation/evidence/deferred items, and the exact next authorized action. The next agent must read the mandatory skills and reconcile live repository state before coding.
