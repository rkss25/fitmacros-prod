# Food icon library

_Last updated: 2026-05-11_

## Purpose

This document tracks the approved direction for repo-hosted food icons in fitmacros.

The current approved direction is a clean vector-style food icon library.

## Current approved direction

The Set icon flow now uses:

- custom repo-hosted food icons
- vector / illustration style food artwork
- transparent backgrounds only
- no white tile, white base, matte fringe, or halo
- optimized small assets for faster picker rendering
- gradual rollout in documented batches

## Current testing mode

For easier QA, the picker is currently limited to approved vector icons only.

The live picker should show the first 20 approved vector icons from the currently integrated batches.

## Current integrated scope

### Batch 01

1. `chicken` → fried chicken
2. `steak` → steak
3. `salad` → salad
4. `rice-bowl` → rice bowl
5. `grilled-fish` → grilled fish
6. `shrimp` → shrimp
7. `egg` → egg
8. `sushi` → sushi
9. `burger` → burger
10. `pizza` → pizza

### Batch 02

11. `sandwich` → sandwich
12. `taco` → taco
13. `pasta` → pasta
14. `noodles` → noodles
15. `burrito` → burrito
16. `hot-dog` → hot dog
17. `chicken-breast` → chicken breast
18. `salmon-fillet` → salmon fillet
19. `meatballs` → meatballs
20. `pork-chop` → pork chop

## Architecture

### `src/domain/foodIcons.js`

Owns the icon registry, search keywords, stable icon IDs, and normalization.

### `src/components/ui/FoodIconBadge.jsx`

Owns rendering behavior for selected and picker icons.

### `src/components/ui/FoodIconPickerField.jsx`

Owns the shared Set icon picker experience.

Rules:

- fixed icon slots, not equal-width stretched columns
- hidden visible labels during vector QA, accessible labels preserved
- selected icon size stays stable
- search field follows the Quick Log text-input/search pattern
- only one clear button appears in the search field

### `public/food-icons/`

Stores the optimized repo-hosted vector icon assets used by the current batches.

## Master rollout list

The maintained 200-icon rollout list lives in:

```text
docs/redesign/food-icon-master-list.md
```

## Asset padding rule

Food icon assets must keep transparent safe padding inside the exported WebP canvas. Icons should not touch the canvas edge, because the picker intentionally uses compact fixed slots. If an icon looks cut off in the picker, fix the asset padding first and do not resize the approved picker slots.
