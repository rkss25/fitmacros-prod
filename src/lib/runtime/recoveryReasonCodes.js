export const recoveryReasonCodes = Object.freeze({
  storageParseFailure: 'storage_parse_failure',
  storageSchemaInvalid: 'storage_schema_invalid',
  bootstrapPayloadInvalid: 'bootstrap_payload_invalid',
  runtimeGuardTriggered: 'runtime_guard_triggered',
  deploymentUpdateMismatch: 'deployment_update_mismatch',
  unrecoverableStartupError: 'unrecoverable_startup_error',
  recoveryResetExecuted: 'recovery_reset_executed',
  recoveryRetryRequested: 'recovery_retry_requested',
});

const VALID_REASON_CODES = new Set(Object.values(recoveryReasonCodes));

export function normalizeRecoveryReasonCode(value) {
  const normalized = String(value || '').trim().toLowerCase();
  return VALID_REASON_CODES.has(normalized)
    ? normalized
    : recoveryReasonCodes.unrecoverableStartupError;
}
