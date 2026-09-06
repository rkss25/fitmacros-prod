# Exact legacy baseline validation — reconciled 2026-09-05

## Provenance and decision

Carry-forward evidence from the preceding baseline-validation task, reviewed without rerunning it. Target: `8b51ec5465b22f3d07060d04f37852649a5cdcd8`, in detached worktree `/private/tmp/fitmacros-phase1a-baseline-8b51ec54` (subsequently removed). This is baseline evidence, not a current migration-checkout validation claim.

Source report, command ledger and stdout/stderr logs remain at `/private/tmp/fitmacros-phase1a-evidence-ETBwIQ/` (`REPORT.md`, `results.jsonl`, and per-command `<name>.log`). These temporary artifacts are not durable repository assets; the command/results record and dispositions below preserve the relevant evidence in the repository. The original report's PARTIAL decision is superseded by the user's approved 2026-09-05 disposition, not by changing the original outcomes.

Environment: macOS arm64, Node 22.23.1, actual npm 10.9.8 (declared 10.9.2), OpenJDK 25.0.2, Firebase CLI 15.24.0. No tooling/dependency/source fixes were made. Root and Functions manifests/lockfiles remained unchanged. Baseline tracked/staged/untracked state was clean before disposal of ignored generated outputs. Active checkout, AGENTS.md, .agents/**, native roots and recovery refs were preserved.

**Phase 1A item 2: satisfied.** PDF page 17, section 6.1 item 2 requires recorded pass/fail output and no unexplained failing baseline. The failures below are explained baseline facts; acceptance of this evidence is not acceptance of release readiness or a waiver of future applicable gates. At the time of this exact-baseline run, Phase 1A item 4 remained incomplete and no authenticated screenshots were claimed. On 2026-09-05 the user later explicitly waived item 4 for Phase 1A closure; that later disposition is recorded separately in `phase1a-item4-waiver.json`. No native compile/launch is claimed here.

## Outcomes and failure dispositions

- Root install: 459 packages; Functions install: 252 packages. Both succeeded. Root install reported 1 moderate/1 high development-inclusive audit finding; Functions reported 3 moderate/2 high. Installs are not clean security-audit evidence.
- Root tests: 245 files / 1345 tests passed. Functions: 126 passed, no skips. Rules equivalent invocation: 43 passed. Build: Vite production build and 29-page prerender / 29-route SEO validation passed.
- `release:validate` and `native:release:validate`: failed on tracked `.DS_Store` at the repository/generated-artifact guard. This is a baseline repository artifact defect. Separately executed components retain their individual results; blocked nested native checks remain NOT RUN, not implicitly passed. No generated-file cleanup or nested native rerun is required for this evidence disposition; native readiness remains unverified.
- `deployment:validate`: eight baseline shell scripts lack executable modes. `release:workflow:validate`: `scripts/plan-release.mjs` lacks executable mode. These are baseline Git mode defects, retained without chmod/source changes.
- `test:rules`: baseline wrapper invocation fails with Permission denied because the directly invoked script has mode 100644. The equivalent emulator payload through `bash scripts/run-firebase-cli.sh emulators:exec` passes 43 tests. Original wrapper remains failed. Emulator selector: `fitmacros-219b1`; test project: `fitmacros-test`; no deployment.
- `mobile:validate`: 38 mobile/browser checks and 103 overlay checks pass; Capacitor validation fails because `ios/App/App/capacitor.config.json`, `android/app/src/main/assets/capacitor.config.json`, and `android/app/src/main/assets/capacitor.plugins.json` are absent. The missing plugin manifest also triggers the authentication-plugin assertion. Baseline generated-artifact prerequisite failure; no native files generated or repaired.
- `performance:validate`: app-shell JavaScript gzip 171.84 kB exceeds 136.00 kB. Recorded baseline performance-budget failure, not a migration regression; no budget relaxation or optimization authorized.
- Functions production audit: `fast-xml-parser` and `qs` advisories including dependent packages, 3 moderate/2 high. Registry findings against unchanged locked dependencies at run time; do not backdate advisory availability. Findings remain unresolved; no dependency fixes authorized. Root production audit passes.
- Initial Firebase version probe misleadingly exited 0 with a runtime-cache EPERM error. The unrestricted diagnostic returned 15.24.0 and actual emulator execution passed. The first probe is not success evidence; no CLI replacement occurred.
- Other passing validators are listed below. Their successes do not change the failed composite results.

## Exact command ledger

All times are UTC on 2026-09-05. Validation commands used the detached baseline worktree unless the directory is explicitly different below. The state-inspection records are retained in the original command ledger; they were not validation suites.

| Log name | Command | Start UTC | End UTC | Exit |
| --- | --- | --- | --- | ---: |
| `firebase-version` | `firebase --version` | 2026-09-05T15:07:22.892Z | 2026-09-05T15:07:23.193Z | 0 |
| `firebase-version-unrestricted` | `firebase --version` | 2026-09-05T15:07:40.813Z | 2026-09-05T15:07:42.029Z | 0 |
| `root-ci` | `npm ci` | 2026-09-05T15:08:30.608Z | 2026-09-05T15:08:33.491Z | 0 |
| `functions-ci` | `npm --prefix functions ci` | 2026-09-05T15:08:33.537Z | 2026-09-05T15:08:35.411Z | 0 |
| `release` | `npm run release:validate` | 2026-09-05T15:09:08.914Z | 2026-09-05T15:09:09.195Z | 1 |
| `domain` | `npm run domain:validate` | 2026-09-05T15:09:28.712Z | 2026-09-05T15:09:28.887Z | 0 |
| `mobile` | `npm run mobile:validate` | 2026-09-05T15:09:28.930Z | 2026-09-05T15:09:29.286Z | 1 |
| `screen-access` | `npm run pwa:screen-access` | 2026-09-05T15:09:29.327Z | 2026-09-05T15:09:29.445Z | 0 |
| `rules` | `npm run test:rules` | 2026-09-05T15:09:35.716Z | 2026-09-05T15:09:35.883Z | 1 |
| `deployment-validate` | `npm run deployment:validate` | 2026-09-05T15:10:14.939Z | 2026-09-05T15:10:15.062Z | 1 |
| `release-workflow-validate` | `npm run release:workflow:validate` | 2026-09-05T15:10:15.104Z | 2026-09-05T15:10:15.225Z | 1 |
| `production-readiness-validate` | `npm run production:readiness:validate` | 2026-09-05T15:10:15.265Z | 2026-09-05T15:10:15.386Z | 0 |
| `content-validate` | `npm run content:validate` | 2026-09-05T15:10:15.426Z | 2026-09-05T15:10:15.553Z | 0 |
| `lint` | `npm run lint` | 2026-09-05T15:10:15.593Z | 2026-09-05T15:10:22.033Z | 0 |
| `lint-typography` | `npm run lint:typography` | 2026-09-05T15:10:22.075Z | 2026-09-05T15:10:22.210Z | 0 |
| `lint-typography-contrast` | `npm run lint:typography:contrast` | 2026-09-05T15:10:22.251Z | 2026-09-05T15:10:22.370Z | 0 |
| `test` | `npm run test` | 2026-09-05T15:10:22.411Z | 2026-09-05T15:10:36.550Z | 0 |
| `ads-validate` | `npm run ads:validate` | 2026-09-05T15:10:36.593Z | 2026-09-05T15:10:36.726Z | 0 |
| `ads-release-validate` | `npm run ads:release:validate` | 2026-09-05T15:10:36.769Z | 2026-09-05T15:10:36.894Z | 0 |
| `observability-validate` | `npm run observability:validate` | 2026-09-05T15:10:36.936Z | 2026-09-05T15:10:37.061Z | 0 |
| `pwa-validate` | `npm run pwa:validate` | 2026-09-05T15:10:37.103Z | 2026-09-05T15:10:37.396Z | 0 |
| `native-release-validate` | `npm run native:release:validate` | 2026-09-05T15:10:37.437Z | 2026-09-05T15:10:38.250Z | 1 |
| `release-config` | `node scripts/validate-release-config.mjs` | 2026-09-05T15:10:38.292Z | 2026-09-05T15:10:38.338Z | 0 |
| `root-audit` | `npm audit --omit=dev` | 2026-09-05T15:10:38.381Z | 2026-09-05T15:10:38.910Z | 0 |
| `functions-audit` | `npm --prefix functions audit --omit=dev` | 2026-09-05T15:10:38.968Z | 2026-09-05T15:10:39.528Z | 1 |
| `functions-test` | `npm --prefix functions test` | 2026-09-05T15:10:39.576Z | 2026-09-05T15:10:39.842Z | 0 |
| `build` | `npm run build` | 2026-09-05T15:10:39.885Z | 2026-09-05T15:10:43.673Z | 0 |
| `performance` | `npm run performance:validate` | 2026-09-05T15:10:43.715Z | 2026-09-05T15:10:43.855Z | 1 |
| `rules-direct` | `bash scripts/run-firebase-cli.sh emulators:exec --project fitmacros-219b1 --only firestore "/opt/homebrew/opt/node@22/bin/node /private/tmp/fitmacros-phase1a-baseline-8b51ec54/node_modules/vitest/vitest.mjs run tests/firestore --environment node"` | 2026-09-05T15:10:45.628Z | 2026-09-05T15:10:53.536Z | 0 |

The two Firebase version probes used the evidence directory. All recorded signals were null. Post-cleanup verification completed at 2026-09-05T15:14:10.806Z. No completed baseline validation was rerun during reconciliation.
