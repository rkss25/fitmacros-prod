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
      'Unlock deeper nutrition trends, adherence patterns, and consistency signals.',
  },
  [featureKeys.charts]: {
    key: featureKeys.charts,
    title: 'Charts',
    shortLabel: 'Charts',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description:
      'See deeper chart views, trend movement, and consistency patterns with Premium.',
  },
  [featureKeys.unlimitedHistory]: {
    key: featureKeys.unlimitedHistory,
    title: 'Extended history',
    shortLabel: 'History',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description:
      'Review your full logging timeline instead of the free-plan 14 day window.',
    freeLimit: FREE_HISTORY_DAYS,
    limitUnit: 'days',
  },
  [featureKeys.historyAdjustment]: {
    key: featureKeys.historyAdjustment,
    title: 'History adjustment',
    shortLabel: 'Adjustment',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description:
      'Correct previous days accurately with adjustment totals and day rebalancing.',
  },
  [featureKeys.unlimitedTemplates]: {
    key: featureKeys.unlimitedTemplates,
    title: 'Unlimited saved templates',
    shortLabel: 'Templates',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description:
      'Save more reusable meal templates without hitting the free-plan library cap.',
    freeLimit: FREE_TEMPLATE_LIMIT,
    limitUnit: 'templates',
  },
  [featureKeys.autoLog]: {
    key: featureKeys.autoLog,
    title: 'Auto-log',
    shortLabel: 'Auto-log',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description:
      'Schedule repeat meals automatically so your recurring routine logs itself.',
  },
  [featureKeys.simulator]: {
    key: featureKeys.simulator,
    title: 'Simulator',
    shortLabel: 'Simulator',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description:
      'Plan and simulate your macro strategy before you commit to it.',
  },
  [featureKeys.exports]: {
    key: featureKeys.exports,
    title: 'Exports',
    shortLabel: 'Exports',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description:
      'Export your nutrition history for deeper review outside the app.',
  },
  [featureKeys.aiCoaching]: {
    key: featureKeys.aiCoaching,
    title: 'AI coaching',
    shortLabel: 'AI coaching',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description:
      'Receive more advanced coaching guidance based on your nutrition data.',
  },
  [featureKeys.adFree]: {
    key: featureKeys.adFree,
    title: 'Ad-free experience',
    shortLabel: 'Ad-free',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description: 'Remove ads across the app for a cleaner premium experience.',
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
      [featureKeys.autoLog]: true,
      [featureKeys.simulator]: true,
      [featureKeys.adFree]: true,
    };
  }

  return {
    [featureKeys.advancedInsights]: false,
    [featureKeys.charts]: false,
    [featureKeys.unlimitedHistory]: false,
    [featureKeys.historyAdjustment]: false,
    [featureKeys.unlimitedTemplates]: false,
    [featureKeys.exports]: false,
    [featureKeys.aiCoaching]: false,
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
