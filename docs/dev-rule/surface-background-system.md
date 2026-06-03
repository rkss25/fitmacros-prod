# fitmacros surface background system

This repo uses a deliberately small background surface system so nested UI does not drift across screens.

## Approved background roles

1. `--surface-main-background`
   - App page background.
   - Composer body background.
   - Enabled input background.

2. `--surface-card-background`
   - Main app cards and elevated card shells.

3. `--surface-subtle-card`
   - Nested card wrappers, chart metric cards, date/log rows, and divider-like grouped areas.
   - This replaces local one-off subtle dark backgrounds.

4. `--surface-empty-fill`
   - Empty-state icon wrappers, empty rings, disabled input fields, and inactive fills only.

5. `--surface-icon-button`
   - Lighter grey circular icon/action buttons.

## Rule

Feature CSS should consume these semantic tokens instead of inventing local dark backgrounds. Accent/danger/success states may still use border/text emphasis, but normal background surfaces should map back to one of the roles above.
