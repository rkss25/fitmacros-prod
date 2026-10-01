# Today visual asset lock — 2026-10-01

This document records the approved visual-source assets for the isolated fitmacros Modernization Preview Today experience.

## Scope

These locks apply to the Modernization Preview only. They do not authorize production authenticated migration, native redesign, Firebase/store changes, billing changes, Brain/domain changes, or real-user data changes.

The generated artwork is the visual source of truth for silhouette/design. Runtime implementation uses lightweight React Native SVG/vector equivalents so color, theme, scale, translucency, gradients, shadows, focus/press states, and motion remain code-controlled.

## Locked icon family

| Semantic role | Approved generation ID | Repository SVG |
| --- | --- | --- |
| Today / Home | `dc2d5dc4-04a8-4ec4-a00a-d6bbc2461bd4` | `assets/locked-icons/today-home.svg` |
| History | `5da83c0c-1b6c-4338-8358-5e09fcff4cf1` | `assets/locked-icons/history.svg` |
| Add | `1b3cd8c0-628f-40b1-b2e1-4e1f7c300567` | `assets/locked-icons/add.svg` |
| Insights | `dd4b0dc4-28d6-4e87-bbf4-51ee9c037540` | `assets/locked-icons/insights.svg` |
| More | `c4a19400-34eb-48e7-a067-e597196501c9` | `assets/locked-icons/more.svg` |
| Guide | `1d712d83-4e7b-4ddf-b0b9-24d6a57e160e` | `assets/locked-icons/guide.svg` |
| Eaten | `1da5dbc6-e39c-425e-9d69-402f58dc6d12` | `assets/locked-icons/eaten.svg` |
| Food / Food Log | `74d97c82-7ed9-4253-ab57-1afa0ab62a6d` | `assets/locked-icons/food.svg` |
| Calories | `476278c5-2d2e-459d-86e8-0597559b2788` | `assets/locked-icons/calories.svg` |
| Burned | `6305cf89-7e7c-4a73-9bac-716f5cbfcc3f` | `assets/locked-icons/burned.svg` |
| Protein | `ea233e2b-9661-4702-91fd-b5ba7338d185` | `assets/locked-icons/protein.svg` |
| Carbs | `2e6922d6-acde-44b9-8b63-6b98ffa3f5b3` | `assets/locked-icons/carbs.svg` |
| Fats | `9873c343-d448-4566-b6ea-eacbb83a825f` | `assets/locked-icons/fats.svg` |

The SVG source artwork is intentionally neutral black. Runtime state/theme color is supplied by code. Add is the exception visually: its locked shape is a circle with a smaller centered white plus; the circle fill remains runtime-controlled.

## Locked surface geometry

### Today Hero

- Approved generated direction: option 3.
- Generation ID: `26b725fb-5a6f-4b59-9c1c-d50bcac3ae49`.
- Repository geometry: `assets/locked-shapes/today-hero.svg`.
- Shape language: rounded card with a soft, shallow, outward top-center crest.
- Nutrients and Weight must share the same outer geometry.
- Surface color, mint/blue washes, edge highlight, translucency, and shadow are code-controlled.

### Floating Bottom Navigation

- Approved generation ID: `a4b81fca-b267-45d8-ab2d-21688f9d0e31`.
- Repository geometry: `assets/locked-shapes/bottom-nav.svg`.
- Shape language: floating rounded pill with a deep, smooth, symmetric center concave cradle.
- The larger Add button remains a separate element positioned over the cradle.
- Active pointer/highlight, light/dark surface treatment, translucency, tonal texture, border/highlight, and shadow are code-controlled.

## Approved Today mockup palette

The implementation uses the approved Today mockup presentation colors rather than the previous muted Light-mode substitutions.

- Main calorie-left / progress green: `#60B57C`
- Eaten / food green: `#41925E`
- Burned orange: `#EE7721`
- Protein coral: `#ED7763`
- Carbs blue: `#86A2EE`
- Fats gold: `#F4BB41`
- Default authenticated Accent remains Forest `#3F7565` for non-metric authenticated selection/state ownership.

## Implementation ownership

- `foundation/lockedIcons.tsx` owns runtime vector equivalents of the locked icon family.
- `foundation/icons.tsx` remains the semantic registry and maps Today/navigation/metric roles to those locked vectors.
- `components/TodaySurfaceShapes.tsx` owns the shared Hero and Bottom Nav geometry and code-controlled surface treatment.
- `components/Cards.tsx` consumes the shared Hero surface.
- `components/Shells.tsx` consumes the shared Bottom Nav surface.
- `components/Analytics.tsx` owns the Today nutrient composition and ring presentation.
- `scripts/validate-modernization-preview.mjs` guards these source contracts.

Do not regenerate or reinterpret these locked visual assets unless the user explicitly requests a new design.
