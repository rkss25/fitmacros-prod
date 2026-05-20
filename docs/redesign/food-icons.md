# Food icons

_Last updated: 2026-05-20_

## Purpose

This is the single source of truth for the fitmacros food icon library.

It replaces these older overlapping documents:

- `docs/redesign/food-icon-library.md`
- `docs/redesign/food-icon-batches.md`
- `docs/redesign/food-icon-master-list.md`
- `docs/redesign/icon-design-implementation.md`

Do not recreate separate food-icon tracking, batch, style, or implementation-rule documents. Keep this file updated instead.

## Current status

- Active target: 110 icons total.
- Approved and integrated: 110 icons: batches 01-10 plus 10 curated meal expansion icons.
- Pending: 0 icons. The active 100-icon rollout and curated meal expansion are complete.
- Removed from active scope: old batches 11-20.
- Approved style reference: the saved repo icons, especially `public/food-icons/rice-bowl.webp`.
- Asset format: optimized 256px square WebP files with transparent outer backgrounds.
- Rejected batch note: the fruit-only batch 06 attempt and the first prepared-meal batch 06 attempt are not approved. Do not use either as a visual or planning baseline. The approved batch 06 uses the curated meal-style list below and the user-approved rice-bowl-matched previews.

## Architecture ownership

| Area | Owner |
|---|---|
| Stable icon IDs, labels, search keywords, asset paths, and normalization | `src/domain/foodIcons.js` |
| Shared selected/picker icon rendering | `src/components/ui/FoodIconBadge.jsx` |
| Shared Set Icon picker behavior | `src/components/ui/FoodIconPickerField.jsx` |
| Production icon assets | `public/food-icons/` |
| Icon documentation and rollout status | `docs/redesign/food-icons.md` |

Food icon work must stay in these layers. Do not add food-icon business logic to UI screens, and do not create screen-specific icon picker variants.

## Non-negotiable asset rules

1. Generate every production icon individually.
2. Never crop production icons from a sheet, preview board, mockup, contact sheet, or screenshot.
3. Use transparent outer backgrounds only.
4. Keep a uniform square canvas.
5. Export optimized 256px WebP assets for the repo.
6. Preserve centered composition and consistent internal padding.
7. Match the approved saved-icon style, with the rice bowl as the primary baseline.
8. Do not change picker/composer CSS to hide bad assets.
9. Preserve filenames and icon IDs once approved and integrated.
10. Do not add duplicate food concepts under different names.

Preview sheets are allowed only for review. They are never production assets.

## Approved visual direction

Icons must feel:

- clean
- compact
- polished
- glossy/vector-like
- readable at small UI sizes
- suitable for dark modal surfaces
- consistent with the existing approved saved icons

Reject icons that are:

- flat compared with the approved saved icons
- blurry, muddy, or overly photorealistic
- emoji-like unless explicitly approved
- placed on a visible tile/background
- surrounded by white/black edge artifacts
- clipped at the canvas edge
- visibly mismatched in lighting, outline, finish, or composition

## Duplicate prevention rules

Before adding a pending icon, compare it against the already approved library and this pending plan.

Avoid:

- a plain duplicate with another name, such as `white-rice` when `rice-bowl` already exists
- minor variants that are visually indistinguishable at picker size
- too many icons from one narrow category when a common meal/snack/drink would provide better coverage

Allowed near-neighbor examples:

- `rice-bowl`, `fried-rice`, `biryani`, and `brown-rice` can coexist because they represent different user logging intents and can be visually distinct.
- `chickpeas`, `hummus`, and `falafel` can coexist because ingredient, dip, and prepared food are different common logging cases.
- `smoothie`, `protein-shake`, and `juice` can coexist because they are different drink/logging categories.

## QA checklist before implementation

Before replacing or adding an icon asset, verify:

- the outer background is truly transparent
- there is no white edge, black edge, tile, halo, or crop backdrop
- there are no stray pixels or detached fragments
- the icon is centered and optically balanced
- the icon has consistent internal padding
- the icon remains readable at picker size
- the icon looks correct on dark UI
- the icon style matches the approved saved icons
- the filename and registry ID are kebab-case and stable

## QA checklist after implementation

After implementation, verify:

