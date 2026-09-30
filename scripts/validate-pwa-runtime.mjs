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
  moreOverlaySource,
  vercelConfigSource,
  deploymentRecoverySource,
  runtimeFallbackSource,
  sessionRuntimeSource,
  authSessionProviderSource,
  publicChromeSource,
  rootHtmlSource,
  globalFeedbackLayerSource,
  webBootstrapSource,
  buildSource,
  stampScriptSource,
] = await Promise.all([
  read('public/sw.js'),
  read('src/lib/pwa/registerServiceWorker.js'),
  read('src/lib/pwa/pwaUpdateEvents.js'),
  read('src/lib/pwa/installPromptStore.js'),
  read('src/features/more/MoreOverlay.jsx'),
  read('vercel.json'),
  read('src/lib/runtime/deploymentUpdateRecovery.js'),
  read('src/components/system/RuntimeFallbackScreen.jsx'),
  read('src/features/protected/universal/AuthenticatedSessionRuntime.web.tsx'),
  read('src/runtime/auth/AuthSessionProvider.web.tsx'),
  read('src/features/public/universal/PublicSiteChrome.web.tsx'),
  read('src/app/+html.tsx'),
  read('src/components/ui/GlobalFeedbackLayer.jsx'),
  read('src/web/pwa/WebPlatformBootstrap.web.tsx'),
  read('scripts/build-expo-web.mjs'),
  read('scripts/stamp-service-worker-build.mjs'),
]);

const vercelConfig = JSON.parse(vercelConfigSource);
const authHelperHeader = vercelConfig.headers?.find((rule) => rule.source === '/__/auth/(.*)');
const authHelperCsp = authHelperHeader?.headers?.find((header) => header.key === 'Content-Security-Policy')?.value || '';
const broadAppCspHeader = vercelConfig.headers?.find((rule) =>
  rule.headers?.some((header) => header.key === 'Content-Security-Policy' && header.value.includes('https://www.googletagmanager.com'))
);
const authHelperRewrite = vercelConfig.rewrites?.find((entry) => entry.source === '/__/auth/(.*)');

assert(swSource.includes("type: 'SKIP_WAITING'") || swSource.includes("type === 'SKIP_WAITING'"), 'Service worker must support explicit SKIP_WAITING update activation.');
assert(swSource.includes('fitmacros-sw-__FITMACROS_BUILD_ID__'), 'Service worker source must use the build-stamped cache version placeholder.');
assert(swSource.includes('MAX_RUNTIME_CACHE_ENTRIES') && swSource.includes('trimRuntimeCache'), 'Service worker must bound runtime cache growth.');
assert(swSource.includes('hasExpectedAssetContentType'), 'Service worker must validate cached asset content types before serving them.');
assert(swSource.includes('Response.error()') && swSource.includes('isScriptLikeRequest'), 'Service worker must never return HTML as script/module fallback.');
for (const networkOnly of ['/__/auth', 'firestore.googleapis.com', 'identitytoolkit.googleapis.com', 'api.paddle.com']) {
  assert(swSource.includes(networkOnly), `Service worker must keep ${networkOnly} network-only.`);
}

assert(registerSource.includes('notifyPwaUpdateAvailable'), 'Service-worker registration must surface update-available events.');
assert(registerSource.includes('UPDATE_CHECK_THROTTLE_MS') && registerSource.includes('PERIODIC_UPDATE_CHECK_MS'), 'Service-worker registration must keep controlled update polling.');
assert(registerSource.includes("document.addEventListener('visibilitychange'") && registerSource.includes("window.addEventListener('focus'") && registerSource.includes("window.addEventListener('online'"), 'Service-worker registration must recheck on visibility/focus/reconnect.');
assert(updateSource.includes('controllerchange'), 'PWA update application must reload after controllerchange.');
assert(installSource.includes('beforeinstallprompt') && installSource.includes('appinstalled'), 'PWA install lifecycle must preserve install prompt and install completion handling.');
assert(moreOverlaySource.includes('Install App') && moreOverlaySource.includes('const installEntryVisible = true'), 'Authenticated More must preserve the Install App entry on web.');

