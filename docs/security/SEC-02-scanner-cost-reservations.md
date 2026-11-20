# SEC-02 — Meal Scan quota reservation before external cost

**Audit finding:** FSA-003, Medium; source-level cost-amplification race, no production exploit verified.  
**Source baseline:** `rkss25/fitmacros-prod` at `1137ba220d9a4c9344b999f9780cf49281c5d35e` (SEC-01 checkpoint).  
**Owner:** existing Firebase Functions scanner quota transaction (`functions/index.js`) and its pure quota policy (`functions/usageQuotaHelpers.js`).  
**Scope:** meal-photo Gemini estimation only. Barcode and other usage types retain their previous request/accounting paths.

## Verified original root cause

The handler called the read-only `checkScannerUsage()`, then `callGeminiFoodPhotoEstimate()`, and then `reserveScannerUsage()`. Two parallel valid requests could both pass the preview check, both call the external AI provider, and only one successfully reserve the last quota slot. The durable per-identity request rate limit was already present and is preserved.

## What this change does

1. After unchanged authentication, image validation, failed-attempt cooldown, and durable short-window rate limiting, the handler generates a **server-owned random reservation ID**.
2. The existing `reserveScannerUsage()` Firestore transaction still decides the daily limit versus signup bonus exactly as before. For a food photo with a reservation ID, it additionally atomically creates a receipt in `_foodScanUsageReservations` only if capacity is actually reserved. Denied requests cannot reach Gemini. Barcode calls pass no reservation ID and are unchanged.
3. Upon a successful, potentially billable Gemini response, a best-effort atomic settlement **deletes** the receipt; it does **not** subtract quota. The successful request continues to consume one daily scan or one existing bonus credit, matching previous successful-scan accounting. If receipt deletion is unavailable, the quota debit remains and a diagnostic warning is emitted.
4. If the provider call throws **before a usable estimate is returned**, the release path runs one Firestore transaction. It checks that the private receipt still exists, belongs to the authenticated UID, and matches the canonical food-photo quota policy. Only then does it restore the matching-period daily counter, restore a consumed signup bonus if applicable, and delete the receipt in the same commit. Duplicate release attempts become no-ops.
5. A scan that crosses UTC midnight does **not** decrement the next day's counter; a spent global signup bonus can still be restored. The plan never decrements a zero daily counter or an already-zero bonus-used marker.
6. The existing `scheduledServerRetentionCleanup` job cleans orphaned receipts seven days after creation. A Function crash or a Firestore outage may therefore leave a reserved unit charged until period reset (or until an independently authorized repair); **no blind automatic refund occurs after a provider call with unknown billing outcome**.
7. Failed-attempt cooldown and rate-limit behavior are not changed. On a failed provider call, normal error/cooldown handling continues after refund attempt, and refund failures are logged without misreporting a refund as successful.

## Test evidence and limitations

- Executed 12 `functions/usageQuotaHelpers.test.js` test bodies (six existing and six SEC-02 additions) in an **isolated JavaScript harness** using the exact repository helper/test source. All passed. This is **not a Node 22 or Firebase emulator run**.
- Performed syntax parsing of full modified `functions/index.js` and `functions/usageQuotaHelpers.js` and enforced an explicit source-level order check: reserve before Gemini.
- Ran an additional **synthetic serialized in-memory transaction harness**, executing the extracted production reservation/refund/settlement functions with a simulated quota limit and signup bonus: three competing requests produced two grants (daily + one bonus), the third was denied, a failed bonus reservation was refunded once, a second refund was denied, and the returned capacity could be reserved again. This is **not** a Firebase emulator, real network, or production test.
- Full `npm --prefix functions test`, Firestore emulator concurrency tests, actual Gemini calls, deployed Firebase, cost telemetry, and iOS/Android device validation are **not performed** in this source change.
- The provider may charge for a failed/invalid response even when a compensation succeeds. The existing short-window limiter and failed-attempt cooldown reduce but do not eliminate repeat provider failure costs. A separate, provider-aware "uncertain outcome" debit policy or global provider spending cap would require explicit product/security review.
- Automatic scheduled removal of orphan receipts is **not equivalent to restoring** lost quota; the external provider's actual billing outcome is unknown after a crash. Existing per-day quota resets normally.

## Release validation gate (no deployment authorization)

1. Re-verify live `main` and review the complete candidate diff.
2. Run `npm --prefix functions test` and preexisting Firebase rules/emulator checks on Node 22.
3. With synthetic accounts and **stubbed** Gemini, test 50 overlapping requests at remaining allowance one, and verify **exactly one** provider call and one successful reservation. Verify bonus boundary, free/premium quota values, UTC rollover, provider parse/no-estimate errors, provider outage, and receipt deletion/refund retries.
4. Simulate failures during receipt settlement/refund and Function interruption. Verify there is never a double refund or a provider call without a successful reservation, and document expected occasional conservatively charged failed scans.
5. Review the scheduled retention job output and any unindexed-query or collection permissions errors before release.
6. Firebase Functions deployment is a separate operation requiring explicit authorization. No Firebase CLI operation, provider config change, payment transaction, or production traffic test was performed here.

## Architectural and regression boundaries

No changes to `src/core/engine/**`, `src/domain/**`, `src/modernization-preview/**`, billing/SEC-01 ordering, Firestore or Storage rules, quota limits or signup bonus definition, user account identity, app UI, Expo/native capability adapters, or dependency lockfiles.

The server-side reservation receipts are private by existing default-deny Firestore rules; the client cannot mint or refund them. The canonical quota state continues to live in `_usageQuotas` plus `_scannerSignupBonuses`; the receipt is only a short-lived one-shot refund authorization, not a parallel quota source of truth.
