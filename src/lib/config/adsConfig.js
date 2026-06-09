const AD_SLOT_HEIGHTS = {
  compact: 84,
};

function normalizePlacementConfig(config = {}) {
  const compact = config.compact !== false;
  const fallbackHeight = compact ? AD_SLOT_HEIGHTS.compact : 132;
  const minHeight = Number.isFinite(config.minHeight)
    ? Number(config.minHeight)
    : fallbackHeight;
  const maxHeight = Number.isFinite(config.maxHeight)
    ? Number(config.maxHeight)
    : minHeight;

  return {
    enabled: Boolean(config.enabled),
    screen: String(config.screen || '').trim(),
    title: String(config.title || '').trim(),
    description: String(config.description || '').trim(),
    compact,
    minHeight,
    maxHeight,
    adsenseSlotId: String(config.adsenseSlotId || '').trim(),
    ignorePremiumGate: Boolean(config.ignorePremiumGate),
  };
}

export const adsConfig = {
  enabled: true,
  webProvider: 'adsense',
  qa: {
    previewPlaceholdersByDefault: true,
  },
  placements: {
    dashboardMain: normalizePlacementConfig({
      enabled: true,
      screen: 'Today',
      compact: true,
      minHeight: AD_SLOT_HEIGHTS.compact,
      maxHeight: AD_SLOT_HEIGHTS.compact,
      title: 'Sponsored',
      description: 'Reserved space',
      adsenseSlotId: '8332511736',
    }),
    historyMain: normalizePlacementConfig({
      enabled: true,
      screen: 'History',
      compact: true,
      minHeight: AD_SLOT_HEIGHTS.compact,
      maxHeight: AD_SLOT_HEIGHTS.compact,
      title: 'Sponsored',
      description: 'Reserved space',
      adsenseSlotId: '8332511736',
    }),
    insightsMain: normalizePlacementConfig({
      enabled: true,
      screen: 'Insights',
      compact: true,
      minHeight: AD_SLOT_HEIGHTS.compact,
      maxHeight: AD_SLOT_HEIGHTS.compact,
      title: 'Sponsored',
      description: 'Reserved space',
      adsenseSlotId: '8332511736',
    }),
    quickLogAfterSticky: normalizePlacementConfig({
      enabled: true,
      screen: 'Quick Log',
      compact: true,
      minHeight: AD_SLOT_HEIGHTS.compact,
      maxHeight: AD_SLOT_HEIGHTS.compact,
      title: 'Sponsored',
      description: 'Reserved space',
      adsenseSlotId: '8332511736',
    }),
    templatesMain: normalizePlacementConfig({
      enabled: true,
      screen: 'Meals',
      compact: true,
      minHeight: AD_SLOT_HEIGHTS.compact,
      maxHeight: AD_SLOT_HEIGHTS.compact,
      title: 'Sponsored',
      description: 'Reserved space',
      adsenseSlotId: '8332511736',
    }),
    profileMain: normalizePlacementConfig({
      enabled: true,
      screen: 'Profile',
      compact: true,
      minHeight: AD_SLOT_HEIGHTS.compact,
      maxHeight: AD_SLOT_HEIGHTS.compact,
      title: 'Sponsored',
      description: 'Reserved space',
      adsenseSlotId: '8332511736',
    }),
  },
  premiumGating: {
    enabled: true,
    hideAdsForAdFreeUsers: true,
  },
  adsense: {
    publisherId: 'ca-pub-1133564146278621',
    scriptEnabled: true,
    fallbackToPlaceholderWhenUnconfigured: true,
    responsive: true,
    adFormat: 'auto',
    fullWidthResponsive: true,
  },
  admob: {
    configured: false,
    note: 'AdMob is stored here for future mobile apps. This web repo does not render live AdMob inventory.',
    androidAppId: '',
    iosAppId: '',
    bannerUnitIds: {
      quickLogAfterSticky: '',
      dashboardMain: '',
      historyMain: '',
      templatesMain: '',
      profileMain: '',
    },
    testBannerUnitIds: {
      android: 'ca-app-pub-3940256099942544/6300978111',
      ios: 'ca-app-pub-3940256099942544/2934735716',
    },
  },
};

export function getAdPlacementConfig(placementKey) {
  return normalizePlacementConfig(adsConfig.placements?.[placementKey]);
}

export function getEnabledAdPlacementKeys() {
  return Object.keys(adsConfig.placements || {}).filter((placementKey) => (
    getAdPlacementConfig(placementKey).enabled
  ));
}

export function shouldRenderAdPlacement(placementKey) {
  if (!adsConfig.enabled) {
    return false;
  }

  return getAdPlacementConfig(placementKey).enabled;
}

export function getResolvedWebAdProvider() {
  const provider = String(adsConfig.webProvider || 'placeholder')
    .trim()
    .toLowerCase();
  return provider === 'adsense' ? 'adsense' : 'placeholder';
}

export function isAdSenseConfiguredForPlacement(placementKey) {
  const publisherId = String(adsConfig.adsense?.publisherId || '').trim();
  const slotId = getAdPlacementConfig(placementKey).adsenseSlotId;
  return Boolean(publisherId && slotId);
}

export function shouldHideAdsForPremiumUser(hasAdFreeAccess) {
  if (!adsConfig.enabled) {
    return true;
  }

  if (!adsConfig.premiumGating?.enabled) {
    return false;
  }

  if (adsConfig.premiumGating?.hideAdsForAdFreeUsers === false) {
    return false;
  }

  return Boolean(hasAdFreeAccess);
}

export function shouldRenderAdPlacementForViewer(placementKey, options = {}) {
  if (!shouldRenderAdPlacement(placementKey)) {
    return false;
  }

  const placement = getAdPlacementConfig(placementKey);
  if (placement.ignorePremiumGate) {
    return true;
  }

  return !shouldHideAdsForPremiumUser(options.hasAdFreeAccess);
}