- the icon appears in the Set Icon picker
- the icon is not clipped in the picker slot
- the icon is not visually too small or too large versus approved icons
- search keywords can find it
- selected composer state renders cleanly
- no fallback emoji appears for registered assets
- no new console/accessibility noise appears in the touched scope

## Rollout plan

Status legend:

- `Done` — generated, approved, optimized, and integrated in the repo
- `Pending` — approved for the plan but not generated/integrated yet
- `Rejected` — generated but not approved for production use
- `Review` — generated/integrated but still pending final visual QA

### Batch 01 — approved integrated icons

| # | Icon | ID | Status |
|---:|---|---|---|
| 1 | Fried chicken | `chicken` | Done |
| 2 | Steak | `steak` | Done |
| 3 | Salad | `salad` | Done |
| 4 | Rice bowl | `rice-bowl` | Done |
| 5 | Grilled fish | `grilled-fish` | Done |
| 6 | Shrimp | `shrimp` | Done |
| 7 | Egg | `egg` | Done |
| 8 | Sushi | `sushi` | Done |
| 9 | Burger | `burger` | Done |
| 10 | Pizza | `pizza` | Done |

### Batch 02 — approved integrated icons

| # | Icon | ID | Status |
|---:|---|---|---|
| 11 | Sandwich | `sandwich` | Done |
| 12 | Taco | `taco` | Done |
| 13 | Pasta | `pasta` | Done |
| 14 | Noodles | `noodles` | Done |
| 15 | Burrito | `burrito` | Done |
| 16 | Hot dog | `hot-dog` | Done |
| 17 | Chicken breast | `chicken-breast` | Done |
| 18 | Salmon fillet | `salmon-fillet` | Done |
| 19 | Meatballs | `meatballs` | Done |
| 20 | Pork chop | `pork-chop` | Done |

### Batch 03 — approved integrated icons

| # | Icon | ID | Status |
|---:|---|---|---|
| 21 | Bacon | `bacon` | Done |
| 22 | Sausage | `sausage` | Done |
| 23 | Omelet | `omelet` | Done |
| 24 | Yogurt bowl | `yogurt-bowl` | Done |
| 25 | Cheese wedge | `cheese-wedge` | Done |
| 26 | Milk carton | `milk-carton` | Done |
| 27 | Cottage cheese | `cottage-cheese` | Done |
| 28 | Pancakes | `pancakes` | Done |
| 29 | Waffles | `waffles` | Done |
| 30 | Oatmeal | `oatmeal` | Done |

### Batch 04 — approved integrated icons

| # | Icon | ID | Status |
|---:|---|---|---|
| 31 | Bread loaf | `bread-loaf` | Done |
| 32 | Croissant | `croissant` | Done |
| 33 | Bagel | `bagel` | Done |
| 34 | Toast | `toast` | Done |
| 35 | French fries | `french-fries` | Done |
| 36 | Baked potato | `baked-potato` | Done |
| 37 | Sweet potato | `sweet-potato` | Done |
| 38 | Corn on the cob | `corn-on-the-cob` | Done |
| 39 | Tortilla wrap | `tortilla-wrap` | Done |
| 40 | Dumplings | `dumplings` | Done |

### Batch 05 — approved integrated icons

| # | Icon | ID | Status |
|---:|---|---|---|
| 41 | Apple | `apple` | Done |
| 42 | Banana | `banana` | Done |
| 43 | Avocado | `avocado` | Done |
| 44 | Orange | `orange` | Done |
| 45 | Strawberry | `strawberry` | Done |
| 46 | Blueberries | `blueberries` | Done |
| 47 | Grapes | `grapes` | Done |
| 48 | Watermelon | `watermelon` | Done |
| 49 | Pineapple | `pineapple` | Done |
| 50 | Mango | `mango` | Done |

### Batch 06 — approved integrated prepared meal icons

| # | Icon | ID | Status |
|---:|---|---|---|
| 51 | Shawarma plate | `shawarma-plate` | Done |
| 52 | Kebab plate | `kebab-plate` | Done |
| 53 | Curry bowl | `curry-bowl` | Done |
| 54 | Biryani | `biryani` | Done |
| 55 | Fried rice | `fried-rice` | Done |
| 56 | Stir fry | `stir-fry` | Done |
| 57 | Soup bowl | `soup-bowl` | Done |
| 58 | Poke bowl | `poke-bowl` | Done |
| 59 | Falafel plate | `falafel-plate` | Done |
| 60 | Lasagna | `lasagna` | Done |

