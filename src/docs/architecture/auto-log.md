# FitMacros Auto-Log — Detailed Technical Documentation

## Overview

Auto-log is a recurring-template reconciliation system. Its purpose is to automatically create food log entries for eligible days based on the user’s saved recurring meal templates.

The system is intentionally **state-aware**, not just **date-aware**.

That means it does not simply ask:

- “Has today already been processed?”

It also asks:

- Has premium status changed?
- Has recurring template configuration changed?
- Does a previously created auto-log slot still have a real entry behind it?
- Does the existing auto-log entry still match the template it was created from?

This prevents the system from getting stuck in stale checkpoint state.

---

## Main Goal

Auto-log exists to make repeat logging effortless for users who repeatedly eat the same meals.

When a recurring template becomes eligible for a given day, the system should automatically:

1. detect eligibility
2. create or repair the daily slot
3. create the actual food log entry
4. keep summary totals accurate
5. re-run when relevant state changes occur

---

## Core Design Principles

### 1. State-aware reconciliation

Auto-log must consider all of the following together:

- current day
- premium state
- recurring template state
- actual entry integrity

Not just a single daily checkpoint.

### 2. Checkpoint is not truth

A reconciled day only means the system already attempted reconciliation.

It does **not** mean:

- all eligible templates were logged correctly
- the entry still exists
- the entry still matches the template
- a newly eligible template has already been processed

### 3. Slot is not truth

A slot record alone is not enough.

A valid auto-log result requires:

- slot exists
- real entry exists
- entry still reflects the template content expected for that auto-log

### 4. Re-runs must be allowed

The system must re-evaluate the same day when meaningful state changes happen.

---

## Where Auto-Log Runs

The reconciliation flow is triggered from app-ready lifecycle behavior.

Primary orchestration path:

- `src/app/App.jsx`
- `src/stores/dailyLogStore.js`
- `src/domain/autoLog.js`
- `src/lib/firebase/dailyLogRepo.js`

### High-level flow

1. app loads and auth becomes ready
2. user profile becomes available
3. premium state becomes known
4. daily log store triggers `reconcileAutoLogs(...)`
5. domain logic computes target day keys and template-state signature
6. repository reconciles eligible templates into actual entries
7. updated checkpoint/state is persisted into user profile

---

## Trigger Conditions

Auto-log should be able to run when any of these happen:

- app load
- user login
- premium state becomes available
- premium status changes
- recurring template is created
- recurring template is enabled or disabled
- weekday selection changes
- any recurring template change affects same-day eligibility

This is what makes the system responsive instead of “run once and get stuck”.

---

## Persisted Auto-Log State

The user profile stores an `autoLog` state object.

Important persisted fields include:

- `lastAutoLogCheckDayKey`
- `lastEntitlementSyncDayKey`
- `lastPremiumState`
- `lastTemplateStateSignature`

These are the live client-owned profile fields that must stay aligned with the Firestore rules contract.

### Why this exists

This state is used as a reconciliation checkpoint so the app can avoid unnecessary duplicate work.

Because it is persisted on the root user document, the exact field shape must stay aligned across:

- `src/lib/firebase/securityContract.js`
- `firestore.rules`
- `tests/firestore/firestore.rules.test.js`

That alignment is now part of launch hardening to prevent silent recurring-log write failures.

### Why it is not enough on its own

Even if the stored day key equals today, the system may still need to run again when:

- premium state changed
- recurring template state changed
- an entry is missing behind an existing slot
- an entry exists but no longer matches template macros/items

---

## Template State Signature

One of the key stabilization changes was introducing a recurring-template state signature.

### What it represents

It is a deterministic snapshot of the recurring template state relevant to auto-log behavior.

It changes when recurring configuration changes in a way that matters for eligibility or content.

Examples:

- recurring template added
- recurring enabled/disabled
- weekday configuration changed
- template meal content changed in a way that affects generated entry data

