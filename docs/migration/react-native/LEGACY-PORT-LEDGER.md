# fitmacros legacy production port ledger

Purpose: track any production React/Vite/Capacitor change made after the migration branch/checkpoint fork so it is not silently lost during the universal migration.

No post-fork production changes are recorded in this Phase 1A baseline yet.

| Legacy change date | Legacy commit/tag/deployment | Behavior changed | Legacy files | Migration disposition | Migration checkpoint | Validation evidence | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| — | — | — | — | — | — | — | No entries yet |

## Usage rule

A row is required for every production behavior/config/security/SEO/PWA/Firebase/billing/ads/analytics/auth/Brain fix that lands on the legacy production implementation after the migration fork.

Allowed disposition values:

- `port required`
- `already equivalent`
- `not applicable with approved reason`
- `ported and verified`

Do not close a row because file names changed. Close it only after the product contract is verified in the migration checkpoint.