### Batch 07 — approved integrated vegetable icons

| # | Icon | ID | Status |
|---:|---|---|---|
| 61 | Broccoli | `broccoli` | Done |
| 62 | Carrot | `carrot` | Done |
| 63 | Cucumber | `cucumber` | Done |
| 64 | Tomato | `tomato` | Done |
| 65 | Bell pepper | `bell-pepper` | Done |
| 66 | Spinach | `spinach` | Done |
| 67 | Mushroom | `mushroom` | Done |
| 68 | Onion | `onion` | Done |
| 69 | Cauliflower | `cauliflower` | Done |
| 70 | Green beans | `green-beans` | Done |

### Batch 08 — approved integrated grains, beans, and plant proteins

| # | Icon | ID | Status |
|---:|---|---|---|
| 71 | Quinoa | `quinoa` | Done |
| 72 | Lentils | `lentils` | Done |
| 73 | Chickpeas | `chickpeas` | Done |
| 74 | Black beans | `black-beans` | Done |
| 75 | Kidney beans | `kidney-beans` | Done |
| 76 | Tofu | `tofu` | Done |
| 77 | Hummus | `hummus` | Done |
| 78 | Mashed potato | `mashed-potato` | Done |
| 79 | Brown rice | `brown-rice` | Done |
| 80 | Cereal bowl | `cereal-bowl` | Done |

### Batch 09 — approved integrated snacks and desserts

| # | Icon | ID | Status |
|---:|---|---|---|
| 81 | Potato chips | `potato-chips` | Done |
| 82 | Popcorn | `popcorn` | Done |
| 83 | Crackers | `crackers` | Done |
| 84 | Cookie | `cookie` | Done |
| 85 | Cake slice | `cake-slice` | Done |
| 86 | Donut | `donut` | Done |
| 87 | Chocolate bar | `chocolate-bar` | Done |
| 88 | Ice cream | `ice-cream` | Done |
| 89 | Muffin | `muffin` | Done |
| 90 | Granola bar | `granola-bar` | Done |

### Batch 10 — drinks and common add-ons

| # | Icon | ID | Status |
|---:|---|---|---|
| 91 | Protein shake | `protein-shake` | Done |
| 92 | Smoothie | `smoothie` | Done |
| 93 | Coffee | `coffee` | Done |
| 94 | Tea | `tea` | Done |
| 95 | Juice | `juice` | Done |
| 96 | Soda | `soda` | Done |
| 97 | Almonds | `almonds` | Done |
| 98 | Peanut butter | `peanut-butter` | Done |
| 99 | Olive oil | `olive-oil` | Done |
| 100 | Salad dressing | `salad-dressing` | Done |


### Curated meal expansion — approved integrated icons

| # | Icon | ID | Status |
|---:|---|---|---|
| 101 | Greek yogurt berry bowl | `meal-greek-yogurt-berry-bowl` | Done |
| 102 | Egg veggie breakfast | `meal-egg-veggie-breakfast` | Done |
| 103 | Protein oats and banana | `meal-protein-oats-banana` | Done |
| 104 | Chicken rice and broccoli | `meal-chicken-rice-broccoli` | Done |
| 105 | Tuna quinoa bowl | `meal-tuna-quinoa-bowl` | Done |
| 106 | Turkey avocado wrap | `meal-turkey-avocado-wrap` | Done |
| 107 | Salmon sweet potato salad | `meal-salmon-sweet-potato` | Done |
| 108 | Shrimp rice bowl | `meal-shrimp-rice-bowl` | Done |
| 109 | Tofu brown rice bowl | `meal-tofu-brown-rice-bowl` | Done |
| 110 | Beef potato and veg | `meal-beef-potato-veg` | Done |

## Next batch rule

The active 100-icon rollout and 10-icon curated meal expansion are complete. Future icon additions must be treated as a new approved expansion plan, must be evaluated against the existing library for duplicate concepts before generation, and must continue using individually generated assets only. Do not use contact sheets, multi-icon boards, or sheet-cropped artwork as production assets.
