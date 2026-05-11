# Icon Design & Implementation

## Purpose

This document defines the approved design and implementation rules for food icons used in fitmacros.

This exists to prevent repeated mistakes in the icon workflow, especially:

- changing the approved icon style during implementation
- cropping icons from preview sheets or contact sheets
- mixing different icon sources
- introducing clipping, artifacts, stray pixels, or inconsistent sizing
- modifying UI layout to compensate for bad assets

---

## Source of Truth

For food icons, the source of truth is:

1. the approved icon style
2. the approved icon list / master list
3. the individually generated icon assets
4. the implemented asset files in the repo

### Non-negotiable rule

Each icon must be generated individually and implemented individually.

We are not allowed to:

- crop icons from a sheet
- crop icons from a mockup
- crop icons from a contact sheet
- extract icons from a screenshot
- rebuild implementation assets from a visual preview board

Preview boards are for review only.

They are never production assets.

---

## Approved visual direction

The approved food icon direction is:

- clean
- compact
- neat
- visually polished
- consistent across the full library
- transparent background
- suitable for dark UI
- readable at small sizes
- no square tile background
- no white plate/background artifact
- no visible crop edges
- no unwanted shadows extending beyond the icon silhouette

### Style expectations

Icons should feel:

- premium
- simple
- clean
- slightly illustrated / polished
- not dirty
- not blurry
- not muddy
- not overly photorealistic
- not emoji-like unless specifically approved
- not heavy or cluttered

---

## Required implementation rules

## 1) Individual generation only

Every icon must be created as its own individual asset.

Example:

- `fried-chicken.webp`
- `steak.webp`
- `salad.webp`
- `rice-bowl.webp`

Each one must originate from its own generation / export workflow.

### Not allowed

- generating a big sheet and cutting icons out of it
- generating a contact sheet and using crops
- cleaning a mockup screenshot for asset extraction
- using one rendered image to derive multiple production icons

---

## 2) Transparent background only

All food icons must use a transparent background.

### Not allowed

- black background
- white background
- dark tile background
- square badge background
- rounded badge background
- visible studio background
- visible crop backdrop
- residual flat edge from background removal

If an icon sits on any visible background surface, it is rejected.

---

## 3) Uniform asset canvas

All icon assets must be exported using a uniform square canvas.

Recommended standard:

- square canvas
- centered composition
- consistent internal padding
- visually balanced size
- same general optical scale

### Goal

Icons must look consistent in:

- the Set icon picker
- the selected icon display in the meal composer
- future reuse in the app

### Important

Do not solve size inconsistency by changing the picker layout.

The asset must be fixed first.

---

## 4) Preserve approved style

Once a style is approved, implementation must preserve that exact direction.

Do not switch to:

- a different rendering style
- a different illustration language
- a different lighting style
- a different finish
- a different color treatment
- a different outline treatment

### Rule

If the user approved a style, all future icons in that batch must match that style.

---

## 5) Do not change UI to hide asset issues

If an icon looks wrong, the first assumption must be:

**the asset is wrong**

Not:

- the picker needs resizing
- the slot size needs changing
- the modal needs changing
- the spacing needs changing
- the CSS needs changing

### UI should remain stable

The Set icon UI has already been refined.

Do not modify:

- picker slot behavior
- icon slot sizing
- search box structure
- search icon placement
- modal sizing
- row flow logic

unless the user explicitly asks for a UI change.

---

## Approved repo structure

Food icons should live in the repo as direct assets.

Example structure:

```text
public/food-icons/
  fried-chicken.webp
  steak.webp
  salad.webp
  rice-bowl.webp
  grilled-fish.webp
  shrimp.webp
  egg.webp
  sushi.webp
  burger.webp
  pizza.webp
```

If additional folders are needed later, they must still preserve a clean, predictable structure.

---

## Naming convention

Use lowercase kebab-case filenames.

### Examples

- `fried-chicken.webp`
- `rice-bowl.webp`
- `grilled-fish.webp`

### Do not use

- spaces
- uppercase
- inconsistent singular/plural naming
- random generator names
- descriptive sentence-like filenames

### Bad examples

- `FriedChickenFinal.png`
- `imagegen_123.png`
- `best_shrimp_v2_final_final.png`

---

## Recommended export format

Preferred delivery format for app assets:

- `.webp`

Recommended characteristics:

- transparent background
- optimized for small UI usage
- visually crisp at small size
- not excessively compressed
- not blurry

If a source asset exists in PNG during preparation, it can be converted before implementation, but the repo asset should follow the approved format.

---

## Required QA checklist before implementation

Before replacing an icon in the repo, verify:

- background is truly transparent
- no white edge
- no black edge
- no flat cropped edge
- no stray pixels
- no detached fragments
- icon is centered
- icon has consistent visual scale
- icon fits well inside the existing picker slot
- icon looks correct on dark UI
- icon looks correct when selected in composer
- icon style matches previously approved icons

If any item fails, fix the asset before delivery.

---

## Required QA checklist after implementation

After implementation, verify in the app:

### Set icon picker

- icon is visible
- icon is not clipped
- icon is not too small
- icon is not too large
- icon sits cleanly in the fixed slot
- row flow still looks correct
- search still works

### Meal composer / selected state

- selected icon renders correctly
- no clipping
- no artifacts
- no strange crop edges
- no visual mismatch versus picker

---

## Delivery rules

Unless the user asks otherwise, icon implementation deliveries should contain affected files only.

For asset-only updates, deliver only the changed assets.

Example:

```text
public/food-icons/fried-chicken.webp
public/food-icons/steak.webp
public/food-icons/salad.webp
```

### Do not deliver

- the whole repo
- unrelated files
- unrelated UI changes
- CSS changes when only assets were updated
- docs changes unless specifically requested

---

## Batch workflow

We are generating the icon library in batches.

### Required batch flow

1. confirm the icon list order
2. generate the batch icons individually
3. validate each icon against approved style
4. implement only the affected asset files
5. test in the app
6. mark batch progress in the icon tracking document

### Important

The order in the master icon list must be maintained so progress can be tracked properly.

---

## Tracking requirements

The icon master list must be updated as batches are completed.

Each icon should have a clear status such as:

- pending
- generated
- implemented
- approved

This prevents duplicate generation and confusion about what is already done.

---

## Explicit anti-patterns

The following are explicitly disallowed:

- cropping icons from a preview sheet
- cropping icons from an approved board
- deriving production icons from screenshots
- mixing icon styles within a batch
- changing picker CSS to compensate for bad assets
- changing modal layout to compensate for bad assets
- replacing approved assets with a different style without approval
- delivering unrelated repo files during an asset-only change
- using inconsistent canvas sizing across icons

---

## Implementation rule summary

If the request is to add or fix food icons, follow this exact rule:

1. generate the icon individually
2. export it individually
3. ensure transparent background
4. ensure approved style consistency
5. save into `public/food-icons/`
6. replace only the affected asset files
7. do not modify UI unless explicitly asked
8. deliver affected files only
9. update tracking docs if batch progress changed

---

## Final rule

Food icons must be production assets, not extracted artifacts.

That means:

- no sheet extraction
- no screenshot extraction
- no contact-sheet extraction
- no mockup extraction

Only individually generated, individually exported, individually implemented icon assets are allowed.
