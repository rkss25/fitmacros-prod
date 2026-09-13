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

function getConfiguredSchemes(config = {}) {
  const configured = [];
  const append = (value) => {
    if (Array.isArray(value)) {
      value.forEach(append);
      return;
    }

    const scheme = typeof value === 'string' ? value.trim() : '';
    if (scheme && !configured.includes(scheme)) configured.push(scheme);
  };

  append(config.scheme);
  append(config.android?.scheme);
  return configured;
}

function intentFilterHasScheme(intentFilter, scheme) {
  const data = Array.isArray(intentFilter?.data) ? intentFilter.data : [];
  return data.some((entry) => entry?.$?.['android:scheme'] === scheme);
}

function ensureSchemeIntentFilter(mainActivity, scheme) {
  if (!Array.isArray(mainActivity['intent-filter'])) mainActivity['intent-filter'] = [];
  if (mainActivity['intent-filter'].some((intentFilter) => intentFilterHasScheme(intentFilter, scheme))) return;

  mainActivity['intent-filter'].push({
    action: [{ $: { 'android:name': 'android.intent.action.VIEW' } }],
    category: [
      { $: { 'android:name': 'android.intent.category.DEFAULT' } },
      { $: { 'android:name': 'android.intent.category.BROWSABLE' } },
    ],
    data: [{ $: { 'android:scheme': scheme } }],
  });
}

module.exports = function withRevenueCatAndroidLaunchMode(config) {
  const configuredSchemes = getConfiguredSchemes(config);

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

    // Expo's built-in Android scheme plugin only injects custom URI schemes into a
    // singleTask activity. RevenueCat requires us not to use singleTask, so this
    // compatibility plugin owns the equivalent VIEW/DEFAULT/BROWSABLE filter for
    // each configured fitmacros scheme while leaving HTTPS App Links untouched.
    configuredSchemes.forEach((scheme) => ensureSchemeIntentFilter(mainActivity, scheme));

    return nextConfig;
  });
};
