# Insights rebuild — shared dashboard primitives

## Purpose

This document defines the shared presentation primitives that Insights must reuse from the dashboard surface. The goal is to keep Dashboard and Insights visually aligned without coupling Insights to dashboard-specific business logic.

## Approved shared primitives

### Section frame

Use `src/components/ui/AnalyticsSectionFrame.jsx` for any Insights section that follows the same dashboard section shell:
- eyebrow label on the left
- action control on the right
- section body rendered underneath

This is the correct primitive for:
- overview-style section wrappers
- widget-grid section wrappers
- future Insights section headers

### Placeholder card

Use `src/components/ui/AnalyticsPlaceholderCard.jsx` for empty slots or “coming soon” cards that should match dashboard placeholder treatment.

This is the correct primitive for:
- future empty insight-card slots
- disabled or not-yet-configured analytics surfaces
- staged rollouts where card chrome already exists but content does not

### Hover carousel navigation

Use `src/components/ui/CarouselHoverNavOverlay.jsx` only when an Insights section uses the same hover-reveal previous/next navigation pattern as the dashboard hero carousel.

Rules:
- only for horizontal snap carousels
- only for hover-capable pointer devices
- do not copy local CSS into Insights
- do not create an Insights-specific duplicate

### Surface primitives module

Use `src/components/ui/analyticsSurfacePrimitives.js` for shared dashboard/insights presentation values.

Current primitives include:
- `ANALYTICS_HERO_CARD_MIN_HEIGHT`
- `ANALYTICS_WIDGET_CARD_MIN_HEIGHT`
- `analyticsSectionStyles`
- `analyticsWidgetChromeStyles`
- `getAnalyticsWidgetSlotStyle(...)`
- `getAnalyticsWidgetPlaceholderStyle(...)`
- `getAnalyticsPlaceholderButtonStyle(...)`
- `getAnalyticsPlaceholderCardStyle(...)`
- `getAnalyticsPlaceholderBodyStyle(...)`
- `analyticsPlaceholderChromeStyles`

These are the only approved shared dashboard/insights presentation primitives right now.

## What Insights should reuse

Insights should reuse:
- section shell
- card sizing
- card spacing rhythm
- widget header layout
- widget badge treatment
- widget text stack typography
- placeholder card shell
- hover carousel navigation pattern when applicable

## What Insights must NOT reuse

Do **not** reuse dashboard feature logic directly.

Keep the following local to the feature that owns them:
- hero widget selection logic
- dashboard carousel slide state logic
- `useIsMobileViewport`
- `scrollToSlide`
- dashboard widget catalog/configuration logic
- dashboard-specific chart data shaping
- dashboard store selectors and reorder behavior

If Insights later needs similar behavior, only extract it after there is real duplication.

## Layering rule

### Shared layer

Shared dashboard/insights visual primitives belong in:
- `src/components/ui/`

### Feature layer

Insights-specific rendering, chart composition, filtering, and business logic belong in:
- `src/features/insights/`

Do not move Insights logic into the shared layer.

## Migration rule for future Insights work

When implementing an Insights card:
1. start with `AnalyticsSectionFrame` if the section matches dashboard shell
2. use the shared sizing/chrome from `analyticsSurfacePrimitives.js`
3. compose feature-local content inside that shell
4. only add new shared primitives when the same presentation pattern exists in both Dashboard and Insights

## Current dashboard adoption

The current dashboard already uses these primitives in:
- `src/features/dashboard/components/HeroSection.jsx`
- `src/features/dashboard/components/HighlightsSection.jsx`

This makes the dashboard the source surface for future Insights implementation.

## Non-goals

This shared primitive layer is **not**:
- a design-system rewrite
- a cross-feature business-logic layer
- a universal analytics mega-component

Keep it small, presentational, and composable.
