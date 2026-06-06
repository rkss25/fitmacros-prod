# M-PWA-06 — Shared Overlay and Sheet Behavior Contract

Date: 2026-06-06

## Purpose

M-PWA-06 defines the shared overlay and sheet behavior contract for fitmacros mobile/PWA work. This phase is intentionally small: it documents ownership, adds validation, and moves repeated scroll-lock behavior into a shared hook without redesigning overlays or changing feature business logic.

## Verified overlay inventory

| Surface | Current primitive | Notes |
| --- | --- | --- |
| Quick Log composer | `BottomComposer` → `SheetOverlay` | Shared bottom-sheet composer with drag, internal scroll, keyboard/focus protection, safe-area padding, and body scroll lock. |
| Meals composer | `BottomComposer` → `SheetOverlay` | Uses the same shared composer behavior as Quick Log. |
| Profile edit composer | `BottomComposer` → `SheetOverlay` | Uses the same shared composer behavior. |
| Custom range modal | `DialogOverlay` | Anchored modal; keeps local positioning but uses shared dialog portal/backdrop behavior. |
| More menu | `DialogOverlay` | Side panel with local drag/scroll behavior; shared portal/backdrop/escape behavior. |
| Premium prompt | `DialogOverlay` | Centered dialog; shared focus trap and scroll lock. |
| Projection report overlay | `DialogOverlay` | Large draggable report sheet; keeps feature-specific layout while using shared portal/backdrop/scroll lock. |
| Cookie preferences | `ConsentPreferencesSheet` | Existing sheet-like surface; should be audited before any future migration into shared primitives. |

## Shared contract

### Ownership rules

- `DialogOverlay` owns shared portal, backdrop, close-on-backdrop, close-on-escape, optional focus trap, and optional scroll lock behavior.
- `SheetOverlay` remains the sheet alias over `DialogOverlay` so sheet surfaces can move through one shared path without a new notification or overlay family.
- `BottomComposer` owns the approved mobile composer contract: bottom-sheet presentation, drag-to-resize/close, internal scrolling, focused-field visibility, stable viewport height, root open-state attribute, and safe-area padding.
- `useOverlayScrollLock` owns shared body/root scroll locking for overlays and sheets.
- Feature overlays may own feature-specific content, sizing, local drag behavior, and local layout only when that behavior is not reusable.

### Mobile/PWA behavior rules

- No screen-specific PWA safe-area hacks.
- No feature screen should invent a new overlay stack or notification surface when `DialogOverlay`, `SheetOverlay`, or `BottomComposer` can provide the shared behavior.
- Blocking overlays should either use `lockBodyScroll` through `DialogOverlay` or use `BottomComposer`, which locks scroll automatically.
- Body scroll lock must prevent body scroll, touch scroll leakage, and root overscroll rubber-banding.
- Nested overlays must not unlock body/root scroll until every active overlay has closed.
- Bottom-sheet composer content must scroll internally; the page behind it must not scroll.
- Mobile composer fields must remain visible when the keyboard changes the visual viewport.
- Toasts remain in the global toast layer and must stay above composer/overlay surfaces only when the authenticated app shell is entered.

### Accessibility rules

- Dialog-like overlays should provide an accessible name through `ariaLabel`, `ariaLabelledBy`, or panel-level labeling.
- Focus trap is required when the surface is modal and blocks interaction with the page behind it.
- Escape and backdrop close behavior should remain configurable because not every overlay has the same product contract.
- Close buttons and drag handles need labels when they are interactive controls.

## Implementation in this phase

M-PWA-06 introduced `useOverlayScrollLock` and connected it to both `DialogOverlay` and `BottomComposer`.

The hook is reference-counted so nested overlays cannot accidentally restore page scrolling while another overlay remains open. It locks:

- `document.body.style.overflow`
- `document.body.style.touchAction`
- `document.body.style.overscrollBehavior`
- `document.documentElement.style.overscrollBehavior`

This is a shared-layer fix because the behavior applies to every blocking overlay/sheet, not one screen.

## Validation

M-PWA-06 adds:

- `npm run overlay:validate`
- `scripts/validate-overlay-sheet-contract.mjs`
- `src/lib/hooks/useOverlayScrollLock.test.jsx`
- `src/components/ui/overlays/DialogOverlay.test.jsx`

`npm run mobile:validate` now includes the overlay contract validation.

## Deferred items

These are intentionally not implemented in M-PWA-06:

- broad overlay redesign;
- migrating every custom overlay to a new component;
- changing More menu side-panel product behavior;
- changing Projection report layout/math/content;
- changing composer business logic;
- changing toast design;
- adding Playwright/Lighthouse dependencies;
- changing package dependency versions.

Future overlay work should start from this contract and migrate only repeated behavior into shared primitives.
