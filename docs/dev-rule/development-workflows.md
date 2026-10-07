# fitmacros development workflows

There are exactly **two normal development workflows**. Read `engineering-constitution.md` first.

## Workflow A — ChatGPT Direct GitHub

Use `.agents/skills/github-direct-main-delivery/SKILL.md`.

Pin live `main`, build one detached candidate, validate it, compare scope, re-read `main` for concurrency, non-force fast-forward once, and verify the published SHA.

Do not mutate `main` file-by-file or force/rewrite concurrent history.

## Workflow B — Codex Local GitHub-Connected Repo

Use `.agents/skills/github-connected-local-delivery/SKILL.md`.

Inspect branch/working tree/local HEAD/live `origin/main`, preserve valid local work, implement and validate in the real checkout, inspect the full diff, create one coherent commit, fetch/recheck remote concurrency, use a normal non-force push, and verify the published SHA.

Do not use destructive reset/clean, force-push, or automatic history rewriting to make local state match the remote.

## Execution environments are not workflows

Xcode, Android Studio, physical devices, browser/PWA testing, Firebase Cloud Shell, Vercel, EAS, App Store Connect, Play Console, RevenueCat, and provider consoles may be used inside Workflow A or B. They do not create additional development workflows.

## Exceptional and legacy utilities

Repository ZIP packaging, recovery archives, StackBlitz, and similar utilities are not normal coding workflows. The former repository-local StackBlitz sync and ZIP-packaging scripts were retired after dependency/deadness review; they must not be restored as synchronization mechanics or source-of-truth authority.

Use `.agents/skills/fitmacros-repository-delivery/SKILL.md` only for explicitly requested exceptional packaging, recovery, cleanup, or handoff, and keep those operations non-destructive.
