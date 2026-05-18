# Food icon library

_Last updated: 2026-05-18_

## Purpose

This document tracks the approved direction for repo-hosted food icons in fitmacros.

The current approved direction is a clean vector-style food icon library.

## Current approved direction

The Set icon flow now uses:

- custom repo-hosted food icons
- vector / illustration style food artwork
- transparent backgrounds only
- no white tile, white base, matte fringe, or halo
- optimized 256px WebP assets for faster picker rendering
- capped 100-icon rollout in documented batches

## Current testing mode

For easier QA, the picker is currently limited to approved vector icons only.

The live picker should show the first 60 approved vector icons from the currently integrated batches.

The active rollout is intentionally capped at 100 icons to avoid unnecessary asset weight while the redesign work continues.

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

### Batch 03

21. `bacon` → bacon
22. `sausage` → sausage
23. `omelet` → omelet
24. `yogurt-bowl` → yogurt bowl
25. `cheese-wedge` → cheese wedge
26. `milk-carton` → milk carton
27. `cottage-cheese` → cottage cheese
28. `pancakes` → pancakes
29. `waffles` → waffles
30. `oatmeal` → oatmeal


### Batch 04

31. `bread-loaf` → bread loaf
32. `croissant` → croissant
33. `bagel` → bagel
34. `toast` → toast
35. `french-fries` → french fries
36. `baked-potato` → baked potato
37. `sweet-potato` → sweet potato
38. `corn-on-the-cob` → corn on the cob
39. `tortilla-wrap` → tortilla wrap
40. `dumplings` → dumplings


### Batch 05

41. `apple` → apple
42. `banana` → banana
43. `avocado` → avocado
44. `orange` → orange
45. `strawberry` → strawberry
46. `blueberries` → blueberries
47. `grapes` → grapes
48. `watermelon` → watermelon
49. `pineapple` → pineapple
50. `mango` → mango

### Batch 06

51. `kiwi` → kiwi
52. `lemon` → lemon
53. `peach` → peach
54. `pear` → pear
55. `cherries` → cherries
56. `coconut` → coconut
57. `papaya` → papaya
58. `dragon-fruit` → dragon fruit
59. `raspberry` → raspberry
60. `blackberry` → blackberry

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

The maintained 100-icon rollout list lives in:

```text
docs/redesign/food-icon-master-list.md
```

## Asset padding rule

Food icon assets must keep transparent safe padding inside the exported WebP canvas. Icons should not touch the canvas edge, because the picker intentionally uses compact fixed slots. If an icon looks cut off in the picker, fix the asset padding first and do not resize the approved picker slots.
