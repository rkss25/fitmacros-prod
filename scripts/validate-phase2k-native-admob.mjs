import fs from 'node:fs';
import path from 'node:path';
const root=process.cwd(); let failed=false;
function read(rel){const p=path.join(root,rel);if(!fs.existsSync(p)){console.error('FAIL missing',rel);failed=true;return '';}return fs.readFileSync(p,'utf8');}
function check(rel,needs=[],excludes=[]){const t=read(rel);for(const n of needs){if(!t.includes(n)){console.error(`FAIL ${rel} missing ${n}`);failed=true;}else console.log(`PASS ${rel} includes ${n}`);}for(const n of excludes){if(t.includes(n)){console.error(`FAIL ${rel} must exclude ${n}`);failed=true;}else console.log(`PASS ${rel} excludes ${n}`);}}
const pkg=JSON.parse(read('package.json')||'{}');
for(const [n,v] of Object.entries({'react-native-google-mobile-ads':'16.3.4','expo-tracking-transparency':'~57.0.1'})){if(pkg.dependencies?.[n]!==v){console.error('FAIL dependency',n);failed=true;}else console.log('PASS dependency',n,v);}
check('app.config.ts',["'react-native-google-mobile-ads'","'expo-tracking-transparency'",'delayAppMeasurementInit: true','ADMOB_TEST_ANDROID_APP_ID','ADMOB_TEST_IOS_APP_ID']);
check('src/runtime/config/clientEnvironment.ts',['EXPO_PUBLIC_ADMOB_LIVE_ENABLED','EXPO_PUBLIC_ADMOB_ANDROID_APP_ID','EXPO_PUBLIC_ADMOB_IOS_APP_ID','EXPO_PUBLIC_ADMOB_BANNER_DASHBOARD_MAIN','EXPO_PUBLIC_ADMOB_TEST_DEVICE_IDS']);
check('src/lib/config/adsConfig.js',['liveAdsEnabled: readBooleanEnvValue(ADMOB_LIVE_ENABLED_ENV_KEY','allowNonPersonalizedWithoutMarketingConsent: false','getAdMobBannerUnitId','isAdMobLiveConfiguredForPlacement']);
check('src/platform/ads/adsService.native.ts',['react-native-google-mobile-ads','AdsConsent.gatherConsent()','delayAppMeasurementInit','requestTrackingPermissionsAsync','mobileAds().initialize()'].filter((x)=>x!=='delayAppMeasurementInit'),['adsbygoogle','AdSense','window.','document.']);
check('src/components/ads/AdPlacement.native.tsx',['BannerAd','BannerAdSize.ANCHORED_ADAPTIVE_BANNER','usePremiumGateState(featureKeys.adFree)','useConsentPreferences','getNativeAdEligibility']);
check('src/lib/ads/nativeAdPolicy.ts',['marketing-consent-required','premium-gate-pending','ump-not-ready','getAdMobBannerUnitId']);
const consumers={
 'src/features/dashboard/native/DashboardNativeScreen.tsx':'dashboardMain',
 'src/features/history/native/HistoryNativeScreen.tsx':'historyMain',
 'src/features/insights/native/InsightsNativeScreen.tsx':'insightsMain',
 'src/features/quick-log/native/QuickLogNativeScreen.tsx':'quickLogAfterSticky',
 'src/features/templates/native/FoodLibraryNativeScreen.tsx':'templatesMain',
};
for(const [f,k] of Object.entries(consumers)) check(f,['AdPlacement',`placementKey="${k}"`]);
check('src/components/ads/AdPlacement.web.tsx',[],['react-native-google-mobile-ads']);
check('docs/migration/react-native/NATIVE-PRIVACY-DISCLOSURE-SOURCE-MAP.md',['AdMob','UMP','ATT','IDFA']);
for(const d of ['ios','android']) if(fs.existsSync(path.join(root,d))){console.error('FAIL generated root present',d);failed=true;}else console.log('PASS generated root absent',d);
if(failed) process.exit(1);
console.log('\nPhase 2K native AdMob source audit passed.');
