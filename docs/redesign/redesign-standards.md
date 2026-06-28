# fitmacros redesign standards

Updated: 2026-06-28

## Source of truth

The codebase is the source of truth. These standards guide future UI work but do not override verified implementation.

## Shared-first rule

Prefer shared owners for reusable UI behavior:

- shared components
- shared CSS modules
- shared tokens/custom properties
- shared route/layout helpers
- shared composer/camera primitives

Avoid screen-specific hacks unless the behavior truly belongs to only one screen.

## Visual consistency

Use existing app tokens and primitives for:

- surfaces and cards
- borders and shadows
- typography scale
- accent color
- icon-button treatment
- inputs and focus states
- loaders and progress states
- empty states
- toast/feedback surfaces

## Mobile and PWA constraints

- top/bottom app shells must remain stable
- composers and overlays must preserve safe-area and internal-scroll behavior
- installed PWA routing must stay app-first for guest marketing routes
- public browser marketing routes must remain available

## Do not change casually

- Firebase rules, Functions, Storage rules, or indexes
- auth and billing flows
- scanner/camera provider behavior
- food logging and template business logic
- onboarding calculations
- simulator/projection math

## Documentation rule

Update this doc only for durable standards. Session-specific notes belong in the compact changelog, not in new one-off documents.
