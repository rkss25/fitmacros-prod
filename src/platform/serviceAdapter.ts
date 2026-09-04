export type PlatformServiceMode = 'active' | 'noop' | 'pending';

export type PlatformServiceStatus = Readonly<{
  service: string;
  provider: string;
  mode: PlatformServiceMode;
  available: boolean;
  reason: string;
}>;

export type PlatformServiceAdapter<TImplementation> = Readonly<{
  status: PlatformServiceStatus;
  implementation: TImplementation | null;
}>;

export function createPlatformServiceStatus({
  service,
  provider,
  mode,
  available,
  reason = '',
}: {
  service: string;
  provider: string;
  mode: PlatformServiceMode;
  available: boolean;
  reason?: string;
}): PlatformServiceStatus {
  return Object.freeze({
    service,
    provider,
    mode,
    available,
    reason,
  });
}

export function createPlatformServiceAdapter<TImplementation>({
  status,
  implementation,
}: {
  status: PlatformServiceStatus;
  implementation: TImplementation | null;
}): PlatformServiceAdapter<TImplementation> {
  return Object.freeze({
    status,
    implementation,
  });
}
