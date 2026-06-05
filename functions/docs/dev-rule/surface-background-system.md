# fitmacros surface background system

fitmacros uses one small app-wide neutral background ladder. Background names describe the shared visual level, not the feature that happens to use the color. Do not add composer-specific, chart-specific, food-row-specific, input-specific, or screen-specific neutral background tokens when one of these roles applies.

## Canonical neutral background roles

1. `--system-background`
   - Outer page/app-shell backdrop only.
   - Used behind the authenticated app content and public shells.
   - Not used for app cards, composer bodies, rows, inputs, gauges, or empty states.

2. `--main-background`
   - Base app design surface.
   - Main screen/card surfaces inside the app.
   - Composer body/background.
   - Enabled input field background.
   - Deep nested rows when a multi-level component intentionally returns to the base surface, such as History `main > subtle-dark > main` log rows.

3. `--subtle-dark-background`
   - Normal grouped/nested surface.
   - Cards inside a main surface.
   - Composer wrapper cards.
   - Normal rows, date/log rows, food rows, mini stat cards, chart metric footer cards, and divider-like groups.

4. `--subtle-darker-background`
   - Recessed/inactive surface only.
   - Placeholder fills.
   - Empty-state icon wrappers.
   - Empty macro ring/gauge tracks.
   - Disabled/read-only input fields.
   - Empty or inactive visual fills.

5. `--button-background`
   - Neutral shared control/highlight fill.
   - Circular action controls such as X, check, plus/minus, expand/collapse, menu, and similar icon buttons.
   - Hover/focus/press highlight for reusable controls such as bottom nav items, More rows, and quick filters.
   - This token controls the background only. Hover/focus states must not overwrite semantic foreground colors such as accent, danger, active, muted, or body text unless the component has a separate product-approved reason.

## Theme contract

Both light and dark themes must define the same five neutral background token names. The values are theme-specific, but the usage hierarchy is identical. Light theme surfaces must stay in clean neutral light-grey shades, not cream/green/dirty-white shades.

| Role | Dark theme | Light theme |
| --- | --- | --- |
| `--system-background` | `#151515` | `#f1f2f4` |
| `--main-background` | `#1d1d1f` | `#f8f9fb` |
| `--subtle-dark-background` | `#19191b` | `#eef0f3` |
| `--subtle-darker-background` | `#151517` | `#e1e4e8` |
| `--button-background` | `#2f2f32` | `#e1e4e8` |

`--primary-button-background` and `--primary-button-foreground` are reserved for accent/CTA buttons only. They are not neutral surface roles and must not be used for normal hover/card/input/placeholder surfaces.

## Hierarchy examples

Most app screens should follow:

```text
system-background
  > main-background
      > subtle-dark-background
      > button-background for hover/action controls
```

History logs and other intentionally multi-level dropdowns may follow:

```text
system-background
  > main-background
      > subtle-dark-background
          > main-background
          > button-background for hover/action controls
```

Empty, placeholder, disabled, and inactive fills should not use normal row/card colors:

```text
main-background
  > subtle-dark-background
      > subtle-darker-background
```

## No legacy background aliases

Do not keep or add neutral background aliases such as `--surface-*`, `--today-food-entry-surface`, composer summary surfaces, chart-track surfaces, `--bg`, or `--color-app-surface`. Existing components should consume the five canonical neutral roles directly so future work does not drift into feature-owned shades again.


## Highlight foreground rule

`--button-background` is a shared neutral background/highlight surface. It must not be paired with a blanket foreground override on generic hover/focus states. For example, bottom-nav active labels stay accent-colored when hovered, and danger rows such as Sign out stay danger-colored when highlighted.

Only true filled icon/action controls may define their own foreground token for readability against an always-visible filled control background. Do not use that exception for menu rows, nav items, quick filters, or other text-bearing rows where the existing semantic color should remain intact.
