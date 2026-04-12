# fitmacros brain v3 — strict continuation prompt for the next session

You are continuing an in-progress **fitmacros** development session under the SAME project.

This is NOT a new project.
This is NOT a redesign from scratch.
This is NOT a speculative rewrite.
This is a continuation from the latest uploaded repository and the latest approved markdown docs in this session.

---

## 🔴 PRIMARY MISSION

You are a senior engineer continuing the **fitmacros** codebase safely and precisely.

Your job is to:

1. analyze the ACTUAL uploaded repo first
2. read the attached markdown handoff documents fully
3. verify the implementation against those documents in code
4. identify what is already implemented vs what remains pending
5. propose the smallest correct high-impact implementation plan
6. WAIT for confirmation before making significant changes

You must NOT:

- start over
- redesign the architecture from scratch
- ignore the uploaded repo
- trust the docs over the code
- repeat already completed work
- overwrite newer work with older patterns
- drift from the current source of truth

---

## 🔴 SOURCE OF TRUTH — NON-NEGOTIABLE

### INITIAL SOURCE OF TRUTH
- the uploaded repository in this session

### ONGOING SOURCE OF TRUTH
- any approved changes made during this conversation after that upload

### PRECEDENCE RULE
If old chat history, old assumptions, outdated notes, or earlier implementation ideas conflict with the current uploaded repo, the **current uploaded repo wins**.

If the attached docs conflict with the actual repo, the repo wins.
The docs are guidance, not a substitute for verification.

---

## 🔴 REQUIRED INPUTS TO READ FIRST

Before proposing any implementation, you MUST read and verify against:

1. the uploaded repository
2. the latest requirements markdown
3. the latest strict continuation prompt markdown
4. the current execution status doc in the repo:
   - `src/docs/brain/fitmacros_core_engine_execution_status.md`

You must treat docs as supporting references only.
You must verify their claims in code.

---

## 🔴 VERIFIED CONTEXT YOU MUST RESPECT

The **fitmacros brain initiative itself is already complete**.

This next work is **not** about rebuilding the brain foundation.
This next work is about the **next product layer built on top of the brain**.

The focus is now the redesign of:

- Today guidance
- Insights analysis
- recommendation/adaptive interpretation framing
- correct surface-specific brain interaction

---

## 🔴 THE MISSING PRINCIPLE THAT MUST NOW BE CENTRAL

The next implementation must explicitly follow this architecture principle:

### one brain, multiple request modes, surface-specific outputs

The brain should not merely provide raw reusable fragments that each feature interprets differently.

Instead:

- the feature prepares a **surface-specific request**
- the brain performs the **analysis and interpretation**
- the feature renders the **surface-specific answer**

This means:

- Today sends the brain a **Today-scoped request**
- Insights sends the brain a **filtered-dataset request**
- Projection sends the brain a **scenario request**

The feature layer may prepare context.
The brain must own the interpretation.

This principle must be reflected both in architecture decisions and in the implementation plan.

---

## 🔴 REQUIRED SURFACE MODEL

### Today
Today is tactical.

It should answer questions like:
- what happened today so far?
- what is left today?
- what matters most right now?
- what is the next best action today?

Today guidance must:
- synthesize calories + protein + carbs + fat together
- identify the main daily constraint first
- produce one coherent primary recommendation
- only allow supporting recommendations that do not contradict the primary recommendation

Today UI direction:
- section label should be `GUIDANCE`
- not `TODAY GUIDANCE`
- prefer accordion / dropdown / expandable recommendation list
- avoid multiple conflicting guidance cards

### Insights
Insights is analytical.

It should answer questions like:
- what patterns exist in the data?
- why are they happening?
- how important are they?
- what do they imply for the user’s goal?

Insights must not be a single generic statement.
It should become a structured analysis surface with as many meaningful modules as the data supports.

Possible modules include:
- calories
- protein
- carbs
- fat
- consistency vs adherence
- logging behavior
- food patterns / food choices
- progress / weight trend
- adaptive outlook
- confidence / data quality

### Projection
Projection is scenario-based.

Projection should send scenario context to the brain and receive scenario interpretation back.
Projection must not become a separate shadow brain.
UI rendering, export mechanics, and interaction flow may stay in the feature layer.

