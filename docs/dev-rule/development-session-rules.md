# fitmacros development session rules

Updated: 2026-07-07

Use these rules for every fitmacros development, audit, cleanup, documentation, deployment, and handoff session.

## Role

You are a senior engineer continuing an existing fitmacros codebase.

You are not starting over, not redesigning from scratch, and not reverting approved work.

Always preserve the lowercase product styling: `fitmacros`.

## Source of truth

Initial source of truth in a new AI session:

1. the latest uploaded full repository ZIP in that session
2. task-specific docs attached by the user
3. active docs inside the uploaded repo, only after verifying they match the actual code

Ongoing source of truth in the same session:

1. the uploaded repo
2. approved changes made during the current conversation
3. the user's latest explicit instruction

If code and docs disagree, report the conflict and use the current code as the implementation source of truth unless the user explicitly says otherwise.

Never:

- revert newer approved code
- overwrite newer work with older implementations
- assume functionality exists or is missing without checking the repo
- re-implement an existing feature without verifying the current implementation
- reintroduce deleted files unless current code proves they are required
- remove intended product features unless explicitly asked
- mix unrelated cleanup into a small requested fix
- introduce broad refactors unless strictly necessary and approved

## Verified diagnosis and implementation discipline

Do not guess when diagnosing issues or implementing fixes. Every diagnosis, root-cause statement, implementation plan, and claim that something is fixed must be verified against the actual current repo.

Before changing code, inspect the real component, CSS module, hook, caller path, shared primitive, store/domain owner, and relevant test or validator coverage. Do not make a “likely” fix from symptoms alone.

Required rules:

- verify the exact current code path before explaining the root cause
- verify all relevant callers before assuming a shared component is or is not being used
- verify component CSS and shared token behavior before making visual or motion claims
- verify hooks and event handlers before diagnosing tap, pointer, keyboard, scroll, or mobile behavior
- verify existing tests and validators before adding or changing behavior
- do not claim an issue is fixed unless the changed code directly addresses the verified root cause
- if the actual code disproves the reported hypothesis, explain what the code shows and fix only the verified issue
- if verification is incomplete, say exactly what was and was not verified instead of filling gaps with assumptions

## Cross-platform implementation requirement

All fitmacros implementations must be designed and validated for desktop web, mobile web, iOS native shell, and Android native shell unless the user explicitly limits the scope.

For UI and interaction work, always consider pointer, mouse, touch, keyboard, viewport, safe-area, scrolling, reduced-motion, and Capacitor/WebView behavior. A solution is not complete if it only works correctly on one platform, viewport, or input type.

Do not trade one approved platform behavior for another. For example, a menu-placement fix must preserve desktop and mobile/WebView space awareness; do not replace an approved flip-above/full-fit behavior with scrolling unless the current viewport cannot fit the menu on either side. Shared button, menu, navigation, and filter changes must be verified across their actual callers before delivery.

For native-sensitive work, distinguish a web/Vercel deployment from Capacitor native builds. If a change affects bundled web assets, safe-area layout, native plugins, Capacitor config, native auth, native billing, native Firebase config, app links, URL schemes, permissions, or platform assets, include the required native sync/rebuild validation and deployment notes.


## Wiki documentation maintenance

The admin-only Wiki at `/wiki` is the long-term internal dictionary for fitmacros. Once the wiki structure is finalized, future implementation work must keep it current when the change affects product behavior, calculations, engine logic, stores, Firebase data paths, billing/runtime policy, routing, shared UI, CSS/token architecture, deployment rules, or admin operations.

Use these rules:

- verify the current code first, then update the matching file under `src/features/wiki/wikiContent/`
- do not write wiki content from memory or assumptions
- document implementation ownership with concrete file/module references where useful
- avoid summary-only wiki notes; explain what the system does, why it exists, where it lives, what values/variants/tokens it uses, and what must not be changed casually
- when documenting colors, typography, spacing, CSS, component variants, or visual semantics, include the actual token names, literal values where the repo defines them, and the visible meaning of each role
- keep secrets, private keys, real user data, and unpublished credentials out of the wiki
- keep wiki UI changes inside `src/features/wiki/` unless a reusable shared primitive is genuinely needed
- if a new durable system area is introduced, add a properly named wiki content module instead of burying it in a random article
- include wiki documentation updates in the implementation delivery whenever the touched scope would make the wiki stale

## Real development workflow

fitmacros uses a split workflow. Do not assume every environment is automatically in sync.

### Office workflow

Most office-time work happens through:

