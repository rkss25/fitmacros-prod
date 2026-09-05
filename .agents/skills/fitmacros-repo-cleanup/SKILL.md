---
name: fitmacros-repo-cleanup
description: Audit and safely plan or execute explicitly authorized fitmacros cleanup of dead code, obsolete files, assets, dependencies, scripts/config, tests/docs, generated output, and migration scaffolding or legacy retirement. Use for cleanup requests and deletion-safety review; discovered candidates are not permission for opportunistic deletion during unrelated work.
---

# fitmacros repository cleanup

Cleanup is narrowly scoped, evidence-based source maintenance, not general permission to make the repository look cleaner. Deletion requires explicit authorization for the removal scope, meaningful validation, and recovery where practical. “Not obviously referenced” does not mean safe to delete.

## Establish guidance, mode, and authority

Before cleanup work, inspect current source and read root `AGENTS.md`, `docs/dev-rule/development-session-rules.md`, `DELETIONS.md`, `CHANGELOG.md`, and `package.json`. Check whether `docs/dev-rule/repo-cleanup-prompt.md` exists; if present, read its actual current contents as project cleanup guidance. Do not assume its contents. Read applicable migration documents when ownership matters. Report conflicts with the controlling plan or source-of-truth rules rather than silently choosing a source.

Use sibling skills at `../<name>/SKILL.md` as applicable: `fitmacros-migration-control` for sequencing/retirement, `fitmacros-validation-evidence` for proof, `fitmacros-git-native-safety` for recovery/destructive operations, `fitmacros-expo-native` for native projects, `fitmacros-agent-orchestration` for coordination, `fitmacros-product-redesign` for UI owners, `fitmacros-public-marketing` for public/PWA contracts, and `fitmacros-handoff-delivery` for packaging. Do not duplicate their workflows. Repository paths below are root-relative.

Declare one mode:

- **CLEANUP AUDIT:** read-only candidate identification and classification. No deletion, dependency removal, or file changes; documenting the audit requires separate write authorization. Findings are recommendations, never deletion approval.
- **TARGETED CLEANUP:** remove only an explicitly approved set of obsolete files/code/dependencies/config. Reverify evidence immediately before execution. Report newly discovered candidates separately; do not expand scope.
- **MIGRATION RETIREMENT:** highest-risk removal of legacy implementations or transitional scaffolding after formal ownership transfer and retirement conditions. Requires migration-control, git-native-safety, validation-evidence, and Expo-native where applicable. This skill cannot independently declare transfer or phase completion.

## Protect coexisting implementations

Do not infer that `src/main.jsx`, `src/legacy-app/**`, root `ios/`/`android/`, Vite/Capacitor configuration, production web/PWA, Vercel/Firebase/auth infrastructure, or branch/tag/recovery infrastructure is obsolete because Expo/native code exists. React/Vite/Capacitor remains production/reference until explicit cutover. Later-phase groundwork can coexist; coexistence is not duplication proof. Removal requires controlling migration authorization.

Never use `git clean -fd`, `git clean -fdx`, `git reset --hard`, `git restore .`, or `git checkout -- .` as substitutes for understanding contents. Do not globally remove untracked work. Use git-native-safety for Git/recovery risk.

## Prove usage and ownership beyond text search

Use existing repository tooling and focused `rg`, compiler/lint output, route inventory, configured bundle/dependency analysis, package-manager tools, and validators. Automated orphan reports create candidates, not authority. Do not install cleanup tools automatically; propose a materially useful new tool separately.

For every candidate inspect the applicable reference paths:

- **Source/duplicates/platforms:** static imports/requires, exports/barrels, lazy/dynamic imports, registries/config lookup, routes/generation, tests, and platform resolution. Determine authoritative replacement, distinct platform purposes, transitional/production roles, migrated consumers, and coverage. Never remove `.web.*`, `.native.*`, `.ios.*`, or `.android.*` because another platform does not use it. Semantic similarity is not redundancy; do not refactor/redesign to justify deletion.
- **Assets:** imports plus CSS/HTML, public URL paths, constructed names, native resources, Expo plugins/config/icons/splash, manifest/service worker, PWA, SEO/social metadata, Firebase/Vercel contracts. Treat `public/`, icons/fonts/favicons, Open Graph images, `.well-known`, robots/sitemap/ads.txt as potentially external entrypoints, not orphan files merely lacking imports.
- **Dependencies:** inspect relevant manifest/lockfile, source, scripts/chains, configuration/plugins, native/build/CLI/lint/test/Expo/PostCSS/TypeScript/Vite tooling, and Functions separately. Distinguish direct and transitive use. No direct import is insufficient. Approved removal updates the correct manifest and committed lockfile through the repository package manager and validates affected environments; do not upgrade unrelated packages.
- **Scripts/config:** inspect package scripts/chains, CI/deploy, docs/manual/shell workflows, evidence, and future cumulative/release gates. A validator passing once does not make it obsolete. Account for Metro, Vite, React Native/Web, Capacitor, Expo, Firebase/Functions/rules/indexes, Vercel, PWA, auth, analytics, billing, and ads ownership.
- **Tests:** identify protected behavior, current owner, replacement coverage, and migration/parity requirements. Failing or inconvenient tests and apparently redundant coverage are not deletion reasons. Remove only when behavior is authoritatively removed/superseded; update tests when the contract remains. Never weaken tests to pass.
- **Docs/evidence:** classify current, historical, evidence, superseded, duplicate, obsolete, or archive candidate. Correction can be preferable to deletion. Accepted evidence, architecture decisions, recovery docs, migration history, changelog, and deletion records are not clutter; removal needs explicit reason and authorization.
- **Generated/migration artifacts:** distinguish authoritative generated source, required committed output, disposable local output/caches, build artifacts, and isolated native validation projects. Inspect tracking, scripts, deployment, and docs. Map scaffolding to current/future gates, cutover dependencies, recovery, and post-cutover need; generation or age alone does not prove disposability.

Check relevant external contracts: Firebase console/project and Functions deployment, Firestore names/rules/indexes, auth redirect/helper paths, analytics events/GTM/GA, AdSense IDs, Paddle/RevenueCat billing products/packages, Vercel redirects/rewrites/headers, deep links, native bundle IDs/schemes, environment keys, store configuration, and push notifications. Never rename/remove contracted identifiers based on minimal local usage. Use read-only external evidence when available; lack of access leaves a verification gap, not proof of absence.

Explicitly consider string routes, assembled assets/imports, document/collection names, environment lookup, plugin registration, reflection/registries, platform file resolution, and documentation/manual script invocation. State static-analysis limits and use **NEEDS MANUAL VERIFICATION** when indirect/runtime/external usage remains unresolved.

## Record each candidate and confidence

For each proposed removal, record:

1. Candidate (exact path/package/config).
2. Type.
3. Why it appears obsolete.
4. Current owner/replacement.
5. Static references checked.
6. Dynamic/config references checked.
7. Platform implications.
8. External/deployment implications.
9. Migration ownership status.
10. Test/evidence implications.
11. Confidence.
12. Recommendation.

Group directories only when coherent and supported by enough file-level detail; never conceal unrelated deletions in a vague group.

- **HIGH:** relevant static/dynamic/config/external checks support absence of use; clear replacement or proven disposable output; unambiguous ownership; migration permits removal; validation coverage exists. Still requires deletion authorization.
- **MEDIUM:** likely obsolete but indirect/runtime/external proof is incomplete. Require targeted verification and explicit approval; approval alone does not clear unresolved mandatory ownership/external gates.
- **LOW:** uncertain references/ownership/history. Keep; lack of understanding is not cleanup evidence.

Recommend **KEEP**, **CLEANUP CANDIDATE**, **NEEDS MANUAL VERIFICATION**, **BLOCKED BY MIGRATION OWNERSHIP**, **BLOCKED BY EXTERNAL CONTRACT**, or **UNKNOWN**. Candidates must be rediscovered from current source; do not maintain a stale obsolete-files catalog in this skill.

