import type { ObservabilityRecord, ObservabilityServiceImplementation } from './observabilityService.contract';

type CaptureRecord = ObservabilityServiceImplementation['captureRecord'];

let captureRecord: CaptureRecord | null = null;

export function configureObservabilitySink(nextCaptureRecord: CaptureRecord | null) {
  captureRecord = typeof nextCaptureRecord === 'function' ? nextCaptureRecord : null;
}

export function captureConfiguredObservabilityRecord(record: ObservabilityRecord) {
  if (!captureRecord) return false;

  try {
    return Boolean(captureRecord(record));
  } catch {
    return false;
  }
}
