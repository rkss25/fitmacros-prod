#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const read = (file) => fs.readFile(path.join(root, file), 'utf8');

function assert(condition, message) {
  if (!condition) {
    console.error(`PWA runtime validation failed: ${message}`);
    process.exitCode = 1;
  }
}

const [
  swSource,
  registerSource,
  updateSource,
  installSource,
  appShellSource,
  moreOverlaySource,
  vercelConfigSource,
  deploymentRecoverySource,
  runtimeFallbackSource,
  appSource,
  globalFeedbackLayerSource,
  mainSource,
] = await Promise.all([
  read('public/sw.js'),
  read('src/lib/pwa/registerServiceWorker.js'),
  read('src/lib/pwa/pwaUpdateEvents.js'),
  read('src/lib/pwa/installPromptStore.js'),
  read('src/components/layout/AppShell.jsx'),
  read('src/features/more/MoreOverlay.jsx'),
  read('vercel.json'),
  read('src/lib/runtime/deploymentUpdateRecovery.js'),
  read('src/components/system/RuntimeFallbackScreen.jsx'),
  read('src/app/App.jsx'),
  read('src/components/ui/GlobalFeedbackLayer.jsx'),
  read('src/main.jsx'),
]);
const vercelConfig = JSON.parse(vercelConfigSource);
const authHelperHeader = vercelConfig.headers?.find((rule) => rule.source === '/__/auth/(.*)');
const authHelperCsp = authHelperHeader?.headers?.find((header) => header.key === 'Content-Security-Policy')?.value || '';
const broadAppCspHeader = vercelConfig.headers?.find((rule) =>
  rule.headers?.some((header) =>
    header.key === 'Content-Security-Policy' &&
    header.value.includes('https://www.googletagmanager.com')
  )
);
const authHelperRewrite = vercelConfig.rewrites?.[0];
const packageSource = JSON.parse(await read('package.json'));
const manifestSource = JSON.parse(await read('public/manifest.webmanifest'));
const stampScriptSource = await read('scripts/stamp-service-worker-build.mjs');

assert(swSource.includes("type: 'SKIP_WAITING'") || swSource.includes('type === \'SKIP_WAITING\''), 'Service worker must support explicit SKIP_WAITING update activation.');
assert(swSource.includes('fitmacros-sw-__FITMACROS_BUILD_ID__'), 'Service worker source must use the build-stamped cache version placeholder.');
assert(swSource.includes('MAX_RUNTIME_CACHE_ENTRIES'), 'Service worker must define a runtime cache size limit.');
assert(swSource.includes('trimRuntimeCache'), 'Service worker must trim runtime cached entries after cache writes.');
assert(swSource.includes('hasExpectedAssetContentType'), 'Service worker must validate cached asset content types before serving them.');
assert(swSource.includes('Response.error()'), 'Service worker must fail script-like HTML fallbacks instead of serving HTML as JS.');
assert(swSource.includes('isScriptLikeRequest'), 'Service worker must explicitly guard script/module asset requests.');
assert(swSource.includes('/__/auth'), 'Service worker must keep Firebase auth helper paths network-only.');
assert(swSource.includes('firestore.googleapis.com'), 'Service worker must keep Firestore network-only.');
assert(swSource.includes('identitytoolkit.googleapis.com'), 'Service worker must keep Firebase Auth network-only.');
assert(swSource.includes('api.paddle.com'), 'Service worker must keep Paddle API network-only.');
assert(registerSource.includes('notifyPwaUpdateAvailable'), 'Service worker registration must surface update-available events.');
assert(registerSource.includes('UPDATE_CHECK_THROTTLE_MS'), 'Service worker registration must throttle proactive update checks.');
assert(registerSource.includes('PERIODIC_UPDATE_CHECK_MS'), 'Service worker registration must schedule periodic update checks for long-lived tabs.');
assert(registerSource.includes("document.addEventListener('visibilitychange'"), 'Service worker registration must check for updates when a tab becomes visible.');
assert(registerSource.includes("window.addEventListener('focus'"), 'Service worker registration must check for updates when the app regains focus.');
assert(registerSource.includes("window.addEventListener('online'"), 'Service worker registration must check for updates after reconnecting.');
assert(updateSource.includes('controllerchange'), 'PWA update application must reload after controllerchange.');

