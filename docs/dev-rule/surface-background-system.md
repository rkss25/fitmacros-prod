# fitmacros surface background system

fitmacros uses one small app-wide background ladder. Background names describe the shared visual level, not the feature that happens to use the color. Do not add composer-specific, chart-specific, food-row-specific, or screen-specific background color tokens when one of these roles applies.

## Canonical background roles

1. `--system-background`
   - Outer page/app-shell backdrop only.
   - Used behind the centered authenticated app content and public shells.
   - Not used for app cards, composer bodies, rows, inputs, gauges, or empty states.

2. `--main-background`
   - Base app design surface.
   - Main card/screen surfaces inside the app.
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

5. `--icon-button-background`
   - Circular action-control fill.
   - X, check, plus/minus, expand/collapse, menu, and similar icon buttons.
   - This is separate from card/row surfaces so action controls do not drift.

## Theme contract

Both light and dark themes must define the same five token names. The values are theme-specific, but the usage hierarchy is identical. Light theme surfaces stay in the same muted green-gray family as the app shell; the circular icon-button fill intentionally remains the same neutral dark control surface in both themes.

| Role | Dark theme | Light theme |
| --- | --- | --- |
| `--system-background` | `#151515` | `#f4f6f3` |
| `--main-background` | `#1d1d1f` | `#f8faf7` |
| `--subtle-dark-background` | `#19191b` | `#eef2ec` |
| `--subtle-darker-background` | `#151517` | `#e4eae2` |
| `--icon-button-background` | `#2f2f32` | `#2f2f32` |

## Hierarchy examples

Most app screens should follow:

```text
system-background
  > main-background
      > subtle-dark-background
      > icon-button-background
```

History logs and other intentionally multi-level dropdowns may follow:

```text
system-background
  > main-background
      > subtle-dark-background
          > main-background
          > icon-button-background
```

Empty, placeholder, disabled, and inactive fills should not use normal row/card colors:

```text
main-background
  > subtle-dark-background
      > subtle-darker-background
```

## Legacy aliases

Older aliases such as `--surface`, `--surface-strong`, `--surface-alt`, `--surface-soft`, `--surface-elevated`, `--surface-subtle-card`, `--surface-empty-fill`, `--surface-icon-button`, `--today-food-entry-surface`, `--bottom-composer-surface`, and composer summary surface aliases are compatibility mappings only. New code should use the five canonical roles above.
