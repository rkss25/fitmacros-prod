import type { PlatformServiceAdapter } from '../serviceAdapter';

export type ObservabilityRecord = Readonly<{
  type?: string;
  payload?: Record<string, unknown>;
  context?: Record<string, unknown>;
  recordedAt?: string | null;
}>;

export type ObservabilityServiceImplementation = Readonly<{
  initialize: () => Promise<boolean>;
  isConfigured: () => boolean;
  isEnabled: () => boolean;
  captureRecord: (record: ObservabilityRecord) => boolean;
}>;

export type ObservabilityService = PlatformServiceAdapter<ObservabilityServiceImplementation>;
