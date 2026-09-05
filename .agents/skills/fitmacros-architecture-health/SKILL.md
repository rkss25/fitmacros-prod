---
name: fitmacros-architecture-health
description: Assess fitmacros responsibility ownership, semantic duplication, layering, dependency direction, state/data/config authorities, platform and feature boundaries, and module cohesion. Use for architecture audits, explicitly approved structural fixes/consolidation, and before introducing significant services, stores, hooks, adapters, calculators, component systems, or configuration sources to discover existing owners. Not cleanup/deletion authority.
---

# fitmacros architecture health

Every important responsibility needs a clear authoritative owner. Collaborating files and platform-specific presentation/adapters are valid; competing independent ownership is the concern. Optimize responsibility clarity and sustainable development, not file count or maximum modularity.

## Establish mode and sources

Before meaningful work, read root `AGENTS.md`, `docs/dev-rule/development-session-rules.md`, `docs/architecture/repository-structure.md`, applicable architecture decisions, and `package.json`; inspect current source and relevant migration docs. Use targeted mapping rather than blindly reading every file. Repository paths below are root-relative.

Read applicable sibling skills at `../<name>/SKILL.md`: `fitmacros-migration-control` for phase/ownership/retirement, `fitmacros-validation-evidence` for proof, `fitmacros-git-native-safety` for Git/recovery, `fitmacros-expo-native` for platform mechanics, `fitmacros-agent-orchestration` for coordination, `fitmacros-public-marketing` for public experience, `fitmacros-product-redesign` for UX direction, `fitmacros-handoff-delivery` for delivery, and `fitmacros-repo-cleanup` for authorized deletion. Do not duplicate their workflows.

Declare one mode:

- **ARCHITECTURE AUDIT:** default, read-only ownership/structure assessment. No implementation, moves, renames, consolidation, deletion, or package changes. Report strengths, drift, competing responsibilities, layer/dependency risks, transitional structures, and docs mismatches. Recommendations are not authorization.
- **TARGETED STRUCTURE FIX:** one specifically approved defect, corrected at its existing proper owner with the smallest safe change, such as redirecting consumers to an adapter or moving misplaced data access out of UI. No broad refactor or deletion without separately justified cleanup scope.
- **CONSOLIDATION:** explicitly approved convergence of verified competing implementations. Prove overlap, compare behavior/consumers/tests/platform/migration roles, select authority, and migrate consumers without silently discarding behavior. Removal remains a separate cleanup decision.

Current code is implementation truth; approved decisions/docs express intended architecture; the original migration plan controls sequencing. Do not overwrite newer approved work with old docs, assume documented structures exist, pick authority by recency, or declare legacy obsolete because new code exists. Report discrepancies before changing structure and classify **CODE DRIFT**, **DOC STALE**, **MIGRATION TRANSITION**, **INTENTIONAL EXCEPTION**, **NEEDS DECISION**, or **UNKNOWN**. Neither moving code to fit docs nor rewriting docs to excuse drift is automatic.

## Map concepts and detect semantic duplication

For each important concept identify authoritative candidate, collaborators, consumers, platform variants, secondary implementations, inputs/outputs, side effects, and overlap. Discover actual concepts; common areas include auth/session/profile, food/meals/templates, targets/guidance/projections, billing/entitlements/ads/consent/analytics/notifications, navigation, Firebase/platform APIs, tokens/primitives, and feature state.

Search conceptual equivalents and data flow, not just identical text or filenames. For example, `useProfile`, `loadUserProfile`, `profileRepository.get`, `hydrateAccount`, and `getCurrentUserData` may share responsibility; `calculateTargets`, `deriveMacroGoals`, and `computeRecommendations` may reproduce a domain calculation. Trace implementation, inputs, outputs, side effects, callers, and tests. Similar names are not proof, and different names do not establish distinct ownership. Fetching, persistence, transformation, caching, state, and presentation can legitimately concern the same entity without duplicating responsibility.

For suspected duplication, produce a comparison table with these fields:

1. Concept.
2. Candidate implementation A.
3. Candidate implementation B.
4. Inputs.
5. Outputs.
6. Side effects.
7. Consumers.
8. Platform scope.
9. Behavioral differences.
10. Tests/evidence.
11. Current authority.
12. Duplication classification.

