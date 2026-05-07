import { describe, expect, it } from 'vitest';

import { analyticsEvents } from '../observability/eventCatalog';
import { getRouteAnalyticsEventForPath } from './useAnalyticsContext';

describe('getRouteAnalyticsEventForPath', () => {
  it('maps key acquisition and app routes to dedicated analytics coverage events', () => {
    expect(getRouteAnalyticsEventForPath('/login')).toBe(analyticsEvents.loginViewed);
    expect(getRouteAnalyticsEventForPath('/today')).toBe(analyticsEvents.dashboardViewed);
    expect(getRouteAnalyticsEventForPath('/quick-log')).toBe(analyticsEvents.quickLogOpened);
    expect(getRouteAnalyticsEventForPath('/more')).toBe(analyticsEvents.moreOpened);
    expect(getRouteAnalyticsEventForPath('/templates')).toBe(analyticsEvents.templatesViewed);
    expect(getRouteAnalyticsEventForPath('/profile')).toBe(analyticsEvents.profileViewed);
    expect(getRouteAnalyticsEventForPath('/notifications')).toBe(analyticsEvents.notificationsViewed);
    expect(getRouteAnalyticsEventForPath('/projection-simulator')).toBe(analyticsEvents.projectionSimulatorOpened);
  });

  it('returns null for routes already covered elsewhere or routes without dedicated coverage', () => {
    expect(getRouteAnalyticsEventForPath('/')).toBeNull();
    expect(getRouteAnalyticsEventForPath('/history')).toBeNull();
    expect(getRouteAnalyticsEventForPath('/insights')).toBeNull();
    expect(getRouteAnalyticsEventForPath('/premium')).toBeNull();
    expect(getRouteAnalyticsEventForPath('/about')).toBeNull();
  });
});