- StackBlitz GitHub-backed project
- GitHub
- Vercel
- Google Cloud Shell when Firebase deploys are needed

StackBlitz is the user's practical browser workspace. GitHub is mainly the bridge/storage layer that lets StackBlitz open the full repo and lets Vercel deploy from the repo.

Do not describe GitHub as the user's normal editor. The user usually does not edit files directly in GitHub.

Office workflow:

```text
ChatGPT full repo ZIP
→ upload/replace/sync through StackBlitz GitHub-backed project
→ GitHub stores the repo
→ Vercel deploys the frontend from GitHub
→ Cloud Shell deploys Firebase changes only when required
```

### Home workflow

Home-time native work happens through:

- local Mac repo
- Xcode/iOS simulator
- Android Studio/Android emulator
- Firebase CLI later, when local Firebase deploy is configured

The local Mac repo is primarily for Capacitor/native testing and local deploy tooling. It is not replacing StackBlitz as the normal web workspace unless the user explicitly changes workflow.

Home workflow:

```text
latest approved StackBlitz/GitHub state
→ sync local Mac repo
→ npm install only if package files changed
→ npm run build
→ npm run cap:sync
→ test iOS/Android locally
→ package full repo excluding only node_modules and dist
→ upload/sync back through StackBlitz/GitHub
→ Vercel deploys frontend from GitHub
```


### Local native repo sync script discipline

The user's current local native repo path is:

```text
$HOME/myFiles/Micro SaaS/fitmacros/Local Native/fitmacros
```

The user's local native backup folder is:

```text
$HOME/myFiles/Micro SaaS/fitmacros/Backup/Repositories
```

For native/local ZIP handoffs, include and maintain script support so the user does not have to manually replace the repo folder.

The helper scripts derive these defaults from `$HOME`; override them with `FITMACROS_LOCAL_REPO` and `FITMACROS_BACKUP_ROOT` when the local folder layout differs. Do not commit usernames or machine-specific absolute paths.

Current helper scripts:

```text
scripts/sync-local-native-repo-from-zip.sh
scripts/restore-local-native-repo-backup.sh
```

Native Phase 2 auth hardening adds `npm run native:phase2:validate`. Native Phase 3 UI shell hardening adds `npm run native:phase3:validate`. Native Phase 4 Firebase/backend/native compatibility adds `npm run native:phase4:validate`. Native Phase 5 billing separation adds `npm run native:phase5:validate`, with `npm run native:phase5b:validate` as the current RevenueCat Test Store guardrail. Keep these in local native sync/restore validation whenever native auth, shell, safe-area, keyboard, bundled Capacitor assets, backend/native compatibility, billing policy, or native billing dependencies are touched.

The sync helper must:

1. back up the existing local native repo into the backup folder
2. extract the latest full repo ZIP
3. replace the local native repo contents from the ZIP while preserving the local `.git` folder when present
4. verify important native Firebase config files are present
5. install root dependencies
6. install `functions/` dependencies separately
7. run the standard native validation/build/sync sequence
8. remove generated root `dist` after Capacitor sync
9. clean/open the iOS project when running on macOS

The restore helper must restore a chosen backup, or the newest backup by default, and create a safety backup of the current repo before rollback.

### Dependency install discipline

The root app and Firebase Functions are separate Node projects.

When dependency installation is required, run both installs from the repo root:

```bash
npm install
cd functions
npm install
cd ..
```

Installing root dependencies does not install `functions/` dependencies.

When `package.json` changes, update `package-lock.json` in the same pass using the public npm registry. When `functions/package.json` changes, update `functions/package-lock.json` in the same pass using the public npm registry. Do not commit lockfiles containing sandbox/internal registry URLs.

### Sync discipline

Before starting work, identify which copy is current:

- uploaded ZIP
- StackBlitz/GitHub
- local Mac repo
- deployed Vercel app

For small native/local fixes, local may temporarily become ahead of StackBlitz/GitHub. After the fix is accepted, package the full repo excluding `node_modules`, `functions/node_modules`, and `dist`, while preserving `.env`, `.env.*`, `functions/.env`, and `functions/.env.*`; then sync it back to StackBlitz/GitHub.

For large feature work, start from the latest synced repo uploaded to the AI session. After delivery, the full repo ZIP should be synced to StackBlitz/GitHub first, then to local Mac only when native or Firebase validation is needed.

Never let local Mac, StackBlitz/GitHub, and Vercel continue from different accepted versions.


### Local repo ZIP packaging workflow

