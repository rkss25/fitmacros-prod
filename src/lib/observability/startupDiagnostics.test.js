import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockRuntimeConfig = {
  app: {
    env: 'development',
    isDevelopment: true,
    isStaging: false,
    isProduction: false,
    version: 'dev',
  },
  firebase: {
    useEmulators: false,
  },
  billing: {
    allowClientPreviewBilling: true,
  },
  observability: {
    ingestUrl: '',
    analyticsDebug: false,
  },
};

vi.mock('../config/runtimeConfig', () => ({
  runtimeConfig: mockRuntimeConfig,
  getRuntimeConfigIssues: vi.fn(() => []),
}));

vi.mock('../network/networkStatus', () => ({
  isOnline: vi.fn(() => true),
}));

vi.mock('./analytics', () => ({
  trackEvent: vi.fn(),
}));

vi.mock('./logger', () => ({
  logInfo: vi.fn(),
  logWarn: vi.fn(),
}));

describe('startupDiagnostics', () => {
  beforeEach(() => {
    vi.resetModules();
    mockRuntimeConfig.app.env = 'development';
    mockRuntimeConfig.app.isDevelopment = true;
    mockRuntimeConfig.app.isStaging = false;
    mockRuntimeConfig.app.isProduction = false;
    mockRuntimeConfig.app.version = 'dev';
    mockRuntimeConfig.firebase.useEmulators = false;
    mockRuntimeConfig.billing.allowClientPreviewBilling = true;
    mockRuntimeConfig.observability.ingestUrl = '';
    mockRuntimeConfig.observability.analyticsDebug = false;
  });

  it('builds a warning-level startup checklist for a normal dev setup', async () => {
    const diagnosticsModule = await import('./startupDiagnostics');

    const checks = diagnosticsModule.buildStartupSmokeChecklist();

    expect(Array.isArray(checks)).toBe(true);
    expect(checks.length).toBeGreaterThan(0);
    expect(checks.some((check) => check.status === 'warn')).toBe(true);
  });

  it('produces fail status when runtime config issues exist', async () => {
    const runtimeConfigModule = await import('../config/runtimeConfig');
    runtimeConfigModule.getRuntimeConfigIssues.mockReturnValueOnce([
      'Missing config',
    ]);

    const diagnosticsModule = await import('./startupDiagnostics');
    const diagnostics = diagnosticsModule.buildStartupDiagnostics();

    expect(diagnostics.overallStatus).toBe('fail');
    expect(diagnostics.counts.fail).toBeGreaterThan(0);
  });

  it('produces fail status for production with invalid app version label', async () => {
    mockRuntimeConfig.app.env = 'production';
    mockRuntimeConfig.app.isDevelopment = false;
    mockRuntimeConfig.app.isProduction = true;
    mockRuntimeConfig.app.version = 'dev';
    mockRuntimeConfig.billing.allowClientPreviewBilling = false;

    const diagnosticsModule = await import('./startupDiagnostics');
    const diagnostics = diagnosticsModule.buildStartupDiagnostics();

    expect(diagnostics.overallStatus).toBe('fail');
    expect(
      diagnostics.checks.find((check) => check.id === 'app_version')?.status
    ).toBe('fail');
  });

  it('produces pass status when startup checks are fully healthy', async () => {
    mockRuntimeConfig.app.env = 'production';
    mockRuntimeConfig.app.isDevelopment = false;
    mockRuntimeConfig.app.isProduction = true;
    mockRuntimeConfig.app.version = '1.0.0';
    mockRuntimeConfig.firebase.useEmulators = false;
    mockRuntimeConfig.billing.allowClientPreviewBilling = false;
    mockRuntimeConfig.observability.ingestUrl = 'https://example.com/ingest';

    const diagnosticsModule = await import('./startupDiagnostics');
    const diagnostics = diagnosticsModule.buildStartupDiagnostics();

    expect(diagnostics.overallStatus).toBe('pass');
    expect(diagnostics.counts.fail).toBe(0);
    expect(diagnostics.counts.warn).toBe(0);
  });
});

// FILE: /src/lib/observability/startupDiagnostics.test.js