Classify **SAME RESPONSIBILITY / COMPETING OWNERS**, **PARTIAL OVERLAP**, **INTENTIONAL PLATFORM VARIANT**, **INTENTIONAL MIGRATION COEXISTENCE**, **DISTINCT CONCEPTS**, or **UNCERTAIN**. Support classification before proposing consolidation; speculative duplication must remain inference.

## Inspect architecture dimensions selectively

- **Layering/domain:** derive expected domain/Brain, data/repository, platform, runtime/application, feature/UI, routing, and infrastructure relationships from approved fitmacros architecture, not a textbook template. Flag UI business calculations or privileged infrastructure, domain React/browser/native imports, data-to-screen dependencies, product logic in adapters, and business-heavy routers.
- **Brain:** canonical ownership is `src/core/engine/**`. Inspect duplicated formulas, feature target calculators, UI recommendations, web/native domain forks, and divergent fallbacks. Audit never changes formulas. Do not move logic into/out of the Brain for cleanliness; domain-contract changes require applicable decisions and migration-control.
- **Data/state:** identify scattered SDK access, duplicate repositories/profile-fetch/persistence/mapping paths, cache ambiguities, and repeated environment lookups. For state, map source of truth, derived representations, persistence/mutation owners, and subscribers. Multiple views/caches can be valid; independently authoritative stores, shadow state, drifting derivations, and platform business divergence need scrutiny.
- **Platform:** inspect adapter/service and `.web.*`/`.native.*`/`.ios.*`/`.android.*` boundaries, native-only top-level initialization in universal/web modules, browser-global leakage, repeated `Platform.OS`, and semantic divergence. Different UI mechanics do not require consolidation; duplicated business responsibility does.
- **UI:** compare purpose, behavior, consumers, and platform needs of primitives, feature-local shared-component replacements, tokens/styles, composers/modals/sheets, and complex prop interfaces. Identify competing design roles or shared components overloaded with feature concerns, not mere visual similarity. Product-redesign owns the desired UX.
- **Routing/config:** map route/layout/navigation/redirect/deep-link and public/protected owners, including legacy/new coexistence. Identify competing definitions of identity, variants, endpoints, flags, pricing, entitlements, billing/analytics/ad IDs, themes, and metadata. Environment-specific values can be intentional. Do not rename/remove external contracts without separate verification.
- **Terminology/naming:** distinguish true concepts, legacy terms, migration bridges, UI labels, and accidental ambiguity in names such as target/goal, profile/account, meal/template, Premium/paid, day keys, and onboarding flags. Recommend renames only when they reduce material ownership confusion; account for import/history/docs/cognitive cost, not aesthetic consistency.
- **Dependencies/features:** trace cycles, upward imports, deep feature-to-feature internals, infrastructure-to-presentation, shared-to-feature, and low-to-high-level imports against intended interfaces. For each cycle record exact path, runtime versus type-only edges, initialization effects, architectural cause, correct boundary, and smallest break point. Do not invent another shared module just to break a cycle or impose strict isolation contrary to intentional sharing.
- **Cohesion/abstractions:** inspect generic utils/helpers/common/shared/services/manager/runtime modules for unrelated responsibilities, hidden state, multiple reasons to change, unrelated exports, or excessive platform/feature branches. Also flag forwarding chains, over-fragmentation, competing/pass-through or premature abstractions, giant universal interfaces, and leaked infrastructure. Large files or one-consumer boundaries are not inherently defects; assess real ownership value.
- **Tests:** inspect contract coverage at shared/domain owners, independent duplicate behavior owners, fixtures, deep internal coupling, and divergent platform business expectations. Do not rewrite tests during audit to fit a preferred architecture; use validation-evidence for execution.

For transitional bootstraps, routing/UI, adapters, compatibility layers, and validators, record why both exist, current owner, phase context, and retirement condition. Supported coexistence is transitional, not automatically defective. Migration-control alone governs retirement timing and acceptance.

## Audit, prioritize, and recommend

1. Inventory relevant source structure, docs, core/features, stores, data/platform layers, shared UI, routing/config, and scripts.
2. Build the concept/owner/consumer/platform/migration map.
3. Identify competing ownership, semantic duplication, wrong dependency direction, coupling/cycles, config authorities, dumping grounds, stale abstractions, and transition ambiguity.
4. Verify each finding against exact implementation, consumers, tests, and decisions; cite paths/symbols and separate evidence from inference.
5. Prioritize correctness, migration impact, regression risk, change frequency, engineer/agent confusion, maintenance cost, and consolidation benefit over cosmetic organization.
6. Recommend **KEEP**, **DOCUMENT OWNERSHIP**, **TARGETED STRUCTURE FIX**, **CONSOLIDATE**, **DEFER UNTIL MIGRATION PHASE**, **CLEANUP AFTER CONSOLIDATION**, **NEEDS ARCHITECTURE DECISION**, or **NEEDS MORE EVIDENCE**.

