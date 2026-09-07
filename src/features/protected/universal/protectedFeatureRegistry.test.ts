import { describe, expect, it } from 'vitest';

import {
  AUTHENTICATED_FEATURE_ROUTE_DEFINITIONS,
  getAuthenticatedFeatureRouteDefinition,
  PHASE1I_NON_ROUTE_SURFACES,
  PHASE1I_REQUIREMENT_LABELS,
} from './protectedFeatureRegistry';

describe('Phase 1I protected feature registry', () => {
  it('covers every migrated onboarding/protected Expo route exactly once', () => {
    const paths = AUTHENTICATED_FEATURE_ROUTE_DEFINITIONS.map((route) => route.path);

    expect(paths).toEqual([
      '/onboarding',
      '/profile',
      '/today',
      '/history',
      '/quick-log',
      '/meals',
      '/insights',
      '/projection-simulator',
      '/premium',
      '/notifications',
      '/feedback',
      '/install-app',
      '/admin',
      '/wiki',
    ]);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it('maps route and non-route surfaces across all ten controlling Phase 1I requirements', () => {
    const requirements = new Set([
      ...AUTHENTICATED_FEATURE_ROUTE_DEFINITIONS.map((route) => route.requirement),
      ...PHASE1I_NON_ROUTE_SURFACES.map((surface) => surface.requirement),
    ]);

    expect([...requirements].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(Object.keys(PHASE1I_REQUIREMENT_LABELS)).toHaveLength(10);
  });

  it('keeps the native compile presentation descriptive rather than creating duplicate business logic', () => {
    const today = getAuthenticatedFeatureRouteDefinition('/today');
    const onboarding = getAuthenticatedFeatureRouteDefinition('/onboarding');

    expect(today?.webParityOwner).toBe('src/features/dashboard/DashboardScreen.jsx');
    expect(onboarding?.webParityOwner).toBe('src/features/profile/OnboardingFlowScreen.jsx');
    expect(getAuthenticatedFeatureRouteDefinition('/more')).toBeNull();
  });
});