assert(deploymentRecoverySource.includes('handleDeploymentUpdateError') && deploymentRecoverySource.includes('buildDeploymentUpdateIssue'), 'Deployment update recovery must keep its explicit recovery contract.');
assert(deploymentRecoverySource.includes('fitmacros_recovery_reload'), 'Deployment recovery must use cache-busting recovery navigation.');
assert(runtimeFallbackSource.includes('autoReloadOnUpdate') && runtimeFallbackSource.includes('Updating fitmacros.'), 'Runtime fallback must retain startup update recovery behavior.');
assert(globalFeedbackLayerSource.includes('suppressLoading = false') && globalFeedbackLayerSource.includes('if (suppressLoading)'), 'Global feedback layer must still support suppressing passive loading UI.');

assert(sessionRuntimeSource.includes('useAppBootstrap') && sessionRuntimeSource.includes('showInitialBootstrapLoader'), 'Expo authenticated session runtime must own the one real protected startup bootstrap.');
assert(sessionRuntimeSource.includes('data-app-shell-entered') === false, 'Authenticated session runtime must not duplicate shell-entry presentation ownership.');
assert(authSessionProviderSource.includes("fitmacros.auth.sessionHint") && authSessionProviderSource.includes("data-auth-session-hint"), 'Web auth session must maintain the non-sensitive authenticated-browser startup hint.');
assert(rootHtmlSource.includes('/auth-session-hint.js'), 'Expo root HTML must load the pre-hydration authenticated-browser hint asset.');
assert(rootHtmlSource.includes("data-auth-entry-surface='protected'"), 'Expo root HTML must suppress public chrome while a known authenticated session restores.');
assert(publicChromeSource.includes('if (path === "/login")') && publicChromeSource.includes('<PublicAuthEntryChrome>{children}</PublicAuthEntryChrome>'), 'Public chrome must preserve the dedicated login auth-entry surface.');
assert(publicChromeSource.includes('session.postAuthPath === "/onboarding"') && publicChromeSource.includes('<Redirect href="/onboarding" />'), 'Public chrome must route authenticated incomplete-onboarding sessions into onboarding.');
assert(publicChromeSource.includes('authenticated && path === "/"') && publicChromeSource.includes('<Redirect href="/today" />'), 'Public chrome must redirect authenticated root sessions into the protected Today surface.');
assert(webBootstrapSource.includes('registerFitmacrosServiceWorker'), 'Expo web bootstrap must own service-worker registration.');

assert(authHelperCsp.includes("script-src 'self' 'unsafe-inline' 'unsafe-eval'"), 'Firebase auth helper CSP must allow Firebase helper inline/eval scripts.');
assert(authHelperCsp.includes('https://accounts.google.com'), 'Firebase auth helper CSP must allow Google account frames/scripts.');
assert(authHelperCsp.includes('https://*.gstatic.com') && authHelperCsp.includes('https://www.gstatic.com'), 'Firebase auth helper CSP must allow Google static helper scripts.');
assert(authHelperCsp.includes('https://*.firebaseapp.com'), 'Firebase auth helper CSP must allow Firebase helper origin scripts.');
assert(broadAppCspHeader?.source === '/((?!__/auth).*)', 'Broad app CSP must exclude Firebase auth helper pages.');
assert(authHelperRewrite?.destination === 'https://fitmacros-219b1.firebaseapp.com/__/auth/$1', 'Vercel must reverse-proxy Firebase auth helpers on the active Expo deployment.');

assert(buildSource.includes("['./scripts/stamp-service-worker-build.mjs']"), 'Expo web build must stamp dist/sw.js after static export.');
assert(stampScriptSource.includes('__FITMACROS_BUILD_ID__'), 'Service-worker stamp script must replace the build id placeholder.');
assert(stampScriptSource.includes('dist') && stampScriptSource.includes('sw.js'), 'Service-worker stamp script must target dist/sw.js.');

if (process.exitCode) process.exit(process.exitCode);
console.log('PWA runtime validation passed for the Expo-owned web/PWA runtime.');
