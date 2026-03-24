import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./startupDiagnostics', () => ({
  buildStartupDiagnostics: vi.fn(),
}));

vi.mock('./analytics', () => ({
  trackEvent: vi.fn(),
}));

vi.mock('./logger', () => ({
  logInfo: vi.fn(),
  logWarn: vi.fn(),
}));

describe('operationalReadiness', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  it('returns go when diagnostics have no warnings or failures', async () => {
    const startupDiagnostics = await import('./startupDiagnostics');
    startupDiagnostics.buildStartupDiagnostics.mockReturnValueOnce({
      overallStatus: 'pass',
      counts: {
        pass: 5,
        warn: 0,
        fail: 0,
      },
      checks: [],
    });

    const module = await import('./operationalReadiness');
    const readiness = module.buildOperationalReadiness();

    expect(readiness.summary.recommendation).toBe('go');
    expect(readiness.summary.counts.fail).toBe(0);
  });

  it('returns caution when diagnostics contain warnings but no failures', async () => {
    const startupDiagnostics = await import('./startupDiagnostics');
    startupDiagnostics.buildStartupDiagnostics.mockReturnValueOnce({
      overallStatus: 'warn',
      counts: {
        pass: 4,
        warn: 1,
        fail: 0,
      },
      checks: [
        {
          id: 'observability_transport',
          status: 'warn',
          detail: 'Remote ingest not configured.',
        },
      ],
    });

    const module = await import('./operationalReadiness');
    const readiness = module.buildOperationalReadiness();

    expect(readiness.summary.recommendation).toBe('caution');
    expect(readiness.summary.reasons).toHaveLength(1);
    expect(readiness.summary.reasons[0].status).toBe('warn');
  });

  it('returns block when diagnostics contain failures', async () => {
    const startupDiagnostics = await import('./startupDiagnostics');
    startupDiagnostics.buildStartupDiagnostics.mockReturnValueOnce({
      overallStatus: 'fail',
      counts: {
        pass: 3,
        warn: 1,
        fail: 2,
      },
      checks: [
        {
          id: 'runtime_config',
          status: 'fail',
          detail: 'Missing runtime config.',
        },
        {
          id: 'firebase_mode',
          status: 'fail',
          detail: 'Production is using emulators.',
        },
      ],
    });

    const module = await import('./operationalReadiness');
    const readiness = module.buildOperationalReadiness();

    expect(readiness.summary.recommendation).toBe('block');
    expect(readiness.summary.reasons).toHaveLength(2);
    expect(
      readiness.summary.reasons.every((item) => item.status === 'fail')
    ).toBe(true);
  });
});

// FILE: /src/lib/observability/operationalReadiness.test.js
