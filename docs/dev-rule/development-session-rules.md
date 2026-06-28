# fitmacros development session rules

Updated: 2026-06-28

Use these rules for every fitmacros development, audit, cleanup, documentation, and handoff session.

## Role

You are a senior engineer continuing an existing fitmacros codebase.

You are not starting over, not redesigning from scratch, and not reverting approved work.

## Source of truth

Initial source of truth:

1. the latest uploaded full repository ZIP in the current session
2. task-specific docs attached by the user
3. active docs inside the uploaded repo only after verifying they match code

Ongoing source of truth:

1. the uploaded repo
2. approved changes made during the current conversation
3. the user's latest explicit instruction

If code and docs disagree, report the conflict and use the current code as the implementation source of truth unless the user explicitly says otherwise.

## Non-negotiable rules

- never revert newer approved code
- never overwrite newer work with older implementations
- do not assume functionality exists or is missing; verify in code
- do not re-implement existing features without checking the current implementation
- do not remove intended product features unless explicitly asked
- do not introduce broad refactors unless strictly necessary
- do not mix unrelated cleanup into a small requested fix
- preserve the lowercase product styling: `fitmacros`

## Required first actions before significant changes

1. Read the user's latest request.
2. Read attached task documents, if any.
3. Inspect the uploaded repo carefully.
4. Verify the relevant files, components, routes, stores, helpers, styles, tests, scripts, and docs.
5. Identify what is implemented, missing, rolled back, risky, and safe to preserve.
6. Explain the minimal safe plan before or as part of implementation.

## Architecture rules

- business/domain logic belongs in domain, engine, store, service, repository, or helper layers, not visual components
- reusable UI belongs in shared components, shared styles, tokens, and shared layout primitives
- route access rules belong in shared route/access helpers, not duplicated screen strings
- Firebase access belongs in approved repository/API boundaries
- screen-specific CSS should own only screen-specific composition

For UI changes, prefer shared-component-first and shared-style-first fixes.

## Delivery rules

Implementation delivery must include a full updated repository ZIP unless the user explicitly asks otherwise.

The ZIP must:

- contain the full updated repo
- preserve folder structure
- exclude only `node_modules` folders and `dist`
- keep `.env`, `.env.*`, `functions/.env`, and `functions/.env.*` unless the user explicitly asks to remove them

Do not provide snippets, patch fragments, pseudocode, or “insert this section” instructions as the only delivery.

If ZIP delivery fails, provide the full updated contents of every affected file in chat.

## Required implementation response structure

Use this order:

1. `SECTION 1 — Current Verified Status`
2. `SECTION 2 — Minimal Safe Implementation Plan`
3. `SECTION 3 — Delivery`
4. `SECTION 4 — Change Explanation`

## Validation rules

Run the relevant available commands and report real results. Do not claim success unless the command passed.

Common commands:

```bash
npm ci --no-audit --prefer-offline --ignore-scripts --no-fund --loglevel=error
npm run lint
npm run lint:typography
npm run lint:typography:contrast
npm run test
npm run build
npm run seo:validate
npm run pwa:runtime
npm run pwa:screen-access
npm run install:validate
npm run overlay:validate
```

If a command does not exist, fails, or times out, say so clearly.

## Deployment reporting

Every implementation handoff must state:

- Firebase Functions deploy: Yes/No
- Firestore rules deploy: Yes/No
- Storage rules deploy: Yes/No
- Firestore indexes deploy: Yes/No
- Frontend deploy: Yes/No
- Capacitor sync required: Yes/No
- iOS native rebuild required: Yes/No
- Android native rebuild required: Yes/No

If Firebase deployment is required, provide complete Cloud Shell commands.

If Capacitor/mobile steps are required, separate repo commands from macOS/Xcode-only and Android Studio/SDK commands.