Use severity proportionately:

- **CRITICAL:** divergent competing domain authorities, data-corruption risk, destructive production/native ownership ambiguity, or unsafe privileged client behavior; requires attention before dependent work.
- **HIGH:** duplicate authoritative state/domain logic, serious layer violations, platform business divergence, or migration blockers.
- **MEDIUM:** unclear owners, duplicate services, unhealthy coupling, manageable runtime cycles, or growing shared-component duplication.
- **LOW:** naming/minor structural or maintainability concerns without present behavioral risk. Do not inflate stylistic preference.

A broad audit may use a qualitative scorecard across ownership, domain, data/state, platform/UI, config/dependencies/features, semantic duplication, tests/docs, and transition clarity: **HEALTHY**, **WATCH**, **NEEDS ATTENTION**, **HIGH RISK**. No invented numeric score unless explicitly requested with a meaningful model.

## Execute approved structural work

For a targeted fix: reverify source/finding, identify exact owner and consumers, specify invariant behavior, make the smallest correction, avoid unrelated renames/refactors, run focused validation, inspect the complete boundary/diff, update architecture docs only when applicable and authorized, then stop.

For consolidation:

1. Prove semantic overlap and verify current source before acting.
2. Select authority using approved architecture, correctness, consumers, tests, platform/migration role, and maintainability, never newness or brevity alone.
3. Enumerate differences as bug, intentional platform behavior, migration compatibility, stale behavior, or product-rule difference. Establish correct behavior and obtain authorization for intentional changes rather than silently dropping differences.
4. Migrate consumers incrementally to the approved owner. Avoid a temporary third implementation unless strictly necessary and explained.
5. Validate combined contracts with applicable unit/integration, domain golden, data/platform/web/native and feature-flow evidence.
6. Only after consumers no longer need the superseded owner, use repo-cleanup to verify obsolescence, obtain removal authorization, and record deletion where required. Consolidation does not itself grant deletion permission.

## Prevent new competing owners

Before implementing a significant service, repository, store, hook, helper, adapter, component system, configuration source, or domain calculator, search existing conceptual equivalents, likely owners, consumers, and contracts. Reuse/extend the authoritative owner when correct. If none exists, place the responsibility in the appropriate existing layer and explain ownership. Do not create AI-generated almost-duplicates merely because discovering the existing owner takes effort. This check does not expand a coding task into an unsolicited repository-wide refactor.

For broad reviews, orchestration may coordinate independent read-only domain/Brain, data/state, platform, UI, routing/config, or test/tooling specialists within active delegation permissions. One lead reconciles findings; never let workers independently refactor or create competing architectures.

Architecture-health diagnoses and establishes structural direction; product-redesign decides UX; migration-control owns phases/transfer/retirement; repo-cleanup removes verified obsolete material only after consumer migration, validation, and deletion authorization. Keep these decisions separate.

## Required architecture report

For meaningful work, report:

1. **Mode** — ARCHITECTURE AUDIT, TARGETED STRUCTURE FIX, or CONSOLIDATION.
2. **Authorization / migration status**
3. **Current repository state** — branch, HEAD, dirty state.
4. **Scope analyzed**
5. **Architecture map** — concepts, current owners, consumers.
6. **Findings**
7. **Semantic duplication findings** — include differently named implementations and supported comparison tables.
8. **Layering/dependency findings**
9. **Platform/migration considerations**
10. **Documentation/code discrepancies**
11. **Severity** — CRITICAL, HIGH, MEDIUM, LOW.
12. **Recommended action** — use the classifications above.
13. **Affected owners/files**
14. **Validation required/performed**
15. **Cleanup implications**
16. **Documentation implications**
17. **Remaining architectural risks**
18. **Stop boundary**

An audit recommendation is not refactoring approval. Rediscover ownership from current code instead of maintaining a second static architecture specification here. Stop at the authorized audit, correction, or consolidation boundary.
