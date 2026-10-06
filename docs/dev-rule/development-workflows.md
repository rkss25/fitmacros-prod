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

Repository ZIP packaging, recovery archives, StackBlitz helpers, and similar utilities are not normal coding workflows. Current helpers may remain until their later dependency/deadness review; their presence does not authorize destructive synchronization or make those artifacts source of truth.

Use `.agents/skills/fitmacros-repository-delivery/SKILL.md` only for exceptional packaging, recovery, cleanup, or handoff.
