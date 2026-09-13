import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
let failed = false;
function read(rel){ const p=path.join(root,rel); if(!fs.existsSync(p)){ console.error('FAIL missing',rel); failed=true; return ''; } return fs.readFileSync(p,'utf8'); }
function check(rel, needles=[], excludes=[]){ const text=read(rel); for(const n of needles){ if(!text.includes(n)){console.error(`FAIL ${rel} missing ${n}`); failed=true;} else console.log(`PASS ${rel} includes ${n}`);} for(const n of excludes){ if(text.includes(n)){console.error(`FAIL ${rel} must exclude ${n}`); failed=true;} else console.log(`PASS ${rel} excludes ${n}`);} }
const pkg=JSON.parse(read('package.json')||'{}');
for(const [name,version] of Object.entries({'@react-native-firebase/analytics':'26.4.0','@react-native-firebase/crashlytics':'26.4.0','expo-notifications':'~57.0.17'})){ if(pkg.dependencies?.[name]!==version){console.error('FAIL dependency',name);failed=true;}else console.log('PASS dependency',name,version); }
check('firebase.json',['analytics_auto_collection_enabled','crashlytics_auto_collection_enabled']);
check('app.config.ts',["'expo-notifications'","enableBackgroundRemoteNotifications: false"]);
check('src/platform/analytics/analyticsService.native.ts',['@react-native-firebase/analytics','setAnalyticsCollectionEnabled','subscribeConsent','dispatchNativeAnalyticsRecord'],['window.','document.']);
check('src/platform/observability/observabilityService.native.ts',['@react-native-firebase/crashlytics','setCrashlyticsCollectionEnabled','recordError',"record?.type === 'analytics'"],['@sentry/','window.']);
check('src/runtime/platform/NativePlatformBootstrap.native.tsx',['configureObservabilitySink','dispatchNativeAnalyticsRecord','initializeNativeAnalyticsRuntime','initializeRuntime']);
check('src/lib/hooks/useConsentPreferences.native.ts',['storageService','saveUserPreferences','CONSENT_STORAGE_KEY'].filter(Boolean));
check('src/features/profile/native/ProfileNativeScreen.tsx',['Privacy preferences','Analytics consent','Marketing and personalization consent']);
check('src/platform/notifications/notificationsService.native.ts',['expo-notifications','requestPermissionsAsync','scheduleNotificationAsync','getExpoPushTokenAsync','addNotificationResponseReceivedListener']);
check('src/features/native/screens/NotificationsNativeScreen.tsx',['Daily logging reminder','Account alerts','saveNativeNotificationPreferences','registerCurrentNativePushToken']);
check('src/lib/firebase/notificationsRepo.native.ts',['registerNativePushToken','unregisterNativePushToken','getNativeNotificationPreferences']);
check('src/runtime/auth/AuthSessionProvider.native.tsx',['unregisterCurrentNativePushToken']);
check('src/runtime/native/NativeProductRuntime.tsx',['setNativeAnalyticsIdentity','setNativeCrashIdentity']);
check('src/runtime/native/NativeProductRuntime.web.tsx',['PropsWithChildren','return children'],['billingService.native','analyticsService.native','observabilityService.native','@react-native-firebase/','react-native-purchases']);
check('functions/nativeNotificationHelpers.js',['normalizeNativeNotificationPreferences','buildExpoPushMessage','DeviceNotRegistered']);
check('functions/index.js',['exports.getNativeNotificationPreferences','exports.saveNativeNotificationPreferences','exports.registerNativePushToken','exports.unregisterNativePushToken','nativePushTokens','deleteNativePushTokensForUser','sendNativeAccountAlert']);
check('src/platform/analytics/analyticsService.web.ts',[],['@react-native-firebase/analytics']);
check('src/platform/observability/observabilityService.web.ts',[],['@react-native-firebase/crashlytics']);
check('docs/migration/react-native/NATIVE-PRIVACY-DISCLOSURE-SOURCE-MAP.md',['Firebase Analytics','Crashlytics','Expo Notifications','RevenueCat']);
for(const dir of ['ios','android']) if(fs.existsSync(path.join(root,dir))){console.error('FAIL generated root present',dir);failed=true;} else console.log('PASS generated root absent',dir);
if(failed) process.exit(1);
console.log('\nPhase 2J native analytics/crash/notifications/consent source audit passed.');
