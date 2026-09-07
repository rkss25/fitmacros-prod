import adsService from '../ads/adsService.web';
import analyticsService from '../analytics/analyticsService.web';
import billingService from '../billing/billingService.web';
import botProtectionService from '../bot-protection/botProtectionService.web';
import observabilityService from '../observability/observabilityService.web';
import { configureObservabilitySink } from '../observability/observabilitySink';

let configured = false;
let started = false;
let startPromise: Promise<Readonly<{ analytics: boolean; observability: boolean }>> | null = null;

export function configureWebPlatformIntegrations() {
  if (!configured) {
    configureObservabilitySink(observabilityService.implementation?.captureRecord || null);
    configured = true;
  }

  return getWebPlatformIntegrationStatus();
}

export function initializeWebPlatformIntegrations() {
  configureWebPlatformIntegrations();

  if (startPromise) return startPromise;

  startPromise = (async () => {
    const analytics = Boolean(analyticsService.implementation?.initAnalyticsRuntime());
    const observability = Boolean(await observabilityService.implementation?.initialize());
    started = true;
    return Object.freeze({ analytics, observability });
  })();

  return startPromise;
}

export function getWebPlatformIntegrationStatus() {
  return Object.freeze({
    configured,
    started,
    billing: billingService.status,
    ads: adsService.status,
    analytics: analyticsService.status,
    botProtection: botProtectionService.status,
    observability: observabilityService.status,
  });
}
