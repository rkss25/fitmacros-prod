# FitMacros — Session CHANGELOG

---

## Session: Safe chunk optimization pass
**Date:** 2026-04-01
**Phase:** Post-G3 cleanup

### What changed
- Refined `vite.config.js` manual chunking to split the largest vendor bundle into smaller, stable chunks:
  - `firebase-vendor`
  - `charts-vendor`
  - `react-vendor`
  - `icons-vendor`
  - `state-vendor`
  - remaining `vendor`

### Why
The build was succeeding, but Vite still reported an oversized vendor chunk. This pass reduces that risk without changing runtime behavior or screen logic.

### Safety
- No UI changes
- No routing changes
- No store changes
- No analytics changes
- Build-only bundling refinement

### Validation
- Production build completed successfully after the chunk split
- SEO validation still passed


---

## Session: G4 Step 2A public-content cache integration
**Date:** 2026-04-01
**Phase:** G4 Step 2A
**Items completed:**
- Added `src/features/public/publicContentRuntime.js` as the first safe adoption of the shared cache runtime
- Added `src/features/public/publicContentRuntime.test.js`
- Routed public info-page resolution, public footer link resolution, and bundled public content screens through the shared public-content runtime
- Kept auth, onboarding, premium, billing, and protected-route logic fully uncached

### Scope
- no UI changes
- no routing changes
- no store changes
- no service worker
- safe public-content cache adoption only
