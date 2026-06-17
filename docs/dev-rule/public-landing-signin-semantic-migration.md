# Public Landing / Sign In Semantic Migration

**Date:** 2026-06-16  
**Scope:** Landing Page, Sign In Page, and shared semantic media color layer  
**Branding:** `fitmacros`

## Verified audit summary

The current Landing Page and Sign In Page visuals are treated as approved and locked. The issue found during audit was not the visual result; it was color ownership.

The Landing implementation had a mixed semantic state:

- Hero title, subtitle, background fallback, seams, pill, and shared CTA styling already used shared tokens.
- Hero photographic masks used hardcoded `rgba(0, 0, 0, ...)` values in later override blocks.
- Premium photographic masks used hardcoded `rgba(5, 7, 6, ...)` and `rgba(0, 0, 0, ...)` values.
- Premium final title/body treatment used hardcoded `#f4f7f5` and `rgba(244, 247, 245, 0.82)` values.
- Public page hero tag dot used a hardcoded positive green value.
- Sign In mostly consumed shared typography/surface tokens, but its warning notice used hardcoded fallback values even though the shared `--warning` token already exists.
- Google provider SVG path fills remain vendor-owned brand colors and were intentionally not migrated into app theme semantics.

## Semantic approach used

This migration preserves the approved visuals by moving the existing visual values into shared semantic tokens instead of remapping them to unrelated generic app tokens.

New shared tokens were added in `src/styles/tokens.css`:

- `--color-media-ink-rgb`
- `--color-media-depth-rgb`
- `--color-media-matte`
- `--color-media-matte-soft`
- `--color-on-media-rgb`
- `--color-on-media-title`
- `--color-on-media-body`
- `--color-status-active-dot`

These tokens are intentionally not Hero-specific or Premium-specific. They describe reusable visual roles for photographic/media-backed surfaces and compact status accents.

## What changed

- Hero and Premium mask colors now consume shared media/scrim tokens.
- Premium on-media title/body colors now consume shared on-media text tokens.
- Public page status dot now consumes a status token.
- Sign In warning notice now uses the existing shared `--warning` token directly instead of carrying local fallback colors.
- A root `.gitignore` was added for generated outputs and logs without ignoring `.env` files.

## What did not change

- No images were regenerated or replaced.
- No Landing layout, spacing, copy, CTA behavior, public chrome behavior, or navigation behavior was changed.
- No Sign In layout, provider order, Google sign-in behavior, Facebook placeholder behavior, or email placeholder behavior was changed.
- No authenticated app screens were changed.
- No Firebase rules, stores, billing, onboarding, simulator/engine, ads, analytics, food logging, or business logic was changed.

## Remaining semantic cleanup recommendation

The broader app token layer still contains many historical aliases and visual variants. This pass only cleaned the public Landing / Sign In color ownership needed by the audit. A later global token simplification should be handled separately and carefully because authenticated screens are locked and broader token consolidation can affect many screens at once.

## Final Phase 1 unused semantic cleanup

A final token inventory was run against the repository. This pass removed only color-related semantic variables that had no `var(--token-name)` usage in source code and were not part of the newly introduced media/scrim layer.

Removed categories:

- unused soft/border status color aliases
- unused meal icon color aliases
- unused legacy public/app/analysis/chart/form color aliases
- unused old helper/section/type color aliases
- unused warning/orange aliases that were not consumed by code

This cleanup intentionally avoided removing broad typography, spacing, sizing, radius, or motion aliases in this pass because those are outside the Landing/Sign In color-semantics scope and may require a larger authenticated-app regression review.

## Phase 2 Landing CSS structural hardening

The second phase kept the approved Landing Page visuals locked while reducing the amount of historical override layering in `src/styles/globals.css`.

Completed cleanup:

- moved the final Hero media mask values into the canonical Hero rules
- moved the final Hero mobile layout values into the canonical mobile Hero breakpoint
- moved the final Premium media background, mask, sizing, and copy alignment values into the canonical Premium rules
- moved the shared Landing CTA sizing rules into the main Landing section structure
- moved final responsive Workflow spacing into the matching canonical breakpoints
- removed superseded `PUBLIC-25`, `PUBLIC-27`, and `PUBLIC-36` override blocks after their final values were consolidated

What did not change:

- no Hero, Workflow, or Premium image files were changed
- no Landing copy, layout intent, CTA order, public navigation, mobile overlay behavior, or header hide/reveal behavior was changed
- no Sign In page behavior or provider logic was changed
- no authenticated screens, stores, Firebase, billing, simulator/engine, ads, analytics, or food logging behavior was changed

The purpose of this pass was maintainability only: the same approved values now live closer to the base component rules, which reduces future override confusion without introducing a redesign.

## Phase 3 Public/Auth shell alignment

The third phase kept the approved public visual system intact while tightening public shell semantics and applying the requested Landing CTA copy update.

Completed cleanup:

- changed the primary Landing CTA copy from `Start Tracking` to `Start Free` in the shared public content source and Landing fallback
- kept the final CTA copy aligned with the same `Start Free` language
- gave the Sign In shell a named accessible region tied to the existing `Sign in to continue` heading
- made the public mobile overlay expose its link list as a real `Mobile navigation` landmark instead of a generic container
- added targeted tests to protect the new CTA copy and Sign In shell landmark

What did not change:

- no Landing layout, Hero/Premium assets, section spacing, mask treatment, CTA order, or public chrome behavior was changed
- no Facebook, magic-link, Google provider, Firebase, store, or auth business logic was changed
- no authenticated screens, billing, simulator/engine, ads, analytics, or food logging behavior was changed

This pass is intentionally small: it improves shell/accessibility structure and copy consistency without starting the larger auth-provider implementation phase.


## Phase 3 verified shell cleanup follow-up

After the Phase 3 shell alignment pass, the shared Landing shell usage was re-checked against the actual code. Landing was already using the shared `PublicPageShell` through the public layout re-export, so no Landing shell migration was needed.

Verified cleanup completed:

- removed the unused `src/features/public/components/layout/PublicAuthShell.jsx` re-export because Sign In imports the shared auth shell directly from `src/components/layout/public/PublicAuthShell.jsx`
- removed the unused `publicHero` spacing branch from `PublicPageShell`
- removed the unused `.fm-public-page-shell--public-hero` CSS block

What stayed:

- the real shared `PublicPageShell` component
- the Landing imports that use the shared public shell through `src/features/public/components/layout/PublicPageShell.jsx`
- all used public layout re-exports
- the Phase 3 `Start Free` copy and accessibility updates


## Landing Premium headline polish

A deployment check found that the Premium headline wrapped as `See the full` / `picture.` on a full desktop viewport. The approved copy should read as a single line on desktop while preserving smaller-viewport wrapping.

Completed cleanup:

- added a Landing-local Premium copy-width layout variable
- widened the desktop Premium text lane so `See the full picture.` fits on one line
- kept the existing mobile treatment responsive by allowing the title to wrap again at the mobile breakpoint

What did not change:

- no Premium images, masks, semantic color tokens, copy, CTA behavior, public chrome behavior, or auth behavior was changed

## Landing on-media semantic alignment follow-up

A light-theme check showed that the Landing Hero was visually a media/on-image section but still consumed normal page text color roles. The Premium media band already consumed the shared on-media color roles, which made Premium remain readable while the Hero title and subtitle inherited light-theme text colors over a dark image.

Completed cleanup:

- added the shared `fm-on-media` semantic marker to the Landing Hero
- added the same `fm-on-media` marker to the Premium media band so both media-backed Landing sections opt into the same treatment
- moved Hero and Premium on-image text color ownership to shared `fm-on-media` selectors
- added `publicSecondary` media-safe styling inside `fm-on-media` surfaces through the shared Button CSS module
- removed duplicate Premium-only text color overrides so future media/on-image sections do not need one-off color semantics

Baseline audit reset:

- Landing and Sign In are the completed public baseline screens for the next public-page revamp work
- About, Features, and Pricing should be compared against Landing and Sign In rather than treated as baseline screens
- future About, Features, and Pricing work should reuse the shared public shell, shared public primitives, shared typography roles, and any approved media/on-image semantics from Landing/Sign In

What did not change:

- no Landing images, masks, copy, CTA order, route behavior, or public chrome behavior was changed
- no Sign In layout, auth provider wiring, magic-link flow, or backend rate limiting was changed
- no About, Features, Pricing, authenticated app screens, billing, simulator/engine, ads, Firebase rules, or food logging behavior was changed

## Public chrome route manifest alignment follow-up

A follow-up audit found that `PublicChrome` carried its own hardcoded list of internal public routes while the app already had a route manifest and public route map. The duplicate list was not broken, but it created future drift risk for public navigation behavior.

Completed cleanup:

- added `PUBLIC_ROUTE_PATHS`, derived directly from `seoRouteManifest`
- updated `PublicChrome` internal-link detection to use the manifest-derived path helper
- preserved the existing dynamic `/articles/:slug` handling because article detail routes are intentionally dynamic
- added a focused test proving the public path helper is derived from the manifest and includes every public router screen path

What did not change:

- no public navigation labels, order, footer columns, mobile menu structure, or header behavior was changed
- no route rendering behavior was changed
- no Landing visual styling, Sign In auth behavior, About/Features/Pricing content, authenticated screens, billing, Firebase, simulator/engine, ads, analytics, or food logging behavior was changed

## About, Features, and Pricing baseline revamp follow-up

After Landing and Sign In were confirmed as the completed public baseline screens, the next public pages were aligned to that baseline without restarting the public design system.

Completed cleanup:

- About was simplified into concise sections using shared public page sections, shared public cards, and shared copy/grid classes
- Features was moved away from older long row-specific layout toward the shared public card/grid pattern
- Pricing received clearer Free/Premium positioning and plan-level CTAs that route into the existing sign-in entry point
- About and Features analytics now track page/view events instead of firing `public_cta_clicked` on mount
- old About/Features-only global CSS blocks were removed after those pages moved to shared public marketing classes
- focused render tests were added for About, Features, and Pricing baseline behavior

Architecture notes:

- Landing and Sign In remain the baseline for future public page work
- About, Features, and Pricing now reuse the shared public layout/style direction instead of defining their own older visual language
- Pricing remains UI-only in this pass; billing/Paddle checkout logic was intentionally not changed
- Plan CTAs currently enter the existing sign-in/onboarding path rather than introducing a new checkout path

What did not change:

- no Landing visual treatment, Sign In auth behavior, auth provider wiring, account linking, Paddle/billing configuration, authenticated screens, Firebase rules, simulator/engine, ads, or food logging behavior was changed