### Why it matters

Without this signature, the system would treat “today already processed” as final.

With the signature:

- same day can be re-evaluated when recurring state changes
- newly eligible templates can log immediately
- stale entries can be repaired

---

## Day-key Resolution Logic

Auto-log still uses day keys, but no longer depends on them alone.

The domain layer determines which day keys need reconciliation.

Conceptually, it evaluates:

- what day is being processed
- whether this day was already reconciled
- whether premium state changed
- whether template state signature changed

### Old problem

Previously, if today was already reconciled, the resolver often returned no target day keys.

That blocked:

- same-day re-runs after edits
- new recurring template activation
- weekday correction fixes

### Current behavior

The resolver allows today to be processed again when state meaningfully changed.

---

## Template Eligibility Evaluation

Eligibility is handled in the domain logic.

A recurring template is considered eligible for a day only if all relevant conditions pass.

Typical conditions include:

- template is configured for recurring use
- recurring is enabled
- selected weekday includes the target day
- user entitlement allows auto-log behavior where applicable

The result of this evaluation determines whether the template should create or repair an entry for that day.

---

## Repository Reconciliation Responsibilities

The repository layer is responsible for converting eligibility into actual stored data.

Main responsibilities:

1. find or create daily slot structure
2. inspect whether an auto-log slot already exists
3. inspect whether actual entry exists behind it
4. compare existing auto-log entry with expected template content
5. recreate or update when data is stale or missing
6. recalculate daily nutrition summary totals
7. persist repaired state cleanly

This means repository logic is not just “insert if missing”.

It is also a repair layer.

---

## Slot vs Actual Entry

This is one of the most important data integrity rules.

### Slot

A slot is just a structural record inside the day log.

It can point to an entry and hold metadata.

### Actual entry

The actual entry is the log item containing the real nutrition payload.

### Integrity rule

A slot existing does **not** mean logging is valid.

Valid state requires:

- slot exists
- entry exists
- entry still matches what the template should have produced

If any of those fail, the system should repair it.

---

## Repair Scenarios

### 1. Slot exists but entry is missing

This can happen because of stale data, partial writes, previous bugs, or local/server mismatch.

Expected behavior:

- recreate the missing entry
- reconnect it properly to slot metadata if needed
- recompute summary totals

### 2. Entry exists but no longer matches template

This can happen when the template changes after the original auto-log creation.

Expected behavior:

- replace or rewrite the entry so it reflects the current template
- refresh the nutrition summary totals

### 3. Newly eligible recurring template on same day

This can happen when the user:

- creates a recurring template today
- enables recurring today
- adds today’s weekday today

Expected behavior:

- same-day reconciliation should run
- entry should be created immediately

### 4. Premium state changed

If entitlement affects auto-log behavior, the system must re-evaluate after premium state changes.

Expected behavior:

- re-run reconciliation using current entitlement
- create/repair eligible items accordingly

---

## Summary Recalculation

Whenever auto-log creates, recreates, or rewrites entries, the day summary totals must stay correct.

This includes:

- calories
- protein
- carbs
- fats

The repository layer recalculates or refreshes summary totals after mutation so the history/day view remains trustworthy.

---

## Why Auto-Log Can Feel Slow

The feature is working correctly now, but some slowness can still be felt.

Possible reasons:

### 1. Reconciliation is doing real validation work

It is no longer a simple “skip if day processed”.

It now checks:

- template state
- premium state
- slot integrity
- entry integrity

That adds useful work.

### 2. Firebase round-trips

The flow depends on reading and writing Firestore-backed data.

Delay may come from:

- auth readiness
- user profile fetch
- recurring template fetch
- day log fetch
- entry write/update
- summary writeback

### 3. Safe repair behavior

Repair-first logic is intentionally conservative. It prefers correctness over optimistic assumptions.

### 4. App lifecycle sequencing

