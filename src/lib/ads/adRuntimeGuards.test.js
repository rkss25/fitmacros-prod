import { describe, expect, it } from 'vitest';

import { adsConfig } from '../config/adsConfig';
import {
  ADSENSE_RUNTIME_REASONS,
  getAdSenseRuntimeDecision,
  isAllowedLiveAdsHostname,
} from './adRuntimeGuards';

function createEnvironment(hostname) {
  return { window: { location: { hostname } } };
}

function createConfig(overrides = {}) {
  return {
    ...adsConfig,
    ...overrides,
    runtime: { ...adsConfig.runtime, ...(overrides.runtime || {}) },
    adsense: {
      ...adsConfig.adsense,
      publisherId: 'ca-pub-1133564146278621',
      liveAdsEnabled: true,
      scriptEnabled: true,
      ...(overrides.adsense || {}),
    },
    placements: {
      ...adsConfig.placements,
      dashboardMain: {
        ...adsConfig.placements.dashboardMain,
        enabled: true,
        adsenseSlotId: '1111111111',
      },
      ...(overrides.placements || {}),
    },
  };
}

describe('adRuntimeGuards', () => {
  it('allows live AdSense only on approved production hosts when configured', () => {
    const config = createConfig();
    expect(isAllowedLiveAdsHostname('fitmacros.app', config)).toBe(true);
    expect(isAllowedLiveAdsHostname('www.fitmacros.app', config)).toBe(true);
    expect(getAdSenseRuntimeDecision({
      placementKey: 'dashboardMain',
      environment: createEnvironment('fitmacros.app'),
      config,
    })).toMatchObject({ allowed: true, reason: ADSENSE_RUNTIME_REASONS.ALLOWED });
  });

  it('blocks live AdSense while the global live switch is off', () => {
    const config = createConfig({ adsense: { liveAdsEnabled: false } });
    expect(getAdSenseRuntimeDecision({
      placementKey: 'dashboardMain',
      environment: createEnvironment('fitmacros.app'),
      config,
    })).toMatchObject({ allowed: false, reason: ADSENSE_RUNTIME_REASONS.LIVE_DISABLED });
  });

  it('blocks localhost, WebContainer, preview, staging, and unknown hosts', () => {
    const config = createConfig();
    const blockedCases = [
      ['localhost', ADSENSE_RUNTIME_REASONS.LOCALHOST],
      ['127.0.0.1', ADSENSE_RUNTIME_REASONS.LOCALHOST],
      ['abc.local-credentialless.webcontainer.io', ADSENSE_RUNTIME_REASONS.WEB_CONTAINER],
      ['fitmacros-git-feature-owner.vercel.app', ADSENSE_RUNTIME_REASONS.PREVIEW_DEPLOYMENT],
      [['staging', 'fitmacros.app'].join('.'), ADSENSE_RUNTIME_REASONS.STAGING_HOST],
      ['example.com', ADSENSE_RUNTIME_REASONS.HOST_NOT_ALLOWED],
    ];

    blockedCases.forEach(([hostname, reason]) => {
      expect(getAdSenseRuntimeDecision({
        placementKey: 'dashboardMain',
        environment: createEnvironment(hostname),
        config,
      })).toMatchObject({ allowed: false, reason });
    });
  });

  it('blocks disabled or unconfigured placements', () => {
    const disabledConfig = createConfig({
      placements: {
        dashboardMain: {
          ...adsConfig.placements.dashboardMain,
          enabled: false,
          adsenseSlotId: '1111111111',
        },
      },
    });
    expect(getAdSenseRuntimeDecision({
      placementKey: 'dashboardMain',
      environment: createEnvironment('fitmacros.app'),
      config: disabledConfig,
    })).toMatchObject({ allowed: false, reason: ADSENSE_RUNTIME_REASONS.PLACEMENT_DISABLED });

    const unconfiguredConfig = createConfig({
      placements: {
        dashboardMain: {
          ...adsConfig.placements.dashboardMain,
          enabled: true,
          adsenseSlotId: '',
        },
      },
    });
    expect(getAdSenseRuntimeDecision({
      placementKey: 'dashboardMain',
      environment: createEnvironment('fitmacros.app'),
      config: unconfiguredConfig,
    })).toMatchObject({ allowed: false, reason: ADSENSE_RUNTIME_REASONS.ADSENSE_UNCONFIGURED });
  });
});
