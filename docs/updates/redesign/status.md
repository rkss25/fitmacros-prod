# fitmacros redesign status

Updated: 2026-06-30

## Current status

fitmacros is in incremental shared-UI refinement, not a broad redesign reset. The current uploaded repo and approved in-session changes are the source of truth.

## Completed/currently protected areas

- onboarding redesign foundations from prior work
- shared composer patterns
- shared camera/composer ownership
- shared PWA/mobile shell guardrails
- authenticated More PWA screen-finalization

## Not a current broad-redesign pass

Do not start full-screen redesign work from historical docs. For UI changes, verify current components first and prefer shared layers.


## Shared icon ownership

- App icon usage should continue to route through `src/components/ui/appIcons.js` instead of direct per-screen Lucide imports.
- Reused icons are acceptable when the product meaning is the same or closely related.
- Unused icon aliases should not be kept as placeholders unless the user explicitly asks to preserve a future semantic slot.
- Current semantic decisions: error feedback uses `AlertCircle`, More navigation uses `Menu`, template action menus use `Ellipsis`, curated/system quick-log items use `Package`, Install App uses `Blocks`, Simulator uses `Columns3Cog`, and BMR uses `Gauge`.

## Future redesign approach

1. Audit the current implementation in code.
2. Identify the shared owner for the requested change.
3. Make the smallest safe shared-component/style update.
4. Validate no new accessibility, typography, contrast, or console noise in the touched scope.
5. Update only the active docs if the decision remains useful.

## Historical docs removed

The old completed-screen audit and broad implementation plan were removed during documentation cleanup because they were creating confusion. This status page and `redesign-standards.md` are the active redesign references.
