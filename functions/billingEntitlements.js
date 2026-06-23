const BILLING_ENTITLEMENT_KEYS = Object.freeze([
  'advancedInsights',
  'charts',
  'unlimitedHistory',
  'historyAdjustment',
  'unlimitedTemplates',
  'exports',
  'aiCoaching',
  'foodPhotoScan',
  'autoLog',
  'simulator',
  'adFree',
]);

const PREMIUM_ENTITLEMENTS = Object.freeze({
  advancedInsights: true,
  charts: true,
  unlimitedHistory: true,
  historyAdjustment: true,
  unlimitedTemplates: true,
  exports: true,
  aiCoaching: true,
  foodPhotoScan: true,
  autoLog: true,
  simulator: true,
  adFree: true,
});

const FREE_ENTITLEMENTS = Object.freeze({
  advancedInsights: false,
  charts: false,
  unlimitedHistory: false,
  historyAdjustment: true,
  unlimitedTemplates: false,
  exports: false,
  aiCoaching: false,
  foodPhotoScan: false,
  autoLog: false,
  simulator: false,
  adFree: false,
});

module.exports = {
  BILLING_ENTITLEMENT_KEYS,
  PREMIUM_ENTITLEMENTS,
  FREE_ENTITLEMENTS,
};