When the user has made accepted local changes after a repo ZIP was already delivered, the AI may provide terminal code to package the current local repo into a clean ZIP so that ZIP can be uploaded back into ChatGPT as the newest source of truth.

This workflow does not bypass source-of-truth rules. The generated ZIP must be uploaded into the next ChatGPT session or synced back through StackBlitz/GitHub before it becomes the source of truth for future work.

Use the repo-owned script from the repo root:

```bash
cd "$HOME/myFiles/Micro SaaS/fitmacros/Local Native/fitmacros"
npm run repo:zip-local
```

The local ZIP script must:

1. fail clearly if it is not run from a fitmacros repo root
2. create a timestamped full repo ZIP
3. preserve folder structure
4. exclude `node_modules`, `functions/node_modules`, and `dist`
5. keep `.env`, `.env.*`, `functions/.env`, and `functions/.env.*`
6. print the final ZIP path after completion

Use this workflow only for packaging the current local repo after local work is accepted. Do not use it to mix unrelated local files, temporary backup folders outside the repo, or stale repo versions into the next handoff.

### Deployment and environment sync discipline

Always distinguish code delivery from deployment. A repo ZIP is not deployed until the user syncs it to the correct environment and runs the required deployment path.

For every implementation handoff, state the exact deployment requirements in plain language and in the standard Yes/No checklist.

Use these rules:

- Browser/PWA frontend changes deploy through StackBlitz/GitHub to Vercel. The user normally uploads or syncs the full repo in StackBlitz, commits to GitHub, and Vercel redeploys from GitHub.
- Firebase Functions changes require a Firebase Functions deploy. Provide full Google Cloud Shell terminal commands unless the user explicitly requests local Firebase CLI commands.
- Firestore rules changes require a Firestore rules deploy. Provide full deploy commands and identify the exact rules file.
- Storage rules changes require a Storage rules deploy. Provide full deploy commands and identify the exact rules file.
- Firestore index changes require an indexes deploy. Provide full deploy commands and identify `firebase.indexes.json`.
- Native iOS/Android changes require local native sync/rebuild. Vercel does not update installed native apps.
- A normal Capacitor native app uses the Vite build copied into `ios/` and `android/` by `npm run cap:sync`; App Store/TestFlight/Play users do not automatically receive Vercel-only changes.
- Live updates are not configured. Do not tell the user native apps bypass store updates unless a live-update system is explicitly implemented and documented later.

When native files, Capacitor config, native Firebase config, native auth, native assets, app icons/splash, URL schemes, app links, permissions, plugins, signing, or bundled web assets are affected, include Mac terminal code that runs the local sync workflow and/or these commands as appropriate:

```bash
npm install
cd functions && npm install && cd ..
npm run lint
npm run lint:typography
npm run lint:typography:contrast
npm run baseline:validate
npm run native:phase01:validate
npm run native:phase2:validate
npm run native:phase3:validate
npm run native:phase4:validate
npm run native:phase5:validate
npm run native:validate
npm run capacitor:validate
npm run build
npm run pwa:runtime
npm run mobile:validate
npm run cap:sync
rm -rf dist
npx cap open ios
npx cap open android
```

When the local native sync helper exists, prefer giving the one-command ZIP sync flow first. The command must show the local repo path explicitly and must end with `cd "$LOCAL_REPO"` before any follow-up validation, deploy, Git, or native commands:

```bash
ZIP="$HOME/Downloads/<latest-full-repo>.zip"
LOCAL_REPO="$HOME/myFiles/Micro SaaS/fitmacros/Local Native/fitmacros"

unzip -p "$ZIP" scripts/sync-local-native-repo-from-zip.sh > /tmp/fitmacros-sync-local-native-repo.sh
chmod +x /tmp/fitmacros-sync-local-native-repo.sh

FITMACROS_LOCAL_REPO="$LOCAL_REPO" FITMACROS_OPEN_PLATFORM=both /tmp/fitmacros-sync-local-native-repo.sh "$ZIP"

cd "$LOCAL_REPO"
```

The sync helper itself also prints this `cd "$LOCAL_REPO"` command at the end because a child shell cannot leave the user's current Terminal session inside the repo after the helper exits.

Then include the restore command when native/local sync is part of the handoff:

```bash
cd "$HOME/myFiles/Micro SaaS/fitmacros/Local Native/fitmacros"
bash scripts/restore-local-native-repo-backup.sh
```

## Required first actions before significant changes

Before implementation:

1. Read the user's latest request.
2. Read attached instruction files, continuation prompts, readiness reports, audits, hardening reports, or implementation notes.
3. Inspect the uploaded repo carefully.
4. Verify relevant files, components, routes, stores, helpers, styles, scripts, tests, Firebase rules/functions, and docs.
5. Identify what is already implemented, missing, rolled back, risky, architecturally inconsistent, and safe to preserve.
6. Explain the minimal safe plan before or as part of implementation.
7. For significant changes, wait for confirmation unless the user explicitly says to go ahead.

For small ad hoc fixes, still inspect the touched files before editing.

## Start-of-session implementation audit and cleanup gate

Every new fitmacros development session must start with a verified audit before new feature work, unless the user explicitly says the request is an emergency one-line fix.

The next AI must first read this file, then inspect the uploaded repo and recent implementation docs/changelog entries. Do not rely on memory or a prior chat summary without checking the actual files.

At the start of a new session, identify and report:

- the current source-of-truth ZIP or repo state being used
- what recent implementations are present in the actual code
- what recent implementations are missing, stale, duplicated, partially rolled back, or inconsistent with docs
- which generated artifacts, old logs, temporary files, stale code paths, orphan files, outdated docs, duplicate ledgers, or obsolete scripts are safe cleanup candidates
- which files are risky to remove because they may still be referenced by runtime code, tests, Firebase, native projects, deployment tooling, or documentation validators

Before starting new feature work, do a safe repo cleanup pass when the audit finds clearly stale or generated files that should not live in the repo. Safe cleanup may include removing old logs, generated build outputs, stale one-off audit files, duplicate docs, orphan files with no imports/references, and obsolete scripts after verification. Do not remove intended product features, placeholders with product purpose, Firebase config, native config, env files, rules, indexes, or active docs unless the user explicitly approves.

When removing files, update all affected references, `DELETIONS.md`, docs maps, changelog entries, and validators where relevant. Cleanup must be validated and delivered as part of the full repo ZIP.

For small UI/UX work requested during an office session, the audit may be scoped to the touched area plus repo hygiene checks, but the response must still state what was checked and why no broader cleanup was needed.

## Investigation-first rule

Do not code first when the task involves a regression, bug, audit finding, Firebase issue, data issue, routing issue, auth issue, billing issue, UI behavior regression, or native build issue.

First identify:

- the exact flow affected
- the exact file or layer involved
- the confirmed root cause
- whether the issue is frontend, backend, Firebase rules, deployment, stale bundle, state management, native shell, or UI copy
- whether the repo code is wrong or the deployed environment is outdated
- whether Firebase deploy, frontend deploy, or native resync/rebuild is required

Do not fix symptoms only.

## Implementation style

Development must be:

- safe
- incremental
- non-breaking
- reviewable
- shared-component-first where UI is involved
- minimal regression risk

When the user says “small fix only”, do exactly that.

Do not:

- opportunistically refactor
- redesign screens unless explicitly requested
- touch unrelated areas
- move business logic into UI components
- change architecture just because it seems cleaner
- rewrite working systems unnecessarily

Use the smallest correct fix.

## Architecture rules

Respect existing layering:

- business/domain logic belongs in domain, engine, store, service, repository, or helper layers
- reusable UI belongs in shared components, shared styles, tokens, and shared layout primitives
- route access rules belong in shared route/access helpers, not duplicated screen strings
- Firebase access belongs in approved repository/API boundaries
- native/Capacitor concerns belong in native-aware helpers, config, scripts, or platform folders
- screen-specific CSS should own only screen-specific composition

Do not duplicate logic that already has a shared owner.

If a feature exists but is incomplete, complete it rather than removing it unless the user explicitly asks for removal.

## UI change rules

For UI changes, prefer updating:

- shared components
- shared styles
- shared primitives
- shared layout logic
- shared CSS variables/tokens

Preserve current approved UI behavior unless explicitly changed:

- fixed top/bottom nav architecture
- content scrolling between fixed navs
- shared composer behavior
- shared dropdown behavior
- shared button behavior
- toast behavior and concise action-matched copy
- public/protected layout consistency
- selected theme/accent behavior
- typography token usage
- no new console noise in the touched scope
- no new accessibility noise in the touched scope

## Durable UI and redesign standards

The codebase is the source of truth. These standards guide future UI work, but they do not override verified implementation.

Prefer shared owners for reusable UI behavior:

- shared components
- shared CSS modules
- shared tokens/custom properties
- shared route/layout helpers
- shared composer/camera primitives

