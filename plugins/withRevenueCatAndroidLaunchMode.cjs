const { withAndroidManifest } = require('expo/config-plugins');

function isMainActivity(activity = {}) {
  const name = String(activity?.$?.['android:name'] || '').trim();
  if (name === '.MainActivity' || name.endsWith('.MainActivity') || name === 'MainActivity') {
    return true;
  }

  return Array.isArray(activity['intent-filter']) && activity['intent-filter'].some((intentFilter) => {
    const actions = Array.isArray(intentFilter?.action) ? intentFilter.action : [];
    return actions.some((action) => action?.$?.['android:name'] === 'android.intent.action.MAIN');
  });
}

module.exports = function withRevenueCatAndroidLaunchMode(config) {
  return withAndroidManifest(config, (nextConfig) => {
    const application = nextConfig.modResults?.manifest?.application?.[0];
    const activities = Array.isArray(application?.activity) ? application.activity : [];
    const mainActivity = activities.find(isMainActivity);

    if (!mainActivity?.$) {
      throw new Error('RevenueCat config plugin could not find the Android MainActivity.');
    }

    // RevenueCat recommends standard or singleTop because purchase verification can
    // background the app. singleTop preserves the existing activity when possible
    // while avoiding the purchase-cancellation risk of singleTask.
    mainActivity.$['android:launchMode'] = 'singleTop';

    return nextConfig;
  });
};
