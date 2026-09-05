---
name: fitmacros-validation-evidence
description: Select and run fitmacros tests, validators, builds, and acceptance checks; collect evidence and assess pass/fail claims for development or migration work. Use for validation planning, execution, failure triage, evidence review, and phase/release gate assessment. Does not authorize deployment or govern migration sequencing.
---

# fitmacros validation evidence

Follow root `AGENTS.md`; use `fitmacros-migration-control` when evaluating migration state or sequencing. This skill governs evidence quality, not phase authority. All paths below are repository-relative.

## Select checks from current sources

Inspect root `package.json` before selecting commands; inspect `functions/package.json` for backend checks. Read the selected scripts, their chained commands, relevant configuration, lockfiles, and runtime pins to identify prerequisites, side effects, tool versions, and output locations. Use actual repository scripts and supported targeting options; never invent script names or assume a command is read-only because its name includes “validate”. If no script covers a required check, report the gap and derive any necessary direct tool invocation from inspected configuration and supported tooling, identifying it explicitly.

Read only relevant sections of `docs/migration/react-native/VALIDATION-MATRIX.md` and the applicable phase evidence/gate document. Consult `PARITY-MATRIX.md` and `BASELINE-INVENTORY.md` for affected contracts, `FOUNDATION-INTEGRATION-GATE.md` for cumulative foundation checks, and `WEB-CUTOVER-CHECKLIST.md` or `NATIVE-RELEASE-CHECKLIST.md` for relevant acceptance. Historical labels and command names do not establish controlling phases; route authority conflicts through migration-control.

## Choose the validation class

Use these classes to state what each result proves. Script examples must be rechecked in the current checkout before use.

| Class | Selection and evidence boundary |
| --- | --- |
| 1. Source/static | Relevant lint, typecheck, source/config/boundary validators; proves inspected source constraints, not runtime behavior. |
| 2. Focused unit/integration | Existing test scripts with supported file/filter targeting; record exact scope, counts, failures, and skips. |
| 3. Brain/domain golden and boundary | Relevant golden scenarios and architectural boundaries, including `expo:brain:test` / `expo:brain:validate` where present; compare approved expectations without changing formulas or baselines to hide drift. |
| 4. Web build/static export | `build` and/or `expo:web:build` for the required owner; identify fresh output and post-build validation. One build does not prove the other. |
| 5. PWA/SEO/public content | Relevant content, SEO, PWA and runtime scripts with their required build prerequisites; distinguish static inspection from observed browser behavior. |
| 6. Firebase/Functions/rules | Functions package tests, rules/emulator scripts, and relevant guards; record emulator/service/project context. Root tests may exclude rules tests. |
| 7. Expo dependency/config/Doctor | Existing config, dependency-check, and Doctor scripts; distinguish resolved configuration from network-dependent tool results. |
| 8. Clean CNG generation | Inspect the isolated prebuild validator and confirm clean generation location/output. Generation success is not native compile or launch proof. |
| 9. Actual iOS compile/launch | Actual Xcode/native build and separately observed simulator/device launch; record toolchain, target, OS/device, build result, and launch evidence. |
| 10. Actual Android compile/launch | Actual Gradle/native build and separately observed emulator/device launch; record JDK/SDK/toolchain, target, OS/device, build result, and launch evidence. |
| 11. Full migration phase gate | Every controlling requirement and required validation from migration-control; a composite script alone may not cover external/manual gates. |
| 12. Production/release gate | Current release scripts plus applicable release checklist/manual requirements; successful validation does not authorize deployment. |

## Execute proportionately and preserve evidence

1. Identify the requested target and whether this is implementation feedback or formal acceptance. During debugging, run the smallest meaningful affected checks. Inspect cumulative scripts before invoking them; do not repeatedly rerun expensive full gates for a narrow failure. At formal acceptance, run every required full gate. Focused passes never substitute for required cumulative checks.
2. Record branch, full commit, dirty/untracked state, and relevant diff identity before execution. Capture timestamp, working directory, OS/architecture, actual relevant runtime/tool versions, dependency/lockfile state, target platform, and non-secret configuration. Version ranges in package manifests are not installed-version evidence.
3. Capture exact commands and arguments, start/end times, real exit status, relevant stdout/stderr, test counts/skips, and artifact paths. Preserve underlying command failures through pipelines; a logging command's zero exit is not the test exit. Timeouts, cancellation, and incomplete runs are not passes. Redact secrets from shared evidence.
4. Store bulky/transient logs, screenshots, build reports, and generated projects in a task-specific temporary or approved ignored output location when appropriate. Verify output paths before running scripts that generate tracked assets or native projects. Honor native ownership safeguards; do not run in-place prebuild casually. Check worktree changes afterward; report unexpected modifications without overwriting user work or silently cleaning it away.
5. Classify failures as repository defect, external/network/service failure, local tooling/environment/prerequisite failure, or unresolved/mixed. Cite the failing step and evidence for the classification; do not label a failure external merely because it is inconvenient. A blocked prerequisite leaves dependent validation unverified. Retry when a changed condition or diagnostic purpose justifies it.
6. Preserve and report pre-existing failures. Establish baseline attribution only with evidence; run historical/baseline commits in an isolated worktree or checkout, never by switching/resetting the active working tree. Keep baseline and current logs separate. Do not silently fix unrelated failures or hide them. Never weaken tests, validators, lint rules, security checks, or acceptance criteria merely to obtain a pass.
7. Label evidence current, historical, or carry-forward with its commit, environment, date, and scope. Historical success never proves the current checkout passes. Subsequent relevant code/config/dependency changes invalidate affected current results; rerun those checks. Never claim simulator, device, EAS, compile, or launch validation without actual corresponding evidence. EAS build success alone does not prove device launch.
8. Do not deploy, publish, submit releases, or mutate production services without explicit authorization. Identify such side effects in scripts before execution; validation permission does not include deployment.

## Report every validation task

Provide these nine items, including for blocked or review-only tasks:

1. **Validation target** — scope, class(es), and requested gate.
2. **Checkout/branch/commit** — full commit and relevant dirty state.
3. **Environment/tool versions** — actual versions and execution target; unknowns explicit.
4. **Commands selected and why** — exact commands, coverage, prerequisites, and focused/full rationale.
5. **Results** — per-command exit status and observed outcomes, including skips and incomplete runs.
6. **Failure classification** — supported attribution, pre-existing failures, or none observed.
7. **Evidence produced** — artifact locations, provenance, and current versus historical/carry-forward labels.
8. **What remains unverified** — omitted, blocked, manual, native, and external checks.
9. **Whether the requested gate can truthfully pass** — yes only when every required check and criterion has current applicable evidence; otherwise fail, blocked, or incomplete with reasons. Use not applicable when no gate was requested.

For migration acceptance, identify the durable records needing updates: the applicable phase evidence ledger, `VALIDATION-MATRIX.md`, relevant `STATUS.md` / `CHECKPOINTS.md` entries, and `CHANGELOG.md` for accepted implementation. Record command/environment/commit provenance, outcomes, artifact references, and remaining blockers only after evidence exists and only within authorized documentation scope. If edits are not authorized, list the needed updates without making them. Do not claim phase completion based on validation alone; defer controlling requirement and gate decisions to migration-control.