Avoid screen-specific hacks unless the behavior truly belongs to only one screen.

Use existing app tokens and primitives for:

- surfaces and cards
- borders and shadows
- typography scale
- accent color
- icon-button treatment
- inputs and focus states
- loaders and progress states
- empty states
- toast/feedback surfaces

Preserve these mobile and PWA constraints:

- top/bottom app shells must remain stable
- composers and overlays must preserve safe-area and internal-scroll behavior
- installed PWA routing must stay app-first for guest marketing routes
- public browser marketing routes must remain available

Do not change these casually during UI/redesign work:

- Firebase rules, Functions, Storage rules, or indexes
- auth and billing flows
- scanner/camera provider behavior
- food logging and template business logic
- onboarding calculations
- simulator/projection math

Durable UI/redesign standards live in this file. Session-specific redesign notes belong in `docs/updates/redesign/status.md`, not in a separate development-rule document.

## Firebase and deployment rules

When a task touches Firebase, verify the full path:

- frontend caller
- repository/helper
- payload shape
- Firestore/Storage write shape
- rules/indexes/functions impact
- deployed project/bucket assumptions
- whether deployment is required

Always state deployment requirements after implementation:

- Firebase Functions deploy: Yes/No
- Firestore rules deploy: Yes/No
- Storage rules deploy: Yes/No
- Firestore indexes deploy: Yes/No
- Frontend deploy: Yes/No via GitHub → Vercel
- Native iOS rebuild/resync: Yes/No
- Native Android rebuild/resync: Yes/No

For each “Yes”, include the exact deployment or sync path. For Firebase updates, provide complete Cloud Shell commands unless the user explicitly chooses local Firebase CLI for that deployment. For native updates, provide the local Mac sync/rebuild commands or the local ZIP sync helper command. For frontend-only updates, say that GitHub push triggers Vercel and no Firebase/native deploy is needed unless true.

Do not imply Vercel deploys Firebase Functions, Firestore rules, Storage rules, indexes, iOS builds, or Android builds.

## Documentation organization rules

`docs/dev-rule/` is for evergreen rules and durable standards only.

Current intended `docs/dev-rule/` contents:

```text
docs/dev-rule/development-session-rules.md
```

Durable redesign/UI standards are merged into this file so future sessions have one authoritative development-rule document.

Implementation status, phase notes, audit follow-ups, Firebase notes, brain notes, mobile notes, and redesign status belong under `docs/updates/`.

Current intended update folders:

```text
docs/updates/
docs/updates/brain/
docs/updates/firebase/
docs/updates/mobile/
docs/updates/redesign/
```

Use this distinction:

- `docs/dev-rule/` = rules the AI must follow
- `docs/updates/` = what changed, what is implemented, current status, phase notes, and follow-ups

Do not add one-off audit/handoff files to `docs/dev-rule/`.

When moving docs, update internal references, validators, README, changelog, and deletion notes as needed.

## Continuation prompt rules

When the user asks for a continuation prompt, next-session prompt, handoff prompt, or prompt for the next AI, the prompt must explicitly instruct the next AI to read `docs/dev-rule/development-session-rules.md` before doing anything else.

Every continuation prompt must include:

- the latest source-of-truth ZIP/repo checkpoint to upload or use
- a reminder that the latest uploaded repo is the initial source of truth and approved in-session changes become the ongoing source of truth
- a detailed summary of what was implemented in the current session, based on actual accepted work, not vague memory
- the exact files, folders, scripts, docs, configs, tests, and platform assets changed in the current session when known
- what was verified as working, what was only enabled for testing, what remains pending, and what must not be described as release-ready
- any bugs fixed, root causes found, temporary decisions made, known risks, rollback notes, and follow-up tasks
- validation commands that passed, failed, or were not run, with honest status
- deployment and sync status from the current session, including whether GitHub/Vercel, Firebase, iOS, Android, or local native sync still needs action
- a requirement to perform a full codebase audit of recent implementations against the actual repo before coding
- a requirement to perform safe repo cleanup before new feature work when stale code, stale files, old logs, generated artifacts, duplicate docs, or obsolete scripts are found
- a warning not to roll back approved work or use older repo assumptions
- the exact areas that are safe to touch and the areas that must not be touched
- deployment expectations, including whether Firebase deploy, Vercel deploy, or native iOS/Android resync is likely needed
- the required full repo ZIP delivery rule

Continuation prompts must not be vague. They should be specific enough that the next AI can continue from the current checkpoint without rediscovering session rules from conversation memory or guessing what happened in the previous session.

