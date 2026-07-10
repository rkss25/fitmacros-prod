import { adsConfig } from '../config/adsConfig';
import { getIsCapacitorNativeContext } from '../pwa/isPwaContext';
export const ADSENSE_RUNTIME_REASONS = {
  ALLOWED: 'allowed', ADS_DISABLED: 'ads-disabled', LIVE_DISABLED: 'live-disabled', SCRIPT_DISABLED: 'script-disabled', PLACEMENT_DISABLED: 'placement-disabled', NATIVE_SHELL: 'native-shell', MISSING_HOSTNAME: 'missing-hostname', LOCALHOST: 'localhost', WEB_CONTAINER: 'web-container', STAGING_HOST: 'staging-host', PREVIEW_DEPLOYMENT: 'preview-deployment', HOST_NOT_ALLOWED: 'host-not-allowed', ADSENSE_UNCONFIGURED: 'adsense-unconfigured',
};
function getRuntimeWindow(environment = globalThis) { if (environment?.window) return environment.window; if (typeof window !== 'undefined') return window; return null; }
export function getAdRuntimeHostname(environment = globalThis) { const runtimeWindow = getRuntimeWindow(environment); const hostname = runtimeWindow?.location?.hostname || environment?.location?.hostname || ''; return String(hostname).trim().toLowerCase(); }
export function isLocalhostAdsRuntime(hostname = '') { const h = String(hostname).trim().toLowerCase(); return h === 'localhost' || h === '127.0.0.1'; }
export function isWebContainerAdsRuntime(hostname = '') { const h = String(hostname).trim().toLowerCase(); return h.endsWith('.local-credentialless.webcontainer.io') || h.endsWith('.webcontainer.io') || h.endsWith('.webcontainer-api.io') || h.endsWith('.stackblitz.io') || h === 'stackblitz.io'; }
export function isBlockedStagingAdsRuntime(hostname = '') { const h = String(hostname).trim().toLowerCase(); const blockedStagingHostname = ['staging', 'fitmacros.app'].join('.'); return h === blockedStagingHostname; }
export function isPreviewDeploymentAdsRuntime(hostname = '') { const h = String(hostname).trim().toLowerCase(); return h.endsWith('.vercel.app') || h.includes('-git-') || h.includes('-preview-'); }
export function isAllowedLiveAdsHostname(hostname = '', config = adsConfig) { const h = String(hostname).trim().toLowerCase(); const allowed = Array.isArray(config.runtime?.allowedLiveHostnames) ? config.runtime.allowedLiveHostnames : []; return allowed.map((v) => String(v).trim().toLowerCase()).includes(h); }
export function getAdSenseRuntimeDecision({ placementKey = '', environment = globalThis, config = adsConfig } = {}) {
  if (!config.enabled) return { allowed: false, reason: ADSENSE_RUNTIME_REASONS.ADS_DISABLED };
  if (!config.adsense?.liveAdsEnabled) return { allowed: false, reason: ADSENSE_RUNTIME_REASONS.LIVE_DISABLED };
  if (config.adsense?.scriptEnabled === false) return { allowed: false, reason: ADSENSE_RUNTIME_REASONS.SCRIPT_DISABLED };
  const placement = config.placements?.[placementKey];
  if (!placementKey || !placement?.enabled) return { allowed: false, reason: ADSENSE_RUNTIME_REASONS.PLACEMENT_DISABLED };
  if (config.runtime?.blockNativeShell !== false && getIsCapacitorNativeContext(environment)) return { allowed: false, reason: ADSENSE_RUNTIME_REASONS.NATIVE_SHELL };
  const hostname = getAdRuntimeHostname(environment);
  if (!hostname) return { allowed: false, reason: ADSENSE_RUNTIME_REASONS.MISSING_HOSTNAME };
  if (config.runtime?.blockLocalhost !== false && isLocalhostAdsRuntime(hostname)) return { allowed: false, reason: ADSENSE_RUNTIME_REASONS.LOCALHOST, hostname };
  if (config.runtime?.blockWebContainers !== false && isWebContainerAdsRuntime(hostname)) return { allowed: false, reason: ADSENSE_RUNTIME_REASONS.WEB_CONTAINER, hostname };
  if (config.runtime?.blockStaging !== false && isBlockedStagingAdsRuntime(hostname)) return { allowed: false, reason: ADSENSE_RUNTIME_REASONS.STAGING_HOST, hostname };
  if (config.runtime?.blockPreviewDeployments !== false && isPreviewDeploymentAdsRuntime(hostname)) return { allowed: false, reason: ADSENSE_RUNTIME_REASONS.PREVIEW_DEPLOYMENT, hostname };
  if (!isAllowedLiveAdsHostname(hostname, config)) return { allowed: false, reason: ADSENSE_RUNTIME_REASONS.HOST_NOT_ALLOWED, hostname };
  const publisherId = String(config.adsense?.publisherId || '').trim();
  const slotId = String(placement.adsenseSlotId || '').trim();
  if (!publisherId || !slotId) return { allowed: false, reason: ADSENSE_RUNTIME_REASONS.ADSENSE_UNCONFIGURED, hostname };
  return { allowed: true, reason: ADSENSE_RUNTIME_REASONS.ALLOWED, hostname };
}
export function canLoadLiveAdSense(options = {}) { return getAdSenseRuntimeDecision(options).allowed; }
