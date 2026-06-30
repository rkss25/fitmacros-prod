export const PLAN_VALUES = {
  FREE: 'free',
  PREMIUM: 'premium',
};

export const featureKeys = {
  advancedInsights: 'advancedInsights',
  charts: 'charts',
  unlimitedHistory: 'unlimitedHistory',
  historyAdjustment: 'historyAdjustment',
  unlimitedTemplates: 'unlimitedTemplates',
  exports: 'exports',
  aiCoaching: 'aiCoaching',
  foodPhotoScan: 'foodPhotoScan',
  autoLog: 'autoLog',
  simulator: 'simulator',
  adFree: 'adFree',
};

export const FREE_TEMPLATE_LIMIT = 10;
export const FREE_HISTORY_DAYS = 14;
export const FREE_TEMPLATE_MANAGEMENT_WEEKLY_LIMIT = 10;

const FEATURE_DEFINITIONS = {
  [featureKeys.advancedInsights]: {
    key: featureKeys.advancedInsights,
    title: 'Advanced insights',
    shortLabel: 'Insights',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description:
      'Unlock Premium to use full insight ranges, trend charts, planning tools, exports, and an ad-free workspace.',
  },
  [featureKeys.charts]: {
    key: featureKeys.charts,
    title: 'Charts',
    shortLabel: 'Charts',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description:
      'Unlock Premium to compare full trends, spot macro patterns faster, and keep an ad-free workspace.',
  },
  [featureKeys.unlimitedHistory]: {
    key: featureKeys.unlimitedHistory,
    title: 'Extended history',
    shortLabel: 'History',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description:
      'Unlock Premium to review every logged day, use full insights, and keep long-term progress easy to track.',
    freeLimit: FREE_HISTORY_DAYS,
    limitUnit: 'days',
  },
  [featureKeys.historyAdjustment]: {
    key: featureKeys.historyAdjustment,
    title: 'History adjustment',
    shortLabel: 'Adjustment',
    requiredPlan: PLAN_VALUES.FREE,
    description:
      'Correct previous days accurately with adjustment totals and day rebalancing.',
  },
  [featureKeys.unlimitedTemplates]: {
    key: featureKeys.unlimitedTemplates,
    title: 'Unlimited saved templates',
    shortLabel: 'Templates',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description:
      'Unlock Premium to save unlimited repeat meals, speed up logging, and keep routine days effortless.',
    freeLimit: FREE_TEMPLATE_LIMIT,
    limitUnit: 'templates',
  },
  [featureKeys.autoLog]: {
    key: featureKeys.autoLog,
    title: 'Auto-log',
    shortLabel: 'Auto-log',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description:
      'Unlock Premium to auto-log recurring meals, save time, and keep repeat days consistent.',
  },
  [featureKeys.simulator]: {
    key: featureKeys.simulator,
    title: 'Simulator',
    shortLabel: 'Simulator',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description:
      'Unlock Premium to plan target changes with Simulator, use full ranges, exports, and an ad-free workspace.',
  },
  [featureKeys.exports]: {
    key: featureKeys.exports,
    title: 'Exports',
    shortLabel: 'Exports',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description:
      'Unlock Premium to export clean progress reports, review full ranges, and keep your workspace ad-free.',
  },
  [featureKeys.aiCoaching]: {
    key: featureKeys.aiCoaching,
    title: 'AI coaching',
    shortLabel: 'AI coaching',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description:
      'Unlock Premium to use deeper guidance across targets, habits, trends, and planning tools.',
  },
  [featureKeys.foodPhotoScan]: {
    key: featureKeys.foodPhotoScan,
    title: 'Food photo scan',
    shortLabel: 'Scan',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description:
      'Unlock Premium to estimate calories and macros from food photos while keeping every result editable.',
  },
  [featureKeys.adFree]: {
    key: featureKeys.adFree,
    title: 'Ad-free experience',
    shortLabel: 'Ad-free',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description: 'Unlock Premium to keep fitmacros focused, ad-free, and easier to use every day.',
  },
};

export function normalizePlanValue(plan = PLAN_VALUES.FREE) {
  return plan === PLAN_VALUES.PREMIUM ? PLAN_VALUES.PREMIUM : PLAN_VALUES.FREE;
}

export function isPremiumPlan(plan = PLAN_VALUES.FREE) {
  return normalizePlanValue(plan) === PLAN_VALUES.PREMIUM;
}

export function getFeatureDefinition(featureKey) {
  return (
    FEATURE_DEFINITIONS[featureKey] || {
      key: featureKey,
      title: 'Premium feature',
      shortLabel: 'Premium',
      requiredPlan: PLAN_VALUES.PREMIUM,
      description: 'This feature becomes available with Premium.',
    }
  );
}

export function getPlanEntitlements(plan = PLAN_VALUES.FREE) {
  if (isPremiumPlan(plan)) {
    return {
      [featureKeys.advancedInsights]: true,
      [featureKeys.charts]: true,
      [featureKeys.unlimitedHistory]: true,
      [featureKeys.historyAdjustment]: true,
      [featureKeys.unlimitedTemplates]: true,
      [featureKeys.exports]: true,
      [featureKeys.aiCoaching]: true,
      [featureKeys.foodPhotoScan]: true,
      [featureKeys.autoLog]: true,
      [featureKeys.simulator]: true,
      [featureKeys.adFree]: true,
    };
  }

  return {
    [featureKeys.advancedInsights]: false,
    [featureKeys.charts]: false,
    [featureKeys.unlimitedHistory]: false,
    [featureKeys.historyAdjustment]: true,
    [featureKeys.unlimitedTemplates]: false,
    [featureKeys.exports]: false,
    [featureKeys.aiCoaching]: false,
    [featureKeys.foodPhotoScan]: false,
    [featureKeys.autoLog]: false,
    [featureKeys.simulator]: false,
    [featureKeys.adFree]: false,
  };
}

export function getFeatureLimit(featureKey, plan = PLAN_VALUES.FREE) {
  const normalizedPlan = normalizePlanValue(plan);
  const definition = getFeatureDefinition(featureKey);

  if (typeof definition.freeLimit !== 'number') {
    return null;
  }

  return normalizedPlan === PLAN_VALUES.PREMIUM
    ? Infinity
    : definition.freeLimit;
}

export function getUpgradePromptCopy(featureKey) {
  const definition = getFeatureDefinition(featureKey);

  return {
    title: definition.title,
    description: definition.description,
    requiredPlan: definition.requiredPlan,
    shortLabel: definition.shortLabel,
  };
}
