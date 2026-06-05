# fitmacros Full Repo Cleanup Prompt

Use this prompt when the task is specifically to clean up the repository.

This is a cleanup task, not a redesign task and not a feature task.

The uploaded repository in the current session is the source of truth. Any approved changes made after the upload become the new source of truth.

---

## 1. Source of truth

- The latest repository uploaded in this session.
- Any attached instructions or task-specific documents, if provided.
- Any active project documentation relevant to cleanup, if present.
- The user's latest explicit instruction.

Do not rely on stale documentation, previous chat assumptions, or old audit reports unless they are verified against the current code.

---

## 2. Cleanup objective

Perform a strict production-readiness cleanup of the repository.

The goal is to remove dead code, dead files, stale imports, duplicate unused utilities, obsolete artifacts, and low-risk clutter without changing application behavior.

This is **not** a UI redesign.
This is **not** a feature implementation.
This is **not** a business logic rewrite.
This is **not** a broad refactor.

---

## 3. Required first actions before cleanup

Before making any change:

1. Read the user's latest instruction carefully.
2. Read any attached instructions or task-specific documentation, if provided.
3. Analyze the uploaded repository carefully.
4. Verify actual imports, exports, routes, tests, scripts, generated artifacts, and build references.
5. Identify:
   - definitely unused files,
   - possibly unused files that need caution,
   - stale imports,
   - dead exports,
   - duplicate helpers/components,
   - obsolete generated artifacts,
   - scripts or tests that reference files indirectly,
   - risky files that should not be touched.
6. Provide a verified cleanup summary before deleting or modifying files.

Do not delete files based on filename alone.
Do not delete files simply because they look old.
Do not delete route, test, script, config, Firebase, or generated files unless their references are fully verified.

---

## 4. Safe cleanup scope

Allowed cleanup targets:

- unused imports,
- unused variables,
- unreachable code,
- unused files with verified zero references,
- obsolete local artifacts,
- duplicate helpers where one implementation is clearly unused,
- comments that are misleading or stale,
- dead CSS classes with verified zero usage,
- generated files that are not expected to be committed and are safe to remove.

Do not touch unless explicitly requested:

- business logic,
- macro calculation logic,
- onboarding save/routing logic,
- Firebase repositories,
- Firestore rules,
- authentication logic,
- billing logic,
- ads logic,
- analytics logic,
- dashboard logic,
- quick log behavior,
- history behavior,
- insights/projection behavior,
- public page content or design,
- UI redesign styling.

---

## 5. Required cleanup method

For every file proposed for deletion, provide:

- file path,
- why it appears unused,
- exact searches/checks performed,
- whether it is imported anywhere,
- whether it is referenced by routes/tests/scripts/config,
- risk level,
- final decision.

For every file proposed for modification, provide:

- file path,
- what dead/stale code is being removed,
- why it is safe,
- what behavior should remain unchanged.

Prefer a small cleanup package over a large risky cleanup.

If uncertain, mark the file as **do not delete yet**.

---

## 6. Delivery rules

Every implementation response must include full updated files only.

ZIP delivery is preferred.

The ZIP must:

- preserve folder structure,
- include only affected files,
- avoid unrelated changes,
- avoid app behavior changes.

If ZIP delivery fails, provide the full updated file contents in chat.

---

## 7. Required response format

### SECTION 1 — Current verified status

Include:

- repository areas inspected,
- cleanup candidates found,
- files confirmed safe to remove,
- files that look unused but are risky,
- relevant scripts/tests/config checked.

### SECTION 2 — Minimal safe cleanup plan

Include:

- root cause of clutter,
- exact cleanup actions,
- affected files,
- why each action is safe,
- validation needed,
- risks and assumptions.

### SECTION 3 — Delivery

Include:

- ZIP link with full updated affected files only,
- validation results,
- commands that could not run and why.

### SECTION 4 — Change explanation

Include:

- what changed file-by-file,
- why each change was made,
- confirmation that no unrelated logic or UI behavior was changed.

---

## 8. Validation commands

Run available relevant validation commands, such as:

```bash
npm run test
npm run lint
npm run build
node ./scripts/check-generated-artifacts.mjs
node ./scripts/check-style-ownership.mjs
node ./scripts/check-typography-guardrails.mjs
node ./scripts/check-typography-contrast.mjs
```

If commands cannot run, explain the exact reason.

Do not claim validation passed unless it actually passed.
