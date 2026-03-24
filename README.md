# FitMacros

FitMacros is a React + Vite + Firebase nutrition and macro tracking application.

The app is currently in a **UI/UX refinement and cleanup phase**. Core functionality is already working well, and current development is focused on improving consistency, maintainability, and minor UX issues without destabilizing the working product.

## Current project direction

The current objective is to improve the application in a structured, low-risk way by focusing on:

- shared and reusable screen layout patterns
- consistent spacing and top-level screen structure
- cleaner code organization
- reduced unnecessary file fragmentation
- better grouping of related UI and logic
- small UX fixes and refinements
- preserving working functionality while improving maintainability

## Current implementation rules

- preserve the current architecture unless a change is clearly necessary
- avoid breaking existing functionality
- prefer incremental and safe refactors over broad rewrites
- improve consistency instead of introducing per-screen variation
- when updating files, always return the full updated file
- treat the latest approved repository state as the single source of truth

## Current UI/UX revamp status

### Phase 0 — Documentation Reset and Direction Alignment

Status: COMPLETE

Goal:

- remove the previous hardening-program framing
- align the repository with the current UI/UX-focused direction
- establish the new phased implementation plan

Completed:

- repository direction reset to UI/UX revamp and cleanup
- new working plan established
- current focus clarified as UI/UX consistency and minor fixes
- supporting UI/UX tracking docs added to the repo

---

### Phase 1 — Shared Layout Foundation

Status: MOSTLY COMPLETE

Goal:

- create a shared, reusable layout system across screens
- eliminate repeated per-screen wrapper/sticky layout patterns
- standardize top spacing and vertical rhythm

Completed so far:

- AppShell implemented with shared TopNav and BottomNav
- shared screen layout primitives introduced in `src/components/layout/screenLayout.js`
- migrated screens:
  - Today / Dashboard
  - History
  - Quick Log
  - Insights
  - More
  - Notifications
  - Premium

Remaining:

- consolidate overlapping layout helper files
- finish migrating higher-risk screens still using local structure
- resolve the long-term role of `ScreenHeader.jsx`

---

### Phase 2 — Completed Screen Migration

Status: IN PROGRESS

Goal:

- migrate already-built screens onto the shared layout foundation

Completed scope:

- Today / Dashboard
- History
- Quick Log
- Insights
- More
- Notifications
- Premium

Remaining scope:

- Profile
- Food Library / Meals
- Projection Simulator
- any additional standalone screens that should adopt the same contract

Expected outcome:

- consistent top spacing
- consistent section spacing
- reusable screen scaffolding
- less duplicated layout code inside screen files

---

### Phase 3 — Structure Cleanup and Component Grouping

Status: STARTED (NOT SYSTEMATIC)

Goal:

- reduce unnecessary file fragmentation
- group related logic and UI more coherently
- keep useful architectural separation while removing messy over-splitting

Expected focus:

- merge files only where cohesion improves
- keep domain/store/lib separations where they are useful
- simplify repeated local scaffolding patterns
- remove duplicate layout helpers only after usage is fully confirmed

---

### Phase 4 — Minor UX Fixes and Consistency Adjustments

Status: IN PROGRESS

Goal:

- address small UI/UX issues after the shared layout system is stable

Expected focus:

- sticky region behavior
- control ordering consistency
- small screen-specific UX fixes
- alignment, spacing, and interaction polish
- form standardization across screens

---

### Phase 5 — Feature-Specific Refinement

Status: NOT STARTED

Goal:

- revisit heavier areas only after the shared foundation is stable

Expected focus:

- insights screen cleanup
- chart/analytics presentation refinements
- remaining screen consistency improvements

## Current active phase

**Phase 2 — Completed Screen Migration**

This is the current working phase and should be treated as the next primary implementation area unless the actual repository state shows otherwise.

## Repository guidance

The repository should now be treated as a working product under UI/UX refinement, not a broad hardening program.

Any future assistant working on this codebase should:

- inspect the actual repository first
- verify what is already implemented
- determine what phase the project is truly in based on the code
- continue from the actual current state rather than assumptions

## Related docs

- `docs/ui-ux-revamp-plan.md`
- `docs/ui-ux-change-log.md`
- `docs/ui-ux-qa-checklist.md`

// FILE: /README.md
