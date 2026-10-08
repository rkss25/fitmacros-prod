---
name: github-direct-main-delivery
description: Workflow A for fitmacros. Safely deliver an approved repository change directly to GitHub main without a branch or PR. Build and validate one complete candidate commit off current main, recheck concurrency, then non-force fast-forward main exactly once.
---

# Workflow A — ChatGPT Direct GitHub

Read, in order:

1. `docs/dev-rule/engineering-constitution.md`
2. `../fitmacros-development-alignment/SKILL.md`
3. `../fitmacros-incremental-delivery/SKILL.md`

This is one of exactly two normal fitmacros development workflows. Use it when approved implementation is performed directly through GitHub and the user has not requested a branch, PR, or review-only handoff.

The safety property is simple: **never edit `main` incrementally**. Assemble and validate the entire delivery as detached Git objects first, then move `main` once.

## Non-negotiable rules

- Read the current `main` SHA before reading or editing files. That exact SHA is the delivery base.
- Read every affected file from that exact base SHA. Do not mix files from different refs.
- Complete the development-alignment ownership declaration before implementation.
- Do not create a branch or PR unless the user explicitly asks for one.
- Do not force-push, rebase, merge, reset, or rewrite published history.
- Do not update `main` file-by-file.
- One approved delivery should normally become one coherent commit on `main`.
- Do not create extra commits merely to trigger builds or CI.
- Never overwrite concurrent work. If `main` moves before publication, abort the publication step and rebuild from the new head.
- Source checks prove source state only. They do not prove runtime, deployment, Firebase, native, device, or store behavior.

## Transaction

### 1. Pin the base

Read the latest commit on `main` and record:

- repository
- branch
- base SHA
- base commit message

Treat this SHA as immutable for the entire candidate construction.

### 2. Verify scope and ownership

Before editing:

- restate the approved issues
- identify the canonical owner
- identify relevant consumers and duplicate/parallel paths
- identify the correct architectural layer
- identify files expected to change
- identify protected/unrelated areas that must not change
- identify consumer migration required by the shared-owner change

If the request is a small fix, keep it a small fix.

### 3. Read complete source files from the pinned SHA

Fetch the full current content of every file that will be changed.

If implementation discovers another dependency or owner, fetch that file from the same base SHA before modifying it.

Never use an older ZIP, stale local copy, previous candidate, handoff, or remembered implementation as the source file.

### 4. Build complete updated files off-branch

For each affected file:

1. start from the complete base-SHA version
2. apply the smallest approved change
3. preserve the realignment invariants
4. produce the complete updated file
5. create a Git blob for the complete file

For new files, create complete blobs.

For retired files, schedule an explicit tree deletion.

At this point `main` must still be untouched.

### 5. Validate candidate source before publication

Use focused checks appropriate to the change.

Prefer both positive and negative assertions:

- required new behavior/tokens/owners are present
- retired behavior/tokens/owners are absent
- canonical shared ownership is preserved
- relevant equivalent consumers migrated where required
- no duplicate implementation was introduced
- Preview isolation remains intact
- no approved behavior was rolled back
- no unexpected dependency or lockfile churn exists
- no generated/build output is being tracked
- validators/docs are updated when their authority changes

Run executable validators/tests when an execution environment is available and the checks are proportionate. If no execution environment is available, perform explicit source-level checks and report runtime validation as pending.

### 6. Build one complete candidate tree

Create a Git tree using the pinned base tree as the base and overlay:

- every updated blob
- every new file
- every intentional deletion

Do not include unrelated file changes.

### 7. Create one detached candidate commit

Create one commit with:

- the candidate tree
- the pinned base SHA as its only parent
- one concise commit message describing the approved delivery

This commit is a candidate only. Do not move `main` yet.

### 8. Verify the exact candidate commit

Compare candidate against the pinned base and verify:

- status is ahead
- ahead by exactly 1 commit for a normal delivery
- behind by 0
- changed-file list exactly matches the approved scope
- no unexpected files, deletions, dependency churn, or generated output
- candidate source checks pass against the candidate itself

If anything is wrong, create corrected blobs/tree/commit. Do not publish the bad candidate.

### 9. Re-read `main` immediately before publication

Read the current `main` SHA again.

If it still equals the pinned base SHA, continue.

If it changed:

- do not force-update
- do not merge/rebase the stale candidate
- treat the old candidate as abandoned
- inspect the new delta
- preserve newer valid work
- read the new `main`
- rebuild the delivery from the new source of truth
- re-run candidate verification

### 10. Fast-forward `main` exactly once

Update the `main` ref to the verified candidate SHA using a non-force update.

This is the only publication mutation.

### 11. Verify published state

After the ref update:

- re-read latest `main`
- confirm it points to the expected candidate SHA
- confirm the commit message
- report the published SHA as the new source of truth

## Failure handling

If blob creation, tree creation, candidate commit creation, validation, comparison, or documentation work fails before the ref update, `main` is still safe. Fix the candidate and retry.

If candidate commit creation succeeds but publication fails, do not force anything. Re-read `main` and diagnose before retrying.

If `main` moved concurrently, rebuild from the new head.

If a runtime/build check fails after publication, make the next corrective as a new coherent direct-to-main delivery. Do not rewrite the published commit.

## Build and deployment discipline

- The final `main` commit is the meaningful deployment/build trigger.
- Do not create build-only commits.
- Do not create a branch merely to obtain a build unless the user explicitly changes the workflow.
- Source validation before publication and runtime validation after deployment are separate evidence classes.
- Never describe source validation as runtime validation.

## Delivery report

After publication, report:

1. verified starting source-of-truth SHA
2. canonical owner/root cause
3. what changed and why
4. exact published `main` SHA and commit message
5. source-level validation performed
6. runtime/deployment validation still pending, if any
7. confirmation that unrelated areas were not modified
