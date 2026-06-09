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
      'Unlock longer insight ranges and clearer trend views so you can spot patterns faster.',
  },
  [featureKeys.charts]: {
    key: featureKeys.charts,
    title: 'Charts',
    shortLabel: 'Charts',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description:
      'Open the full insight range to compare trends, consistency, and macro movement over time.',
  },
  [featureKeys.unlimitedHistory]: {
    key: featureKeys.unlimitedHistory,
    title: 'Extended history',
    shortLabel: 'History',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description:
      'Keep your full logging timeline available so you can review progress beyond the free 1W view.',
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
      'Save more reusable meals so repeat logging stays fast as your routine grows.',
    freeLimit: FREE_TEMPLATE_LIMIT,
    limitUnit: 'templates',
  },
  [featureKeys.autoLog]: {
    key: featureKeys.autoLog,
    title: 'Auto-log',
    shortLabel: 'Auto-log',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description:
      'Let recurring meals log automatically so routine days take less effort.',
  },
  [featureKeys.simulator]: {
    key: featureKeys.simulator,
    title: 'Simulator',
    shortLabel: 'Simulator',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description:
      'Test target changes and see projected outcomes before adjusting your plan.',
  },
  [featureKeys.exports]: {
    key: featureKeys.exports,
    title: 'Exports',
    shortLabel: 'Exports',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description:
      'Download clean reports when you want to review or share your nutrition progress.',
  },
  [featureKeys.aiCoaching]: {
    key: featureKeys.aiCoaching,
    title: 'AI coaching',
    shortLabel: 'AI coaching',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description:
      'Get deeper guidance that connects your targets, habits, and progress patterns.',
  },
  [featureKeys.adFree]: {
    key: featureKeys.adFree,
    title: 'Ad-free experience',
    shortLabel: 'Ad-free',
    requiredPlan: PLAN_VALUES.PREMIUM,
    description: 'Keep the app focused with an ad-free Premium workspace.',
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
    [featureKeys.historyAdjustment]: true,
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
