const AD_SLOT_HEIGHTS = { compact: 84 };
const ADSENSE_PUBLISHER_ID_ENV_KEY = 'VITE_ADSENSE_PUBLISHER_ID';
const ADSENSE_LIVE_ENABLED_ENV_KEY = 'VITE_ADSENSE_LIVE_ENABLED';
const ADSENSE_SLOT_ENV_KEYS = {
  dashboardMain: 'VITE_ADSENSE_SLOT_DASHBOARD_MAIN',
  historyMain: 'VITE_ADSENSE_SLOT_HISTORY_MAIN',
  insightsMain: 'VITE_ADSENSE_SLOT_INSIGHTS_MAIN',
  quickLogAfterSticky: 'VITE_ADSENSE_SLOT_QUICK_LOG_AFTER_STICKY',
  templatesMain: 'VITE_ADSENSE_SLOT_TEMPLATES_MAIN',
};
function readEnvValue(key, fallback = '') {
  const viteValue = import.meta.env?.[key];
  if (viteValue !== undefined && viteValue !== null && String(viteValue).trim() !== '') return String(viteValue).trim();
  if (typeof process !== 'undefined') {
    const processValue = process.env?.[key];
    if (processValue !== undefined && processValue !== null && String(processValue).trim() !== '') return String(processValue).trim();
  }
  return fallback;
}
function readBooleanEnvValue(key, fallback = false) {
  const rawValue = readEnvValue(key, fallback ? 'true' : 'false').toLowerCase();
  return rawValue === 'true' || rawValue === '1' || rawValue === 'yes' || rawValue === 'on';
}
function normalizePlacementConfig(config = {}) {
  const compact = config.compact !== false;
  const fallbackHeight = compact ? AD_SLOT_HEIGHTS.compact : 132;
  const minHeight = Number.isFinite(config.minHeight) ? Number(config.minHeight) : fallbackHeight;
  const maxHeight = Number.isFinite(config.maxHeight) ? Number(config.maxHeight) : minHeight;
  return {
    enabled: Boolean(config.enabled),
    screen: String(config.screen || '').trim(),
    title: String(config.title || '').trim(),
    description: String(config.description || '').trim(),
    compact,
    minHeight,
    maxHeight,
    adsenseSlotEnvVar: String(config.adsenseSlotEnvVar || '').trim(),
    adsenseSlotId: String(config.adsenseSlotId || '').trim(),
    ignorePremiumGate: Boolean(config.ignorePremiumGate),
  };
}
function createAdSensePlacementConfig(placementKey, config = {}) {
  const slotEnvVar = ADSENSE_SLOT_ENV_KEYS[placementKey] || '';
  return normalizePlacementConfig({ ...config, adsenseSlotEnvVar: slotEnvVar, adsenseSlotId: readEnvValue(slotEnvVar, '') });
}
export const adsConfig = {
  enabled: true,
  webProvider: 'adsense',
  qa: { previewPlaceholdersByDefault: true },
  runtime: {
    allowedLiveHostnames: ['fitmacros.app', 'www.fitmacros.app'],
    blockNativeShell: true,
    blockLocalhost: true,
    blockWebContainers: true,
    blockStaging: true,
    blockPreviewDeployments: true,
  },
  placements: {
    dashboardMain: createAdSensePlacementConfig('dashboardMain', { enabled: true, screen: 'Today', compact: true, minHeight: AD_SLOT_HEIGHTS.compact, maxHeight: AD_SLOT_HEIGHTS.compact, title: 'Sponsored', description: 'Reserved space' }),
    historyMain: createAdSensePlacementConfig('historyMain', { enabled: true, screen: 'History', compact: true, minHeight: AD_SLOT_HEIGHTS.compact, maxHeight: AD_SLOT_HEIGHTS.compact, title: 'Sponsored', description: 'Reserved space' }),
    insightsMain: createAdSensePlacementConfig('insightsMain', { enabled: true, screen: 'Insights', compact: true, minHeight: AD_SLOT_HEIGHTS.compact, maxHeight: AD_SLOT_HEIGHTS.compact, title: 'Sponsored', description: 'Reserved space' }),
    quickLogAfterSticky: createAdSensePlacementConfig('quickLogAfterSticky', { enabled: true, screen: 'Quick Log', compact: true, minHeight: AD_SLOT_HEIGHTS.compact, maxHeight: AD_SLOT_HEIGHTS.compact, title: 'Sponsored', description: 'Reserved space' }),
    templatesMain: createAdSensePlacementConfig('templatesMain', { enabled: true, screen: 'Meals', compact: true, minHeight: AD_SLOT_HEIGHTS.compact, maxHeight: AD_SLOT_HEIGHTS.compact, title: 'Sponsored', description: 'Reserved space' }),
  },
  premiumGating: { enabled: true, hideAdsForAdFreeUsers: true },
  adsense: {
    publisherId: readEnvValue(ADSENSE_PUBLISHER_ID_ENV_KEY, 'ca-pub-1133564146278621'),
    publisherIdEnvVar: ADSENSE_PUBLISHER_ID_ENV_KEY,
    liveAdsEnabled: readBooleanEnvValue(ADSENSE_LIVE_ENABLED_ENV_KEY, false),
    liveAdsEnabledEnvVar: ADSENSE_LIVE_ENABLED_ENV_KEY,
    scriptEnabled: true,
    fallbackToPlaceholderWhenUnconfigured: false,
    responsive: true,
    adFormat: 'auto',
    fullWidthResponsive: true,
  },
  admob: {
    configured: false,
    note: 'AdMob is stored here for future mobile apps. This web repo does not render live AdMob inventory.',
    androidAppId: '', iosAppId: '',
    bannerUnitIds: { quickLogAfterSticky: '', dashboardMain: '', historyMain: '', templatesMain: '' },
    testBannerUnitIds: { android: 'ca-app-pub-3940256099942544/6300978111', ios: 'ca-app-pub-3940256099942544/2934735716' },
  },
};
export function getAdPlacementConfig(placementKey) { return normalizePlacementConfig(adsConfig.placements?.[placementKey]); }
export function getEnabledAdPlacementKeys() { return Object.keys(adsConfig.placements || {}).filter((placementKey) => getAdPlacementConfig(placementKey).enabled); }
export function getAdsenseSlotEnvironmentKey(placementKey) { return ADSENSE_SLOT_ENV_KEYS[placementKey] || ''; }
export function shouldRenderAdPlacement(placementKey) { if (!adsConfig.enabled) return false; return getAdPlacementConfig(placementKey).enabled; }
export function getResolvedWebAdProvider() { const provider = String(adsConfig.webProvider || 'placeholder').trim().toLowerCase(); return provider === 'adsense' ? 'adsense' : 'placeholder'; }
export function isAdSenseConfiguredForPlacement(placementKey) { const publisherId = String(adsConfig.adsense?.publisherId || '').trim(); const slotId = getAdPlacementConfig(placementKey).adsenseSlotId; return Boolean(publisherId && slotId); }
export function shouldHideAdsForPremiumUser(hasAdFreeAccess) {
  if (!adsConfig.enabled) return true;
  if (!adsConfig.premiumGating?.enabled) return false;
  if (adsConfig.premiumGating?.hideAdsForAdFreeUsers === false) return false;
  return Boolean(hasAdFreeAccess);
}
export function shouldRenderAdPlacementForViewer(placementKey, options = {}) {
  if (!shouldRenderAdPlacement(placementKey)) return false;
  const placement = getAdPlacementConfig(placementKey);
  if (placement.ignorePremiumGate) return true;
  return !shouldHideAdsForPremiumUser(options.hasAdFreeAccess);
}
