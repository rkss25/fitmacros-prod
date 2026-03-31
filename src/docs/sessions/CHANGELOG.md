# FitMacros — Session CHANGELOG

---

## Session: G5 public growth back-button hotfix
**Date:** 2026-04-01
**Phase:** G5 follow-up hotfix

### What changed
- Restored `src/components/layout/PublicChrome.jsx` to the current repo-safe implementation style
- Added the existing `PublicBackButton` to the header for authenticated users on `/features` and `/pricing`
- Kept the standard utility-row back button for the rest of the public pages
- Avoided introducing new router/auth imports or alternate button implementations

### Why
The prior patch replaced `PublicChrome.jsx` with an incompatible implementation and broke module resolution.
The intended UX was only to give logged-in users the same familiar Back button on growth pages.

### Scope
- `src/components/layout/PublicChrome.jsx`
- no UI redesign
- no routing change
- no analytics change
- no store logic change
