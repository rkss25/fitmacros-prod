import { useEffect } from 'react';

import { configureObservabilitySink } from '@/platform/observability/observabilitySink';
import observabilityService from '@/platform/observability/observabilityService.native';
import { dispatchNativeAnalyticsRecord, initializeNativeAnalyticsRuntime } from '@/platform/analytics/analyticsService.native';
import notificationsService from '@/platform/notifications/notificationsService.native';

export default function NativePlatformBootstrap() {
  useEffect(() => {
    let active = true;
    const capture = (record: Parameters<NonNullable<typeof observabilityService.implementation>['captureRecord']>[0]) => {
      if (record?.type === 'analytics') {
        void dispatchNativeAnalyticsRecord(record).catch(() => {});
        return true;
      }
      return Boolean(observabilityService.implementation?.captureRecord(record));
    };

    configureObservabilitySink(capture);
    void initializeNativeAnalyticsRuntime();
    void observabilityService.implementation?.initialize();
    const cleanupNotifications = notificationsService.implementation?.initializeRuntime?.();

    return () => {
      active = false;
      void active;
      configureObservabilitySink(null);
      cleanupNotifications?.();
    };
  }, []);

  return null;
}
