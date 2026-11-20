# fitmacros engineering instructions

## Authority and current direction

The current repository state is the code source of truth. For direct GitHub work, pin latest `main` before reading or editing. For local GitHub-connected work, inspect the real working tree and live remote first. Approved published changes become the ongoing source of truth. Never replace newer work with an older commit, ZIP, local copy, candidate, handoff, or remembered implementation.

Modernization Preview is the current development priority and intended future presentation architecture. Modernization is React Native first and must be designed for desktop web, mobile web/PWA, iOS, and Android by default. This does not authorize production UI migration, native release, store submission, Firebase deployment, or provider-console changes.

Historical React Native migration ledgers, phases, evidence gates, Maestro flows, helper scripts, and migration-specific skills are retired.

## Mandatory governance order

Before any development, audit, refactor, bug fix, UI change, platform change, or repository cleanup:

1. Read `docs/dev-rule/engineering-constitution.md`.
2. Read `.agents/skills/fitmacros-development-alignment/SKILL.md`.
3. Classify the task and read every applicable focused skill below.
4. If implementation is authorized, follow `.agents/skills/fitmacros-incremental-delivery/SKILL.md`.
5. Select exactly one normal delivery workflow.

The repository and constitution are authority. Handoff text and prior-chat memory provide context only.

## Skill router

| Task | Required skill(s) |
| --- | --- |
| Any development / refactor / bug fix / cleanup | `fitmacros-development-alignment` |
| Approved implementation | + `fitmacros-incremental-delivery` |
| App/UI/routing/state/platform work | + `fitmacros-application-engineering` |
| Architecture/audit/quality work | + `fitmacros-architecture-quality` |
| Explicit multi-agent/parallel work | + `fitmacros-engineering-orchestration` |
| Workflow A — ChatGPT Direct GitHub | + `github-direct-main-delivery` |
| Workflow B — Local GitHub-connected repo | + `github-connected-local-delivery` |
| Session continuation / next-agent prompt | `fitmacros-session-handoff` |
| Exceptional package/archive/recovery delivery | `fitmacros-repository-delivery` |

There are exactly two normal development workflows.

## Realignment invariants

- Search before creating and declare the canonical owner before coding.
- Reusable ownership is responsibility-based, never screen-based.
- A shared owner is not complete while equivalent approved-scope consumers knowingly remain on parallel implementations.
- Prefer shared skeletons plus variants/slots/data over copied screen-specific structures.
- Preview implementation belongs under `src/modernization-preview/**`; production implementation imports are denied by default except explicitly classified host/static boundaries.
- Platform variants represent genuine platform differences, not feature/screen forks.
- UI consumes semantic/domain outputs and does not invent business rules.
- Pending runtime/device evidence is not a source defect and must not be relabeled as passed or failed without evidence.

## Protected ownership

- `src/core/engine/**` owns Brain calculations.
- `src/domain/**` owns product rules and normalization.
- `src/data/**`, Firebase repositories/rules, and Functions own persistence, security, and privileged-server contracts.
- `src/platform/**` owns production cross-platform capability contracts and provider adaptation.
- Preview-local capability/interaction ownership stays under `src/modernization-preview/platform/**` and `src/modernization-preview/interaction/**`.
- Expo Router owns routing. Generated `ios/` and `android/` output stays untracked.
- Preserve billing/entitlement, consent/privacy/ad eligibility, authentication, and saved-user-data behavior unless explicitly authorized.

## Environment and secret protection

Never track real environment files or private provider credentials. Keep Firebase `defineSecret()` server-side, use safe `.env.example` inventories, and run the repository/bundle credential guards. See `docs/release/secret-handling.md`.

## Engineering practice

Make the smallest complete change. Prove deadness before deletion. Touched UI scope must remain accessible and should not introduce new console/runtime warning noise.

Do not force-push, destructively reset, rewrite history, or discard valid local/concurrent work. Do not publish without implementation authorization.

## Validation and delivery

Run relevant typecheck, tests, build, governance, architecture, repository-hygiene, and release validators. Runtime/deployment/device/provider/store claims require actual evidence; source checks alone do not establish them.

Update `CHANGELOG.md`, `DELETIONS.md`, and active documentation truthfully when their scope changes.

## Session handoff

When continuity to another agent/session is needed, use `.agents/skills/fitmacros-session-handoff/SKILL.md`.

The handoff must be verified against the live repository before it is generated, and the next agent must reconcile it against live repository state before acting. Normal session handoff is not owned by repository packaging/recovery guidance.