## Execute only the approved removal set

1. **Reverify:** inspect branch/full HEAD and worktree; confirm approved scope and source stability since audit, then recheck references. Reassess changed assumptions.
2. **Specify:** list exact deleted/modified files, removed dependencies, script/config changes, tests, and docs. Establish practical recovery through git-native-safety; preserve unrelated work. No opportunistic additions.
3. **Remove:** perform only approved actions without global cleanup, unrelated formatting, or unrequested redesign/refactor.
4. **Validate:** use validation-evidence, focused checks first, then required acceptance gates. Select applicable module resolution, types/lint, tests, routes/web build, Expo config/boundaries, Functions, PWA/SEO/assets, and migration validators. A clean build alone does not prove deletion safe, especially for external/dynamic contracts.
5. **Inspect:** review complete diff/status, re-search relevant references, confirm only approved removals/edits, no unrelated disappearance, and no unexpected generated replacement. Stop and report discrepancies.
6. **Record:** after actual removal and supporting validation, update `DELETIONS.md` where required with what/why/replacement/evidence/validation/migration relevance. Update `CHANGELOG.md` and migration docs only when applicable and authorized. If required documentation is outside write scope, report the gap; never predeclare successful deletion.

For **MIGRATION RETIREMENT**, first identify the exact controlling requirement, preceding gates, verified recovery refs, required production ownership transfer, replacement parity/capability, current platform validation, precise legacy removal set, and rollback path; obtain explicit removal authorization. Expo build success, a new screen, or groundwork never suffices. Route legacy Vite/Capacitor roots/build/routing, adapters, bridges, and fallbacks through the controlling skills.

## Apply specialty safeguards

Native roots/config/entitlements/icons/resources/Firebase native configuration are not ordinary cleanup targets. Use migration-control, git-native-safety, and Expo-native. Isolated CNG output may be disposable only after location/purpose and retained work/evidence are verified.

For public routes/content/SEO/PWA/static assets and canonical/structured-data cleanup, use public-marketing: low traffic or weak content does not authorize removal; improvement, consolidation, or noindex may fit better. For tokens/primitives/styles/duplicate UI or legacy interactions, use product-redesign and verify consumers/approved ownership; newer appearance is not authority.

For size concerns, measure and identify tracking, ownership, reproducibility, and build/runtime/history/recovery requirements. Valid assets/evidence/history may be large. Delivery exclusions for node_modules/build caches are not source cleanup needs. History purging requires separate explicit authorization.

Large audits may use orchestration within active delegation permissions for independent read-only source/dependency, public, native, docs/scripts, and test/evidence reviews. A single lead reconciles evidence and approval; do not let workers independently delete candidates.

During another feature/fix/redesign, report unrelated cleanup candidates separately. Removal belongs to that task only when directly created/superseded by its authorized change, clearly necessary to complete it, and covered by the explicit removal scope. Never delete for aesthetics, age/naming, inconsistent style, directory size/count, or casual impressions of feature usage.

## Required cleanup report

For meaningful work, report:

1. **Mode** — CLEANUP AUDIT, TARGETED CLEANUP, or MIGRATION RETIREMENT.
2. **Authorization / migration status**
3. **Current repository state** — branch, HEAD, dirty state.
4. **Scope audited**
5. **Cleanup candidates**
6. **Reference/evidence analysis**
7. **External/platform implications**
8. **Migration ownership implications**
9. **Confidence per candidate** — HIGH, MEDIUM, LOW.
10. **Recommended action** — use the classifications above.
11. **Approved deletion scope** — execution mode only.
12. **Files/packages/config actually changed** — only after execution.
13. **Validation required / performed**
14. **DELETIONS.md / CHANGELOG / migration-doc impact**
15. **Remaining cleanup candidates**
16. **Stop boundary**

Do not present audit findings as approved removals or completed deletion as safe beyond the evidence. Stop at the authorized audit/removal boundary.
