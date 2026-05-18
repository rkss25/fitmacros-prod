# Food icons

_Last updated: 2026-05-18_

## Purpose

This is the single source of truth for the fitmacros food icon library.

It replaces these older overlapping documents:

- `docs/redesign/food-icon-library.md`
- `docs/redesign/food-icon-batches.md`
- `docs/redesign/food-icon-master-list.md`
- `docs/redesign/icon-design-implementation.md`

Do not recreate separate food-icon tracking, batch, style, or implementation-rule documents. Keep this file updated instead.

## Current status

- Active target: 100 icons total.
- Approved and integrated: 60 icons, batches 01-06.
- Pending: 40 icons, batches 07-10.
- Removed from active scope: old batches 11-20.
- Approved style reference: the saved repo icons, especially `public/food-icons/rice-bowl.webp`.
- Asset format: optimized 256px square WebP files with transparent outer backgrounds.
- Rejected batch note: the fruit-only batch 06 attempt is not approved. Do not use it as a visual or planning baseline. The integrated batch 06 uses the curated common prepared-meal list below and matches the approved saved-icon style more closely.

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
- `chicken`, `chicken-breast`, and `roast-chicken` can coexist because fried chicken, lean breast, and roasted chicken are different common logging cases.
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

### Batch 06 — common prepared meals

| # | Icon | ID | Status |
|---:|---|---|---|
| 51 | Shawarma | `shawarma` | Done |
| 52 | Kebab skewers | `kebab-skewers` | Done |
| 53 | Curry bowl | `curry-bowl` | Done |
| 54 | Biryani | `biryani` | Done |
| 55 | Fried rice | `fried-rice` | Done |
| 56 | Stir fry | `stir-fry` | Done |
| 57 | Soup bowl | `soup-bowl` | Done |
| 58 | Poke bowl | `poke-bowl` | Done |
| 59 | Falafel | `falafel` | Done |
| 60 | Roast chicken | `roast-chicken` | Done |

### Batch 07 — common vegetables

| # | Icon | ID | Status |
|---:|---|---|---|
| 61 | Broccoli | `broccoli` | Pending |
| 62 | Carrot | `carrot` | Pending |
| 63 | Cucumber | `cucumber` | Pending |
| 64 | Tomato | `tomato` | Pending |
| 65 | Bell pepper | `bell-pepper` | Pending |
| 66 | Spinach | `spinach` | Pending |
| 67 | Mushroom | `mushroom` | Pending |
| 68 | Onion | `onion` | Pending |
| 69 | Cauliflower | `cauliflower` | Pending |
| 70 | Green beans | `green-beans` | Pending |

### Batch 08 — grains, beans, and plant proteins

| # | Icon | ID | Status |
|---:|---|---|---|
| 71 | Quinoa | `quinoa` | Pending |
| 72 | Lentils | `lentils` | Pending |
| 73 | Chickpeas | `chickpeas` | Pending |
| 74 | Black beans | `black-beans` | Pending |
| 75 | Kidney beans | `kidney-beans` | Pending |
| 76 | Tofu | `tofu` | Pending |
| 77 | Hummus | `hummus` | Pending |
| 78 | Mashed potato | `mashed-potato` | Pending |
| 79 | Brown rice | `brown-rice` | Pending |
| 80 | Cereal bowl | `cereal-bowl` | Pending |

### Batch 09 — snacks and desserts

| # | Icon | ID | Status |
|---:|---|---|---|
| 81 | Potato chips | `potato-chips` | Pending |
| 82 | Popcorn | `popcorn` | Pending |
| 83 | Crackers | `crackers` | Pending |
| 84 | Cookie | `cookie` | Pending |
| 85 | Cake slice | `cake-slice` | Pending |
| 86 | Donut | `donut` | Pending |
| 87 | Chocolate bar | `chocolate-bar` | Pending |
| 88 | Ice cream | `ice-cream` | Pending |
| 89 | Muffin | `muffin` | Pending |
| 90 | Granola bar | `granola-bar` | Pending |

### Batch 10 — drinks and common add-ons

| # | Icon | ID | Status |
|---:|---|---|---|
| 91 | Protein shake | `protein-shake` | Pending |
| 92 | Smoothie | `smoothie` | Pending |
| 93 | Coffee | `coffee` | Pending |
| 94 | Tea | `tea` | Pending |
| 95 | Juice | `juice` | Pending |
| 96 | Soda | `soda` | Pending |
| 97 | Almonds | `almonds` | Pending |
| 98 | Peanut butter | `peanut-butter` | Pending |
| 99 | Olive oil | `olive-oil` | Pending |
| 100 | Salad dressing | `salad-dressing` | Pending |

## Next batch rule

The next implementation batch must be batch 07 from this document. Batch 06 is complete and should not be regenerated unless the user explicitly rejects a specific icon. Generate only the 10 listed batch 07 icons, individually, and keep the picker/shared composer implementation unchanged unless a separate UI fix is explicitly requested.