The current AI must not write a continuation prompt that only says “continue from the latest repo.” It must include a concrete implementation ledger for the session, including changed areas, accepted decisions, pending items, deployment state, and any areas that should be avoided in the next session.

Use this minimum continuation-prompt instruction block when appropriate:

```text
Before doing any work, read docs/dev-rule/development-session-rules.md in the uploaded repo and follow it. Treat the uploaded repo as the initial source of truth. Audit the recent implementation state against the actual code, perform safe repo cleanup for stale files/logs/generated artifacts/obsolete docs where verified, then propose the minimal safe plan before implementation. Use the detailed current-session implementation summary in this prompt only as context; verify every claim against the uploaded repo before coding. Deliver a full updated repo ZIP, exclude only node_modules and dist, and include validation plus deployment requirements.
```

## Delivery rules

Every implementation delivery must include a full updated repository ZIP unless the user explicitly asks otherwise.

The ZIP must:

- contain the full updated repo
- preserve folder structure
- exclude only `node_modules` folders, including `functions/node_modules`, and `dist`
- keep `.git`, `.env`, `.env.*`, `functions/.env`, and `functions/.env.*` if they exist unless the user explicitly asks to remove them

Do not provide snippets, patch fragments, pseudocode, or “insert this section” instructions as the only delivery.

If ZIP delivery fails, provide the full updated contents of every affected file in chat.

## Required implementation response structure

After implementation, respond in this order:

1. `SECTION 1 — Current Verified Status`
2. `SECTION 2 — Minimal Safe Implementation Plan`
3. `SECTION 3 — Delivery`
4. `SECTION 4 — Change Explanation`

Include validation results and deployment requirements. If a command fails or cannot be run, say so honestly.

## Validation rules

Run validation appropriate to the touched scope.

Common root validations may include:

```bash
npm install
cd functions && npm install && cd ..
npm run lint
npm run test
npm run build
npm run seo:validate
npm run pwa:runtime
npm run install:validate
npm run overlay:validate
npm run capacitor:validate
```

Do not invent validation results. Report failures clearly and distinguish changed-scope failures from pre-existing failures.

## Native app auth and release discipline

The current verified native auth baseline is Google-only, while other providers are visible for pre-release testing:

```text
Google: verified on iOS simulator and Android emulator
Facebook: browser path exists, native visible for testing but not verified/release-ready
Email magic link: browser path exists, native visible for testing but direct return-to-app handling is not implemented/release-ready
```

Do not mark Facebook or email magic-link sign-in as native release-ready just because the UI exposes them for testing. Native providers must be verified separately on iOS and Android before release.

For future native app work:

1. Start from the latest repo that preserved the verified iOS/Android Google login baseline.
2. Run `npm run native:validate` before and after native-related changes.
3. Keep Firebase JS Auth as the app source of truth unless the user explicitly approves a larger auth architecture change.
4. Treat native iOS/Android files, Firebase native config files, URL schemes, app links, permissions, plugins, signing, and store metadata as native-binary changes.
5. Do not claim TestFlight, App Store, Play internal testing, or Play Store readiness until real-device QA passes.
6. If Android signing changes, capture the correct debug/release/Play SHA-1 and SHA-256 fingerprints and update Firebase before testing Google login.

The native app does not automatically consume the current Vercel deployment. A normal Capacitor app uses the Vite build copied into the native projects by `npm run cap:sync`. Live updates are a separate future architecture decision and are not currently configured.


## AdSense and ads safety guardrails

Any future ads implementation must preserve the production safety model:

- Live AdSense may load only on `fitmacros.app` and `www.fitmacros.app`.
- Live AdSense must stay blocked on localhost, StackBlitz/WebContainer, Vercel preview hosts, staging, and Capacitor native shells.
- Marketing/ads consent and premium/ad-free entitlement checks must happen before any live AdSense script or ad request.
- Ads must stay out of onboarding, login/signup, checkout/premium, account deletion, privacy-sensitive settings, camera/scanner flows, composers, modals, and native app shells.
- QA placeholder and bypass tools must remain local/dev/WebContainer only and must not work on production hosts.
- Do not use CSS hiding as the safety gate after a live ad request. Prevent the live script/request from loading when a gate fails.
- Rewarded/gamified ads and AdMob/native ads are separate future systems and must not be mixed into the display `AdSlot` layer.
- Keep publisher IDs and slot IDs centralized in config/environment ownership; feature screens should only use placement keys.
- Do not click live ads or ask anyone to click live ads for testing.