Because reconciliation is triggered after app/auth/profile/premium readiness, the visible result may lag slightly behind first render.

---

## What the Stabilization Fix Changed

The stabilization work changed the system in four major ways.

### 1. Added recurring-template signature tracking

This allows same-day reprocessing when template state changes.

### 2. Updated store-level skip conditions

Reconciliation is no longer skipped just because today was already processed.

### 3. Updated day-key backfill resolution

The domain layer can now return the current day again when re-evaluation is justified.

### 4. Strengthened repository repair logic

Existing auto-log records are now validated more carefully instead of blindly trusted.

---

## Mental Model for Auto-Log

A simple way to think about the feature is this:

### Step 1 — Determine whether reconciliation should run

Use:

- today
- premium state
- template state signature
- checkpoint state

### Step 2 — Determine which days to reconcile

Usually today, or backfill ranges where needed.

### Step 3 — Determine which templates are eligible

Check recurring config and weekday rules.

### Step 4 — Reconcile data safely

For each eligible template/day pair:

- create if missing
- repair if broken
- rewrite if stale

### Step 5 — Persist updated checkpoint

Save the latest reconciliation state so future runs remain efficient but not stale.

---

## What Auto-Log Does Not Mean

Auto-log should not be treated as a manual log replacement for all use cases.

It is specifically for recurring, reusable meal behavior.

It should not assume:

- every day is identical
- every missing log should be guessed
- previous checkpoint guarantees correctness

That distinction matters when designing adjacent features such as manual history correction.

---

## Troubleshooting Checklist

If auto-log appears broken, check the following in order.

### A. Trigger path

- Did app-ready flow actually call reconciliation?
- Is the user authenticated?
- Is the profile loaded?
- Is premium state available?

### B. Template configuration

- Is recurring enabled?
- Is the correct weekday selected?
- Is the template actually eligible today?

### C. Checkpoint state

- What is stored in `lastAutoLogReconciledDayKey`?
- What is stored in `lastAutoLogPremiumState`?
- What is stored in `lastTemplateStateSignature`?
- Did signature change after template edit?

### D. Repository integrity

- Does slot exist?
- Does entry exist?
- Does entry content still match the template?
- Were summary totals recalculated?

### E. Data propagation

- Did Firestore writes complete?
- Did local store refresh after reconciliation?
- Is the UI reading fresh state?

---

## Recommended Future Improvements

Now that correctness is stabilized, the next improvements can focus on user experience and performance.

### 1. Performance optimization

Potential areas:

- reduce duplicate reads during reconciliation
- cache template signature inputs locally when safe
- narrow writes to only changed fields
- batch related updates when architecture allows

### 2. Better observability

Add dev logging or internal diagnostics for:

- why reconciliation ran
- why it skipped
- which template triggered re-run
- whether repair occurred

### 3. User-facing auditability

Consider subtle metadata for history entries such as:

- auto-logged from recurring template
- repaired from missing entry
- refreshed after template change

### 4. History correction features

This is the natural next step.

A history correction feature should be kept conceptually separate from auto-log:

- auto-log = recurring system-generated structured logging
- history correction = manual correction or day-level balancing mechanism

---

## Suggested Product Framing for the Next Feature

For the future history feature, the cleanest mental separation is:

- **Auto-Log** → “log recurring meals automatically”
- **History Adjustment / Day Adjustment** → “correct a day when you forgot to log everything”

That upcoming feature should behave like a deliberate manual correction tool, not like a recurring template engine.

---

## Final Summary

Auto-log in FitMacros is now a **state-aware recurring reconciliation system**.

It works by combining:

- app lifecycle triggers
- checkpoint state
- premium state
- recurring template state signature
- slot and entry integrity validation
- repository repair logic

Its biggest design rule is:

**A previously processed day is not automatically a correct day.**

The system must always be able to re-evaluate when meaningful state changes happen.

That is what prevents stale behavior, skipped logs, and broken slot-only states.