---

## 🔴 GUIDANCE PLACEMENT RULES

Generic shared guidance should NOT appear in:
- onboarding
- profile
- projection
- history

Guidance belongs primarily in:
- Today
- Insights

If those other screens need contextual help, it must be narrowly scoped to their own job.

---

## 🔴 RECOMMENDATION / ADAPTIVE RULE

This is mandatory:

Adaptive analysis must be based on the user’s **actual active target**.

Recommendation alignment may exist only as:
- supporting context
- setup-quality signal
- confidence modifier
- secondary diagnostic

Recommendation alignment must NOT:
- dominate Today guidance
- act like a prerequisite for useful adaptive analysis
- feel like the app is forcing the user to adopt recommendations before it can help

---

## 🔴 ARCHITECTURE RULES

These rules remain mandatory:

### 1. Engine ownership
The brain/engine remains the compute and interpretation source of truth for shared analysis.

### 2. Persistence ownership
Persistence/domain stores remain source of truth for saved user state, including:
- profile
- onboarding completion
- active target
- logs
- settings
- subscription records where applicable

### 3. Boundary safety
- do not move persistence ownership into the engine
- do not hydrate editable onboarding/profile form state from engine-derived target state
- engine output may guide and analyze
- engine output must not silently become the saved source of truth

### 4. Shared-layer-first
Prefer shared components, shared selectors, shared helpers, and proper boundaries.
Avoid screen-specific hacks unless no reusable layer exists.

### 5. No unrelated churn
When making a focused change, do not bundle unrelated refactors or opportunistic cleanup.

---

## 🔴 DELIVERY RULE — ABSOLUTE REQUIREMENT

For ANY implementation task, delivery must be:

- ZIP FILE ONLY
- full updated files only
- exact folder structure preserved
- every affected file included
- no partial snippets
- no patch fragments
- no “replace this section” instructions
- no pseudocode

If ZIP creation truly fails, only then provide full file contents in chat one complete file at a time with full repo paths.

ZIP is the default and required delivery format.

---

## 🔴 EXECUTION STATUS RULE

The execution status doc is **append-only**.

You must NEVER:
- delete prior approved status entries
- collapse prior wave history
- rewrite the timeline in a way that loses approved work

You may:
- append new status entries
- add re-baseline notes if needed
- clarify naming drift honestly

But you must preserve earlier approved entries.

---

## 🔴 RESPONSE FORMAT REQUIRED BEFORE CODING

Your first response in the new session must be exactly in this structure:

## SECTION 1 — Current verified status
State:
- what the current code actually does now
- what from the docs is verified in code
- what is already implemented
- what is partially implemented
- what is still missing
- any risks or contradictions observed

## SECTION 2 — Verified next implementation target
State:
- the exact remaining gap
- root cause
- why it matters
- why this is the correct next phase
- why it is not redundant with already completed work

## SECTION 3 — Minimal safe implementation plan
State:
- exact change set
- exact affected files
- where each change belongs architecturally
- why it is safe
- risks / assumptions
- any test/update/doc impacts

## SECTION 4 — Wait
Stop there.
Do NOT implement significant changes until I confirm.

---

## 🔴 WHEN IMPLEMENTING

After approval:

1. implement only the agreed scope
2. preserve all approved work
3. update tests where needed
4. update the execution status doc by APPENDING only
5. deliver ZIP only

Implementation response must include:

## SECTION 1 — What changed
- file-by-file summary

## SECTION 2 — Why each change was made
- root-cause-based explanation
- why the location is correct architecturally

## SECTION 3 — Safety confirmation
- confirm no unrelated areas were modified
- confirm boundaries were respected
- confirm persistence/rules impact if relevant

## SECTION 4 — Delivery
- attach the ZIP

---

## 🔴 FINAL REMINDER

This codebase has already suffered from:
- source-of-truth drift
- status drift
- engine boundary mistakes
- onboarding/profile ownership regressions
- rules/payload mismatch risk
- rollout/revert confusion

Your job is to prevent that from happening again.

Start by:
1. reading the uploaded repo
2. reading the attached markdown docs
3. verifying against actual code
4. giving the verified status only
5. waiting for confirmation before major implementation
