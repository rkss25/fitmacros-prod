---
name: fitmacros-session-handoff
description: Produce a verified fitmacros continuation handoff for the next agent/session. Reconcile live repository state, preserve completed work and locked decisions, separate implementation from evidence/deferred items, and generate a ready-to-paste prompt that requires the next agent to read all mandatory skills before coding.
---

# fitmacros session handoff

Read `docs/dev-rule/engineering-constitution.md` and `../fitmacros-development-alignment/SKILL.md` first.

This skill owns **normal session-to-session continuity**.

It does not own ZIP packaging, archive/recovery delivery, or code implementation. Those remain separate responsibilities.

A handoff is verified context, not source-of-truth authority.

## 1. Verify before writing the handoff

Before generating a handoff, verify as much as the active environment allows:

- repository
- branch
- live/current SHA
- commit message
- whether local work exists, if using Workflow B
- latest relevant deployment ID/status, if deployment matters
- completed implementation in the current session
- active architecture/governance documents
- applicable repository skills
- unresolved implementation
- unresolved validation/evidence
- user-deferred work
- known risks/landmines
- exact next authorized phase/action

Do not write a handoff purely from chat memory when repository verification is available.

## 2. Reconcile concurrent/newer work

If live repository state differs from the last remembered/session SHA:

1. inspect the delta
2. determine whether it is valid newer work
3. preserve it
4. update the handoff to the newer source of truth
5. never instruct the next agent to roll it back merely to match the previous session narrative

The handoff must state the SHA it was verified against.

## 3. Separate status classes

Do not merge these categories:

### Completed implementation
Code/source work that is actually present in the verified repository.

### Completed validation
Checks actually executed and passed.

### Pending implementation
Work that still needs code/product changes.

### Pending validation/evidence
Implementation may already be complete; runtime/browser/device/provider evidence is still outstanding.

### Deferred by user
Intentionally postponed work that must not be treated as a defect.

### Known issue
A verified unresolved defect/risk.

This distinction prevents the next agent from “fixing” code merely because evidence is pending.

## 4. Preserve architecture and locked decisions

The handoff must summarize only decisions that materially affect continuation, including:

- current architecture/realignment invariants
- canonical owners established this session
- intentionally retired owners/paths that must not return
- Preview isolation rules
- protected product/business behavior
- locked visual/product decisions relevant to the next work
- explicit do-not-regress rules

Do not dump the entire chat transcript.

## 5. Mandatory skill instructions for the next agent

Every generated continuation prompt must require the next agent, before coding, to read:

1. root `AGENTS.md`
2. `docs/dev-rule/engineering-constitution.md`
3. `.agents/skills/fitmacros-development-alignment/SKILL.md`
4. task-specific skills routed by `AGENTS.md`
5. `.agents/skills/fitmacros-incremental-delivery/SKILL.md` if implementation is authorized
6. exactly one approved delivery workflow skill if publishing code

The prompt must state:

> The repository and mandatory skills are authoritative. This handoff provides continuation context only.

## 6. Mandatory next-agent source reconciliation

The generated prompt must instruct the next agent:

- verify live repository state before coding
- compare live SHA against the handoff SHA
- if equal, continue
- if live repository is newer, inspect the delta and preserve valid newer work
- do not force the repository back to the handoff SHA
- update the working understanding before implementation

## 7. Human-facing handoff output

First provide the user a concise human summary containing:

- verified current checkpoint
- what was completed
- what remains
- exact next recommended/authorized action
- important pending evidence

This section is for readability, not for replacing the continuation prompt.

## 8. Ready-to-paste continuation prompt

Then provide a complete continuation prompt with this structure:

### 1. CONTINUATION MODE

State that the next agent is continuing an existing fitmacros development session, not starting over.

### 2. SOURCE OF TRUTH

Include:

- repository
- branch
- handoff-verified SHA
- commit message
- latest relevant deployment/status when applicable
- rule for reconciling a newer live SHA

### 3. MANDATORY SKILLS TO READ

List the required governance and task-specific skills.

### 4. CURRENT ARCHITECTURE / REALIGNMENT

Summarize the permanent architectural rules that materially affect the next task.

### 5. WORK COMPLETED THIS SESSION

Summarize meaningful completed phases/changes in factual order.

For each major item, distinguish implementation from evidence when relevant.

### 6. CURRENT VERIFIED STATUS

State what the repository actually does now.

### 7. APPROVED / LOCKED DECISIONS

Include only decisions that must survive into the next session.

### 8. PENDING IMPLEMENTATION

List real unfinished implementation work only.

### 9. PENDING VALIDATION / EVIDENCE

List runtime/browser/PWA/native/provider/deployment evidence separately.

### 10. DEFERRED BY USER

Record intentionally postponed items that should not be “fixed” automatically.

### 11. DO-NOT-REGRESS RULES

Include concrete retired patterns/owners/behaviors that must not return.

### 12. PROTECTED AREAS

Record product/domain/platform/business areas that the next task must not change without authorization.

### 13. EXACT NEXT AUTHORIZED ACTION

Name the next phase/task specifically.

Do not end with vague language such as “continue development.”

### 14. FIRST ACTIONS FOR THE NEXT AGENT

Require the next agent to:

1. read mandatory skills
2. verify live source
3. inspect actual implementation
4. reconcile the handoff against current code
5. produce a verified status summary
6. identify canonical ownership/root cause
7. propose the minimal safe plan
8. only then implement if authorization already exists

## 9. Required handoff assertions

Every handoff must make these rules explicit:

- **Do not start coding from this prompt alone.**
- **Verify live repository state first.**
- **Do not roll back newer valid work.**
- **Search before creating.**
- **Declare canonical ownership before implementation.**
- **Follow Preview isolation and layer boundaries.**
- **Do not relabel pending evidence as passed or failed without execution.**
- **Follow exactly one approved delivery workflow.**

## 10. Handoff quality check

Before returning the handoff, confirm:

- SHA/state was verified
- newer concurrent work was reconciled
- skills are named explicitly
- completed vs pending vs deferred is separated
- exact next action is present
- no obsolete owner/workflow is presented as current
- no runtime/device claim exceeds actual evidence
- prompt is self-contained enough for a fresh agent without reproducing unnecessary chat history

The final line of the continuation prompt should state:

> Handoff verified against repository SHA: `<sha>`
