# UI/UX QA Checklist

Use this checklist after each conservative UI cleanup or feature-expansion batch.

## Latest follow-up checks

- Premium screen CTA opens Stripe Checkout for free users
- Premium screen CTA opens Stripe Customer Portal for premium users
- Top-level premium state remains driven by Firestore entitlement snapshot, not client-only overrides
- Stripe webhook sync keeps billing listener, premium access, and auto-log premium gating aligned

- Quick Log > Templates logs the correct category and macro values into History
- Quick Log > Recent logs the correct category and macro values into History
- Quick Log > Quick Add logs the correct category and macro values into History
- Quick Add with `Save as template` creates a template-backed log entry
- Recent shows no more than 5 items total before filtering
- Recent excludes template-linked entries whose backing template was edited
- Recent excludes template-linked entries whose backing template was deleted
- Recent excludes quick-add entries that were not saved as templates
- Recent search only filters within the final 5 eligible recent items
- Recent header shows an info icon with `Shows 5 most recent foods.`

## Existing checks

- compact FoodEntryRow action icon sits inside a fixed lane
- icon spacing to the right card border looks visually balanced
- icon spacing to the content/timestamp side looks visually balanced
- timestamp remains separate from the trailing action icon
- compact row still preserves the two-row structure
- compact title still truncates correctly
- compact FoodEntryRow uses reduced right-side timestamp padding on small screens
- lower metadata row no longer shows `Servings 1x`
- servings now appear beside category as superscript, for example `Breakfast (1x)`
- if no category exists, servings superscript still renders safely by itself
- compact FoodEntryRow timestamp no longer overlaps the trailing action icon
- compact FoodEntryRow title uses 11px regular weight text
- upper-right date/time remains visible after truncation
- shared FoodEntryRow stays visually compact on small screens
- entry rows render in a maximum two-row content structure
- trailing date/time appears in the upper-right corner
- trailing date/time no longer forces extra vertical spacing
- long names still truncate correctly without colliding with the timestamp
- History overview mini cards now show visible values on the dark theme
- Total Kcal, Avg Kcal, Avg Macros, and Adherence values are readable again
- History preset ranges 7D / 14D / 30D / 90D show valid date summaries
- History More options 6M / 1Y still show valid date summaries
- Insights preset ranges 7D / 14D / 30D / 90D show valid date summaries
- Insights More options 6M / 1Y still show valid date summaries
- custom range still formats correctly after the shared utility fix
- no `[object Object]` appears in the range summary UI
- no broken `NaN`-style date text appears in the range summary UI
- Results card dropdown layout remains visually unchanged after this pass

<!-- FILE: /docs/ui-ux-qa-checklist.md -->


- premium users with recurring templates auto-log only missing recurring days since the last checkpoint
- non-premium users do not generate auto-log entries
- recurring reconciliation does not duplicate the same template/day slot
- deleting an auto-log entry prevents the same slot from reappearing
- manual, quick log, and quick add entries never become `auto_log`
- auto-log checkpoint updates after reconciliation completes