assert(deploymentRecoverySource.includes('handleDeploymentUpdateError') && deploymentRecoverySource.includes('issue: buildDeploymentUpdateIssue'), 'Deployment update recovery must render a manual recovery issue instead of forcing automatic reload.');
assert(!deploymentRecoverySource.includes('canAttemptDeploymentUpdateReload'), 'Deployment update recovery must not keep the old automatic reload gate.');
assert(deploymentRecoverySource.includes('getNavigator(environment)?.onLine !== false') && deploymentRecoverySource.includes('return false;'), 'Deployment update reload requests must be blocked while the browser is offline.');
assert(runtimeFallbackSource.includes('You are currently offline.') && runtimeFallbackSource.includes('fitmacros will reload automatically'), 'Runtime fallback must prioritize concise offline auto-recovery copy.');
assert(runtimeFallbackSource.includes('autoReloadOnUpdate') && runtimeFallbackSource.includes('onReload()') && runtimeFallbackSource.includes('Updating fitmacros.'), 'Runtime fallback must auto-apply startup updates without rendering the manual update-needed button flow.');
assert(runtimeFallbackSource.includes('primaryActionLabel="Reload"') && runtimeFallbackSource.includes('actionsAlign="end"'), 'Runtime fallback deployment recovery must keep a simple right-aligned Reload action for non-startup update recovery.');
assert(deploymentRecoverySource.includes('fitmacros_recovery_reload'), 'Deployment update reload must use a cache-busting recovery navigation instead of a weak no-op reload.');
const blockingRuntimeBranch = appSource.slice(
  appSource.indexOf('if (blockingRuntimeIssue || blockingStartupRecovery)'),
  appSource.indexOf('// Startup/auth loader')
);
assert(!blockingRuntimeBranch.includes('<GlobalFeedbackLayer />'), 'Blocking runtime recovery must not stack queued toasts over the recovery screen.');
assert(!blockingRuntimeBranch.includes('<NetworkStatusBanner />'), 'Blocking runtime recovery must not stack NetworkStatusBanner over the recovery screen.');
const startupBranch = appSource.slice(
  appSource.indexOf('if (startupLoading)'),
  appSource.indexOf('// Public')
);
assert(!startupBranch.includes('<NetworkStatusBanner />'), 'Startup/auth loading must not show offline/update toasts before the user enters the app.');
assert(!startupBranch.includes('<GlobalFeedbackLayer />'), 'Startup/auth loading must not render queued toast notifications before the user enters the app.');
assert(appSource.includes('startupOfflineBlocked') && appSource.includes('clearFeedback();'), 'Startup offline recovery must bypass loader/toasts and clear queued feedback.');
assert(appSource.includes('authenticatedShellEntered') && appSource.includes('data-app-shell-entered'), 'System toasts and manual deployment update prompts must be gated until the authenticated shell has entered.');
assert(appSource.includes('startupPwaUpdateAvailable') && appSource.includes('applyStartupPwaUpdate'), 'Startup PWA updates must be applied automatically before the user enters the app shell.');
assert(mainSource.includes('const didReload = requestDeploymentUpdateReload();') && mainSource.includes('if (didReload)') && mainSource.includes('renderStartupFallback(deploymentUpdateResult.issue)'), 'Startup import deployment update failures must try automatic recovery before showing a fallback screen.');
assert(globalFeedbackLayerSource.includes('suppressLoading = false') && globalFeedbackLayerSource.includes('if (suppressLoading)') && globalFeedbackLayerSource.includes('return null;'), 'Global feedback layer must honor suppressLoading so passive toasts are hidden while startup/recovery blocks app entry.');
const authenticatedBranch = appSource.slice(
  appSource.indexOf('// Authenticated'),
  appSource.length
);
assert(authenticatedBranch.includes('shouldMountSystemNotifications ? <NetworkStatusBanner /> : null'), 'Offline/update toast bridge must mount only after the authenticated app shell is entered.');
assert(manifestSource.launch_handler?.client_mode === 'navigate-existing', 'Manifest launch_handler must keep auth/link returns in the existing installed PWA window when the browser supports it.');
assert(installSource.includes('beforeinstallprompt'), 'Install prompt lifecycle must capture beforeinstallprompt.');
assert(installSource.includes('appinstalled'), 'Install prompt lifecycle must store appinstalled acceptance.');
assert(moreOverlaySource.includes('Install App') && moreOverlaySource.includes('const installEntryVisible = true'), 'More menu must always expose the stable Install App entry.');
assert(appShellSource.includes('getConnectionProfile'), 'AppShell preloading must be connection-aware.');
assert(appShellSource.includes('heavyPreloadTabs'), 'AppShell must avoid eager heavy route preload on constrained connections.');
assert(authHelperCsp.includes("script-src 'self' 'unsafe-inline' 'unsafe-eval'"), 'Firebase auth helper CSP must allow Firebase helper inline/eval scripts.');
assert(authHelperCsp.includes('https://accounts.google.com'), 'Firebase auth helper CSP must allow Google account frames/scripts.');
assert(authHelperCsp.includes('https://*.gstatic.com') && authHelperCsp.includes('https://www.gstatic.com'), 'Firebase auth helper CSP must allow Google static helper scripts.');
assert(authHelperCsp.includes('https://*.firebaseapp.com'), 'Firebase auth helper CSP must allow Firebase helper origin scripts.');
assert(broadAppCspHeader?.source === '/((?!__/auth).*)', 'Broad app CSP must exclude /__/auth helper pages so redirect auth does not blank-screen.');
assert(authHelperRewrite?.source === '/__/auth/(.*)' && authHelperRewrite?.destination === 'https://fitmacros-219b1.firebaseapp.com/__/auth/$1', 'Vercel must transparently reverse-proxy Firebase auth helpers before the SPA fallback.');
assert(
  packageSource.scripts?.build?.includes('node ./scripts/stamp-service-worker-build.mjs'),
  'Build script must stamp dist/sw.js with a deployment-specific service-worker cache version.'
);
assert(stampScriptSource.includes('__FITMACROS_BUILD_ID__'), 'Service-worker stamp script must replace the build id placeholder.');
assert(stampScriptSource.includes('dist') && stampScriptSource.includes('sw.js'), 'Service-worker stamp script must target dist/sw.js, not mutate public/sw.js.');

if (process.exitCode) {
  process.exit(process.exitCode);
}

console.log('PWA runtime validation passed.');
