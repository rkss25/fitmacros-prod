# Modernization Preview — Today current visual contract

Updated: 2026-10-11

## Authority

This file records the current approved Today implementation. It is a current-state contract, not a chronology of earlier iterations. Historical corrections remain available in Git history and the changelog.

Cleanup or documentation work must not reinterpret this file as authorization to redesign Today.

## Current composition

Today uses this vertical hierarchy:

1. `Today` page heading.
2. `HeroCarousel` with exactly two current summary pages: Nutrients and Weight.
3. Carousel page indicator.
4. Shared `GuideSection`.
5. Shared Food Log `RecordSection`.

There are no separate Today mode tabs, date navigator, Weight range selector or Weight Log in the current screen composition.

## Hero

The Hero uses the shared Home hero geometry and theme surface contract. Nutrients and Weight are exact carousel pages under one native paging owner. The carousel must not introduce competing drag/snap mathematics.

The hero page indicator stays below the carousel and uses 7px dots with 16px center-to-center separation (12px button width and 4px shared spacing). The small visual does not require broad whitespace between dots; pointer controls retain vertically expanded hit areas and accessible page-selection labels. Dot actions continue to route to the existing canonical carousel navigation owner.

Nutrition presentation uses the canonical semantic metric families. Weight remains a separate hero page within the same carousel footprint.

## Guide

Guide uses the shared expandable/reveal system and shared Today-family surface treatment. Its primary insight remains persistent and is rendered once. Expansion/collapse uses the shared measured reveal motion and respects reduced-motion preferences.

## Food Log

Food Log consumes:

`RecordSection -> RecordList -> FoodEntryRow -> RecordRowShell`

The current list presentation is a shared divided record list rather than per-row card ownership. Food thumbnail, title/detail hierarchy, semantic Calories/Protein/Carbs/Fats values and trailing remove action all come from shared owners.

The remove action uses the current shared Minus/decrease glyph contract. Food image/name interactions open the shared Food Details composer.

## Reveal and mutation behavior

The Food Log uses the current shared RecordList behavior:

- first five records form the default visible set;
- Show More/Show Less is owned by RecordList;
- structural reveal/collapse uses measured height plus opacity rather than scale/stretch/layout interpolation;
- add/delete/boundary mutations use keyed presentation while source-state mutation remains immediate;
- programmatic focus uses the authenticated scroll-focus owner and does not become a second Bottom Nav scroll-state owner;
- leaving Today does not preserve/replay transient mutation animation.

## Surfaces and spacing

Today consumes shared authenticated surface, section, spacing and Bottom Nav geometry tokens. Neutral utility surfaces remain independent from the selected Accent family. Semantic nutrition colors remain independent from Accent.

The physical authenticated page retains structural bottom clearance for Bottom Nav and any floating controls. Shared logical content height is used for scroll-navigation semantics so structural blank space does not masquerade as content.

## Motion and accessibility

Current shared motion timing and press feedback are foundation-owned. Reduced-motion behavior must remain supported. A cleanup must not create screen-specific animation timing or duplicate reveal ownership.

## Protected current behavior

Without explicit product/design authorization, do not change Today hierarchy, Hero carousel behavior, Guide behavior, Food Log list behavior, nutrition semantics, record actions, shared modal/detail entry points, scroll ownership, Bottom Nav behavior, or approved theme treatment.
