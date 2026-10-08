---
name: fitmacros-development-alignment
description: Mandatory fitmacros pre-development governance. Reconcile live source, declare canonical ownership, enforce the two repository realignments, protect Preview isolation, and stop duplicate or screen-specific ownership before implementation begins.
---

# fitmacros development alignment

Read `docs/dev-rule/engineering-constitution.md` first.

This skill is mandatory before fitmacros development, refactoring, bug fixes, UI work, platform work, architecture changes, or repository cleanup.

Its purpose is to protect the two permanent realignments:

1. **responsibility-based canonical ownership with real shared consumption**
2. **repository/process ownership that preserves Preview isolation, layering, evidence truth, and source-of-truth safety**

This skill decides **what architecture is allowed**. Other focused skills explain how to execute within that architecture.

## 1. Reconcile the source of truth

Before reasoning from reports, handoffs, prior chat, screenshots, ZIPs, or memory:

- identify the repository and branch
- read live `main` for Workflow A, or local HEAD + live `origin/main` for Workflow B
- inspect the actual current implementation relevant to the task
- inspect active architecture/governance docs only after anchoring them to current code
- treat approved published changes as the ongoing source of truth

If a handoff SHA or remembered checkpoint differs from live repository state:

1. do not overwrite the live state
2. inspect the delta
3. preserve newer valid work
4. update the working understanding before implementation

## 2. Classify the requested change

Before coding, classify the responsibility:

- shared foundation/token/primitive
- shared component/skeleton
- shared layout/navigation/interaction owner
- feature presentation
- view-model/semantic transformation
- domain/product rule
- runtime/store/data persistence
- platform capability/provider adaptation
- screen-local composition
- validation/evidence only
- documentation/governance only

Do not place logic in the nearest convenient file. Put it where the responsibility belongs.

## 3. Mandatory ownership declaration

Before creating or materially changing an implementation, explicitly establish:

**Responsibility:** what reusable behavior/structure/semantic output is changing?

**Current canonical owner:** which file/component/hook/service/store/domain/platform owner currently owns it?

**Consumers inspected:** which relevant callers/screens currently consume this responsibility?

**Parallel implementations found:** yes/no; list meaningful duplicates or near-duplicates.

**New owner required:** yes/no. If yes, explain why the responsibility is genuinely different.

**Architectural layer:** foundation / component / interaction / platform / view-model / domain / data / screen composition / other.

**Migration obligation:** which equivalent consumers in the approved scope must move to the canonical owner?

If this declaration cannot be made confidently, continue inspecting the repository before coding.

## 4. Search-before-create gate

Before creating any new:

- component
- hook
- provider
- service
- adapter
- utility
- view model
- state/store owner
- domain helper
- platform capability
- modal/shell/layout owner

search for the same semantic responsibility and its consumers.

A new filename does not prove a new responsibility.

Do not create a second owner because the existing one is named after another screen. If the responsibility is reusable, generalize/rename/move the canonical owner when appropriate.

## 5. Real shared ownership

A shared component is only genuinely shared when relevant consumers use it.

Do not satisfy shared ownership by:

- creating a new shared component while keeping known equivalent callers on parallel implementations
- copying an existing skeleton and changing styles
- hiding duplicate implementations behind different screen names
- wrapping duplicate logic in differently named helpers

When the responsibility is the same:

- extend the canonical owner
- use props, slots, variants, data, or composition for presentation differences
- migrate the equivalent approved-scope consumers
- remove proven-dead duplicate ownership when safe

Presentation may differ. Structural ownership should not fork without a real semantic reason.

## 6. Responsibility-based naming

Reusable owners must be named for what they own, not where they were first created.

Avoid architecture such as:

- `TodayFoodRow`
- `PlusFoodRow`
- `HistoryFoodRow`

when the real responsibility is one food-entry row/skeleton.

Screen names are appropriate only when the behavior is truly screen-specific.

## 7. Layering gate

Prefer changes in this order:

1. tokens/primitives/motion/surfaces/controls
2. shared components/layout/navigation/interaction owners
3. feature presentation/view-model composition
4. domain/data/runtime/store/platform owner
5. screen-local code only when truly local

UI must not invent:

- Brain calculations
- product/domain rules
- guidance/projection semantics
- entitlement/billing logic
- auth rules
- persistence rules
- security/privileged behavior

## 8. React Native-first gate

Shared work must consider by default:

- desktop web
- mobile web / installed PWA
- iOS
- Android

One shared responsibility may have platform variants when the platform genuinely differs.

Do not create separate feature implementations merely because one target is web and another is native. Keep a shared contract and isolate true platform mechanics.

## 9. Modernization Preview isolation gate

While Modernization Preview remains the active program, Preview implementation belongs under:

`src/modernization-preview/**`

Preview-local ownership includes:

- `foundation/**`
- `components/**`
- `screens/**`
- `state/**`
- `view-models/**`
- `assisted/**`
- `navigation/**`
- `platform/**`
- `interaction/**`
- `content/**`

Preview implementation imports from production roots such as:

- `src/components/**`
- `src/features/**`
- `src/platform/**`
- `src/runtime/**`
- `src/stores/**`
- `src/domain/**`
- `src/core/**`

are denied by default unless explicitly classified as an allowed host/static boundary.

Production architecture may be inspected and mirrored at the contract level. Production implementation must not be imported merely because it is convenient.

Do not move Preview functionality into production early. Production migration requires separate explicit authorization.

## 10. Scope and regression gate

Before editing, identify:

- approved behavior that must remain
- protected/unrelated areas
- files expected to change
- whether the user requested a small fix only
- whether visual design is locked
- whether runtime evidence is pending rather than defective

Do not opportunistically refactor unrelated code.

## 11. Evidence classification

Report evidence separately:

- source/architecture checks
- unit/integration tests
- typecheck/lint
- build
- deployment
- desktop browser
- mobile browser / installed PWA
- iOS native/device
- Android native/device
- provider/Firebase/store console

Never describe source checks as runtime validation.

Pending evidence is not a source failure.

## 12. Publication safety

When Workflow A is used, follow `github-direct-main-delivery` exactly.

When Workflow B is used, follow `github-connected-local-delivery` exactly.

If live `main` moves during work:

- stop publication
- inspect the new delta
- preserve newer valid work
- rebuild from the new source of truth

Do not overwrite newer work with a stale candidate.

## Stop conditions

**STOP — duplicate ownership:** you are about to create a second owner for an existing reusable responsibility.

**STOP — screen-named shared behavior:** you are creating a screen-specific owner for behavior/structure that is reusable.

**STOP — fake sharing:** you created a “shared” owner but known equivalent approved-scope consumers remain on parallel implementations without justification.

**STOP — Preview leakage:** Preview is importing production implementation merely to save time.

**STOP — platform leakage:** provider SDK / DOM / device permission / native-module mechanics are being placed in presentation when an interaction/platform owner should own them.

**STOP — business logic in UI:** rendering code is becoming a Brain/domain/auth/billing/persistence owner.

**STOP — stale source:** the candidate/handoff/ZIP is based on an older state than live valid repository work.

**STOP — evidence inflation:** a runtime/device/deployment claim has no actual runtime/device/deployment evidence.

## Required pre-implementation summary

Before significant implementation, the agent should be able to state:

- verified source-of-truth SHA/state
- canonical owner
- root cause
- minimal safe change
- affected files
- protected areas
- evidence plan

Then use the task-specific skills routed by `AGENTS.md`.
