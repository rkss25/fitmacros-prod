#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const fail = (message) => failures.push(message);
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));

const required = [
  'src/modernization-preview/PreviewRoot.tsx',
  'src/modernization-preview/PreviewRuntimeContext.tsx',
  'src/modernization-preview/assisted/previewAssistedProcessing.ts',
  'src/modernization-preview/PreviewNavigator.tsx',
  'src/modernization-preview/PreviewRouteEntry.tsx',
  'src/modernization-preview/foundation/tokens.ts',
  'src/modernization-preview/foundation/theme.ts',
  'src/modernization-preview/foundation/icons.tsx',
  'src/modernization-preview/foundation/material.ts',
  'src/modernization-preview/foundation/modalGeometry.ts',
  'src/modernization-preview/foundation/modalGeometry.test.ts',
  'src/modernization-preview/foundation/crossPlatformLayout.ts',
  'src/modernization-preview/foundation/crossPlatformLayout.test.ts',
  'src/modernization-preview/assets/foodArtwork.ts',
  'src/modernization-preview/state/types.ts',
  'src/modernization-preview/state/fixtures.ts',
  'src/modernization-preview/state/previewReducer.ts',
  'src/modernization-preview/state/onboardingModel.ts',
  'src/modernization-preview/state/PreviewStateProvider.tsx',
  'src/modernization-preview/view-models/semanticFixtures.ts',
  'src/modernization-preview/view-models/insightsViewModel.ts',
  'src/modernization-preview/view-models/projectionViewModel.ts',
  'src/modernization-preview/view-models/foodViewModel.ts',
  'src/modernization-preview/view-models/historyViewModel.ts',
  'src/modernization-preview/view-models/previewViewModels.test.ts',
  'src/modernization-preview/testing/interactionHardeningScenarios.ts',
  'src/modernization-preview/testing/interactionHardeningScenarios.test.ts',
  'src/modernization-preview/platform/camera/CameraCapturePreview.web.tsx',
  'src/modernization-preview/platform/camera/CameraCapturePreview.native.tsx',
  'src/modernization-preview/platform/camera/cameraCapture.contract.ts',
  'src/modernization-preview/platform/camera/cameraWebSupport.ts',
  'src/modernization-preview/platform/media/mediaPickerService.ts',
  'src/modernization-preview/platform/audio/voiceCapture.contract.ts',
  'src/modernization-preview/platform/audio/voiceCaptureProvider.ts',
  'src/modernization-preview/platform/audio/useVoiceCapture.ts',
  'src/modernization-preview/platform/keyboard/viewportSignals.contract.ts',
  'src/modernization-preview/platform/keyboard/usePreviewViewportSignals.web.ts',
  'src/modernization-preview/platform/keyboard/usePreviewViewportSignals.native.ts',
  'src/modernization-preview/interaction/viewport/viewportTypes.ts',
  'src/modernization-preview/interaction/viewport/viewportModel.ts',
  'src/modernization-preview/interaction/viewport/viewportModel.test.ts',
  'src/modernization-preview/interaction/viewport/PreviewViewportProvider.tsx',
  'src/modernization-preview/interaction/focus/focusVisibility.contract.ts',
  'src/modernization-preview/interaction/focus/focusVisibilityModel.ts',
  'src/modernization-preview/interaction/focus/focusVisibilityModel.test.ts',
  'src/modernization-preview/interaction/focus/focusVisibilityArchitecture.test.ts',
  'src/modernization-preview/interaction/focus/PreviewFocusRevealSurface.tsx',
  'src/modernization-preview/interaction/focus/PreviewFocusVisibilityContext.ts',
  'src/modernization-preview/interaction/focus/PreviewFocusVisibilityProvider.web.tsx',
  'src/modernization-preview/interaction/focus/PreviewFocusVisibilityProvider.native.tsx',
  'src/modernization-preview/interaction/focus/PreviewFocusScrollView.types.ts',
  'src/modernization-preview/interaction/focus/PreviewFocusScrollView.web.tsx',
  'src/modernization-preview/interaction/focus/PreviewFocusScrollView.native.tsx',
  'src/modernization-preview/interaction/focus/usePreviewInputFocus.ts',
  'src/modernization-preview/interaction/focus/previewInputConsumerCoverage.test.ts',
  'src/modernization-preview/interaction/focus/sharedFocusOwnerMigration.test.ts',
  'src/modernization-preview/interaction/controls/rovingTabs.ts',
  'src/modernization-preview/interaction/controls/rovingTabs.test.ts',
  'src/modernization-preview/interaction/controls/webTabSemanticsArchitecture.test.ts',
  'src/modernization-preview/interaction/lifecycle/usePreviewOperationGuard.ts',
  'src/modernization-preview/interaction/lifecycle/usePreviewAppActivity.web.ts',
  'src/modernization-preview/interaction/lifecycle/usePreviewAppActivity.native.ts',
  'src/modernization-preview/interaction/lifecycle/specializedCaptureLifecycle.test.ts',
  'src/modernization-preview/interaction/modal/usePreviewOverlayDismiss.ts',
  'src/modernization-preview/interaction/modal/modalAccessibility.contract.ts',
  'src/modernization-preview/interaction/modal/modalAccessibility.web.ts',
  'src/modernization-preview/interaction/modal/modalAccessibility.web.test.ts',
  'src/modernization-preview/interaction/modal/usePreviewModalAccessibilityScope.web.ts',
  'src/modernization-preview/interaction/modal/usePreviewModalAccessibilityScope.native.ts',
  'src/modernization-preview/interaction/modal/modalAccessibilityArchitecture.test.ts',
  'src/modernization-preview/platform/platformIsolation.test.ts',
  'src/modernization-preview/components/Shells.tsx',
  'src/modernization-preview/components/PreviewSurface.tsx',
  'src/modernization-preview/components/AppPatterns.tsx',
  'src/modernization-preview/components/Onboarding.tsx',
  'src/modernization-preview/components/Overlays.tsx',
  'src/modernization-preview/components/CameraCaptureShell.tsx',
  'src/modernization-preview/components/FullScreenCaptureModal.tsx',
  'src/modernization-preview/components/PreviewOverlayHost.tsx',
  'src/modernization-preview/components/PreviewSearchOverlay.tsx',
  'src/modernization-preview/components/PreviewFoodOverlays.tsx',
  'src/modernization-preview/components/PreviewHistoryOverlays.tsx',
  'src/modernization-preview/components/PreviewConfirmationOverlay.tsx',
  'src/modernization-preview/components/AssistedEntryVisuals.tsx',
  'src/modernization-preview/components/VoiceCaptureComposer.tsx',
  'src/modernization-preview/components/Status.tsx',
  'src/modernization-preview/components/FoodWorkspace.tsx',
  'src/modernization-preview/components/FoodShelf.tsx',
  'src/modernization-preview/components/FoodLogComposer.tsx',
  'src/modernization-preview/components/Analytics.tsx',
  'src/modernization-preview/components/HeroCarousel.tsx',
  'src/modernization-preview/foundation/carouselPaging.ts',
  'src/modernization-preview/foundation/carouselPaging.test.ts',
  'src/modernization-preview/components/sharedViewportLayoutArchitecture.test.ts',
  'src/modernization-preview/components/MaterialFill.tsx',
  'src/modernization-preview/components/MaterialRing.tsx',
  'src/modernization-preview/components/IconStage.tsx',
  'src/modernization-preview/components/DatePickerLauncher.tsx',
  'src/modernization-preview/components/Simulator.tsx',
  'src/modernization-preview/components/ProfileMorePremium.tsx',
  'src/modernization-preview/components/Auth.tsx',
  'src/modernization-preview/components/index.ts',
  'src/modernization-preview/charts/TrendChartShell.tsx',
  'src/app/(modernization-preview)/modernization.tsx',
  'src/app/(modernization-preview)/modernization.web.tsx',
  'scripts/setup-skia-web.mjs',
  'scripts/validate-modernization-preview-boundary.mjs',
  'docs/architecture/modernization-preview-isolation-and-interaction-baseline.md',
  'docs/architecture/modernization-preview-platform-localization.md',
  'docs/architecture/modernization-preview-viewport-model.md',
  'docs/architecture/modernization-preview-focus-visibility.md',
  'docs/architecture/modernization-preview-shared-focus-migration.md',
  'docs/architecture/modernization-preview-specialized-capture-hardening.md',
  'docs/architecture/modernization-preview-modal-accessibility-hardening.md',
];
for (const file of required) if (!exists(file)) fail(`Missing Stage A Preview file: ${file}`);

function walk(directory) {
  const result = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) result.push(...walk(absolute));
    else if (/\.(?:ts|tsx|js|jsx)$/.test(entry.name)) result.push(absolute);
  }
  return result;
}

const previewRoot = path.join(root, 'src/modernization-preview');
const previewFiles = exists('src/modernization-preview') ? walk(previewRoot) : [];

const previewViewportProviderPath = 'src/modernization-preview/interaction/viewport/PreviewViewportProvider.tsx';
for (const absolute of previewFiles) {
  const relative = path.relative(root, absolute).split(path.sep).join('/');
  const source = fs.readFileSync(absolute, 'utf8');
  if (source.includes('useWindowDimensions') && relative !== previewViewportProviderPath) {
    fail(`${relative} must consume the shared Preview viewport context instead of owning a direct useWindowDimensions subscription.`);
  }
}
if (exists('scripts/validate-modernization-preview-boundary.mjs')) {
  const boundaryValidator = read('scripts/validate-modernization-preview-boundary.mjs');
  for (const token of ['ts.createSourceFile', 'DISALLOWED_REPOSITORY_ROOTS', 'TEMPORARY_DEBT', 'SHARED_STATIC_ASSET_MANIFEST']) {
    if (!boundaryValidator.includes(token)) fail(`Modernization Preview boundary validator is missing required ownership: ${token}`);
  }
}

if (exists('src/modernization-preview/interaction/viewport/viewportModel.ts')) {
  const viewportModel = read('src/modernization-preview/interaction/viewport/viewportModel.ts');
  for (const token of ['PREVIEW_KEYBOARD_MIN_INSET', 'focusedTextInput', 'nativeKeyboardVisible', 'orientationChanged', 'genuineLayoutChange', 'safeVisibleRect', 'openingKeyboard', 'closingKeyboard', 'restingPageTop', 'pageAnchor']) {
    if (!viewportModel.includes(token)) fail(`MP-IH2 viewport model is missing required ownership: ${token}`);
  }
  if (viewportModel.includes('resolvePreviewKeyboardVisibleFrame')) fail('Viewport model must not restore a capture-specific keyboard frame beside safeVisibleRect.');
}

if (exists('src/modernization-preview/interaction/focus/focusVisibilityModel.ts')) {
  const focusModel = read('src/modernization-preview/interaction/focus/focusVisibilityModel.ts');
  for (const token of ['intersectPreviewFocusRects', 'resolvePreviewFocusRevealDelta', 'resolvePreviewFocusTranslation']) {
    if (!focusModel.includes(token)) fail(`MP-IH3 focus visibility model is missing required ownership: ${token}`);
  }
}
if (exists('src/modernization-preview/interaction/focus/PreviewFocusRevealSurface.tsx')) {
  const revealSurface = read('src/modernization-preview/interaction/focus/PreviewFocusRevealSurface.tsx');
  const overlay = read('src/modernization-preview/components/Overlays.tsx');
  const webFocusedTarget = read('src/modernization-preview/interaction/focus/focusedInputTarget.web.ts');
  if (!overlay.includes('active={keyboardVisible}')) fail('Web floating modals must reveal the focused field after scrolling.');
  if (!revealSurface.includes('externalRevealOnly')) fail('Shared modal residual reveal must use the canonical surface.');
  if (!webFocusedTarget.includes('element.getBoundingClientRect()')) fail('Web focused-input measurement adapter is missing.');
  for (const token of ['usePreviewViewport', 'resolvePreviewFocusTranslation', 'targetRef', 'measureInWindow', 'viewport.safeVisibleRect', 'transform']) {
    if (!revealSurface.includes(token)) fail(`Shared non-scroll focus reveal owner is missing: ${token}`);
  }
}
if (exists('src/modernization-preview/interaction/focus/PreviewFocusVisibilityProvider.web.tsx')) {
  const focusProviderWeb = read('src/modernization-preview/interaction/focus/PreviewFocusVisibilityProvider.web.tsx');
  const scrollWeb = read('src/modernization-preview/interaction/focus/PreviewFocusScrollView.web.tsx');
  const focusGeometry = read('src/modernization-preview/interaction/focus/focusVisibilityModel.ts');
  const overlays = read('src/modernization-preview/components/Overlays.tsx');
  for (const token of ['extraBottomRef', 'ensureScrollCapacity', 'paddingBottom: originalBottom + extraBottom', 'resetScrollCapacity: clearFocusCapacity']) {
    if (!scrollWeb.includes(token)) fail(`Web focus scroll owner lacks transient measured capacity: ${token}`);
  }
  for (const token of ['resolvePreviewFocusScrollCapacity', 'owner.ensureScrollCapacity(targetOffset)', 'owner.scrollToOffset(targetOffset)']) {
    if (!focusProviderWeb.includes(token)) fail(`Web focus provider lacks scroll-first behavior: ${token}`);
  }
  if (!focusGeometry.includes('resolvePreviewFocusScrollCapacity')) fail('Shared focus model must own the scroll capacity calculation.');
  if (!overlays.includes('webSessionHeight') || !overlays.includes('height: Math.min(webSessionHeight, normalMaxHeight)')) {
    fail('Web modal session height must remain stable during keyboard focus, matching production behavior.');
  }
  for (const token of ['document.activeElement', 'ownersRef', 'viewport.safeVisibleRect', 'owner.scrollToOffset', 'PREVIEW_ACTIVE_SCROLL_SETTLE_MS', 'registerFocusSurface', 'notifySurfacesAfterScroll']) {
    if (!focusProviderWeb.includes(token)) fail(`MP-IH3 web focus provider is missing required ownership: ${token}`);
  }
}
if (exists('src/modernization-preview/interaction/focus/PreviewFocusScrollView.native.tsx')) {
  const focusScrollNative = read('src/modernization-preview/interaction/focus/PreviewFocusScrollView.native.tsx');
  for (const token of ['registerScrollOwner', 'getMetrics', '<ScrollView']) {
    if (!focusScrollNative.includes(token)) fail(`MP-IH3 native focus scroll owner is missing required ownership: ${token}`);
  }
}

if (exists('src/modernization-preview/PreviewRoot.tsx')) {
  const rootSource = read('src/modernization-preview/PreviewRoot.tsx');
  const shells = read('src/modernization-preview/components/Shells.tsx');
  const webSignals = read('src/modernization-preview/platform/keyboard/usePreviewViewportSignals.web.ts');
  for (const token of ['viewport.baseline.height', 'viewport.pageAnchor.correctionY', 'height: baselineHeight, flex: 0']) {
    if (!rootSource.includes(token)) fail(`Keyboard-stable Preview root missing canonical coordinate ownership: ${token}`);
  }
  if (shells.includes('keyboardStableHeight')) fail('Authenticated child shell must not regain a separate keyboard baseline.');
  if (!webSignals.includes('visualViewport?.pageTop')) fail('WebKit visual viewport document panning must be observed.');
  if (!webSignals.includes('document.body?.getBoundingClientRect().top')) fail('WebKit body-pan fallback must be measured in the web signal adapter.');
}

const forbiddenImports = [
  '@/stores/', '../stores/', '../../stores/',
  '@/data/firebase', '@/lib/firebase', 'firebase/', '@react-native-firebase',
  '@/core/engine', '../core/engine', '../../core/engine',
  '@/runtime/auth', '@/lib/billing', '@/platform/auth', 'react-native-purchases',
  '@/features/insights', '../features/insights', '../../features/insights',
  '@/features/projection', '../features/projection', '../../features/projection',
  'recharts',
];
for (const absolute of previewFiles) {
  const relative = path.relative(root, absolute);
  const source = fs.readFileSync(absolute, 'utf8');
  for (const token of forbiddenImports) if (source.includes(token)) fail(`${relative} violates Preview isolation with forbidden dependency token: ${token}`);
  if (source.includes("from 'expo-router'") && relative !== 'src/modernization-preview/PreviewRouteEntry.tsx') {
    fail(`${relative} imports expo-router; Preview-owned navigation must remain local except the narrow route entry adapter.`);
  }
}

const forbiddenPreviewPlatformProviderTokens = [
  "from 'expo-camera'",
  "from 'expo-image-picker'",
  "from 'expo-audio'",
  'useCameraPermissions',
  'startScannerCameraStream',
  'getScannerCameraZoomCapabilities',
  'applyScannerCameraZoom',
  'runCameraCaptureFlash',
  'getCameraTorchState',
  'captureFoodScanImageFileFromVideo',
  "createElement('video'",
  'window.visualViewport',
  'AudioModule.requestRecordingPermissionsAsync',
  'useAudioRecorder',
  'useAudioRecorderState',
  'setAudioModeAsync',
  'prepareToRecordAsync',
];

for (const absolute of previewFiles) {
  const relative = path.relative(root, absolute);
  const normalizedRelative = relative.split(path.sep).join('/');
  if (normalizedRelative.startsWith('src/modernization-preview/platform/')) continue;
  const previewSource = fs.readFileSync(absolute, 'utf8');
  for (const token of forbiddenPreviewPlatformProviderTokens) {
    if (previewSource.includes(token)) fail(`${relative} leaks platform/provider mechanics outside the Preview-local platform layer: ${token}`);
  }
}

for (const absolute of previewFiles) {
  const relative = path.relative(root, absolute);
  const source = fs.readFileSync(absolute, 'utf8');
  if (relative !== 'src/modernization-preview/foundation/icons.tsx' && /import\s*\{[^}]*\b(?:Plus|Minus)\b[^}]*\}\s*from\s*['"]lucide-react-native['"]/.test(source)) {
    fail(`${relative} must consume the canonical Preview Plus/Minus registry instead of importing a local Lucide variant.`);
  }
  for (const forbidden of ['previewIcons.add', 'previewIcons.remove']) {
    if (source.includes(forbidden)) fail(`${relative} must use previewIcons.increase/decrease; retired Plus/Minus alias found: ${forbidden}`);
  }
  if (source.includes('LockedAddIcon') && !['src/modernization-preview/foundation/icons.tsx', 'src/modernization-preview/foundation/lockedIcons.tsx'].includes(relative)) {
    fail(`${relative} must not consume the custom Bottom Nav Plus directly.`);
  }
}

for (const absolute of previewFiles.filter((file) => file.includes(`${path.sep}components${path.sep}`))) {
  const relative = path.relative(root, absolute);
  const source = fs.readFileSync(absolute, 'utf8');
  for (const token of ['theme.accent.surface', 'backgroundColor: `${theme.accent.base}', 'background: `${theme.accent.base}']) {
    if (source.includes(token)) fail(`${relative} must use the canonical neutral surface for subtle backgrounds, not an Accent wash: ${token}`);
  }
}

if (exists('src/app/_layout.tsx')) {
  const layout = read('src/app/_layout.tsx');
  if (!layout.includes("segments[0] === '(modernization-preview)'")) fail('Root layout does not isolate the Modernization Preview route group.');
  if (!layout.includes("window.location.pathname === '/modernization'")) fail('Root layout must recognize the direct browser /modernization path before production auth runtime can mount.');
  if (!layout.includes('modernizationPreview ? <AppStack /> : <ProductionRuntime />')) fail('Root layout does not bypass production auth/theme/platform runtime inside Preview.');
}

if (exists('src/modernization-preview/foundation/tokens.ts')) {
  const tokens = read('src/modernization-preview/foundation/tokens.ts');
  for (const value of ['#FCFCF9', '#163B30', '#56AE8F', '#7C91D2', '#C07088', '#60B57C', '#52B7C9', '#ED7763', '#86A2EE', '#F4BB41', '#EA707A', '#5DBE84']) {
    if (!tokens.includes(value)) fail(`Locked Preview Foundation color is missing: ${value}`);
  }
}


if (exists('src/modernization-preview/foundation/theme.ts') && exists('src/modernization-preview/state/fixtures.ts')) {
  const themeSource = read('src/modernization-preview/foundation/theme.ts');
  const fixtures = read('src/modernization-preview/state/fixtures.ts');
  for (const forbiddenSurface of ['#111916', '#17221E', '#1C2924', '#21302A', '#25362F']) {
    if (themeSource.includes(forbiddenSurface)) fail(`Authenticated appearance surfaces must be neutral and independent from the Forest accent; legacy green-tinted surface remains: ${forbiddenSurface}`);
  }
  if (!fixtures.includes("themeMode: 'light'")) fail('Modernization Preview baseline must open in the approved Light appearance for direct mockup review.');
  for (const token of ["canvas: '#F7F9F8'", "surfaceSection: '#F4F7F5'", "surfaceEntry: '#FFFFFF'", "surfaceSecondary: '#E9EFEC'", "surfaceNeutral: '#F3F4F4'", "surfaceNeutralStrong: '#E9ECEB'", "borderStrong: '#DCE3DF'"]) {
    if (!themeSource.includes(token)) fail(`Light appearance tonal-hierarchy contract is missing: ${token}`);
  }
  for (const token of ["caloriesTrack: '#1B2A22'", "proteinTrack: '#2B1D1D'", "carbsTrack: '#1D2436'", "fatsTrack: '#302816'", "eatenSurface: '#14272B'", "burnedSurface: '#2C1D13'"]) {
    if (!themeSource.includes(token)) fail(`Dark metric presentation must use deep same-family tracks/surfaces: ${token}`);
  }
  for (const token of ["canvas: '#101214'", "surface: '#111315'", "surfaceHero: '#121416'", "surfaceSection: '#121416'", "surfaceEntry: '#151719'", "surfaceNeutral: '#0F1113'", "surfaceNeutralStrong: '#0C0E10'", "surfaceRaised: '#191C1F'", "border: '#1C2023'", "borderStrong: '#24292C'", "divider: '#191D20'"]) {
    if (!themeSource.includes(token)) fail(`Dark surface hierarchy must stay dark, close and low-contrast: ${token}`);
  }
  for (const token of ['dark ? 0.05 : 0.075', 'dark ? 0.10 : 0.12', 'shadowOpacity: 0.06', 'shadowOpacity: 0.12']) {
    if (!themeSource.includes(token)) fail(`Dark shadows must remain restrained: ${token}`);
  }
}

if (exists('src/modernization-preview/components/Cards.tsx')) {
  const cards = read('src/modernization-preview/components/Cards.tsx');
  for (const token of ['previewHeroGeometry', 'previewHomeHeroGeometry', "geometry?: 'standard' | 'home'", "geometry === 'home' ? previewHomeHeroGeometry : previewHeroGeometry", 'compactHeight', 'wideHeight']) {
    if (!cards.includes(token)) fail(`Canonical responsive HeroCard geometry is missing: ${token}`);
  }
}

if (exists('src/modernization-preview/components/PreviewSurface.tsx')) {
  const previewSurface = read('src/modernization-preview/components/PreviewSurface.tsx');
  for (const token of ["variant === 'primary'", 'backgroundColor: theme.colors.surfaceEntry', 'Hero composition deliberately owns its separate surfaceHero/gradient treatment']) {
    if (!previewSurface.includes(token)) fail(`Ordinary authenticated wrapper surface ownership is missing: ${token}`);
  }
  if (previewSurface.includes("backgroundColor: theme.colors.surfaceHero")) fail('Ordinary shared section wrappers must use the bright neutral surfaceEntry, not the Hero surface.');
}
if (exists('src/modernization-preview/components/Cards.tsx')) {
  const cards = read('src/modernization-preview/components/Cards.tsx');
  for (const token of ['theme.colors.surfaceHero', 'radial-gradient(circle at 0% 0%', 'radial-gradient(circle at 100% 100%']) {
    if (!cards.includes(token)) fail(`Hero must retain its intentional distinct gradient/surface treatment: ${token}`);
  }
}

if (exists('src/modernization-preview/components/Shells.tsx')) {
  const shells = read('src/modernization-preview/components/Shells.tsx');
  // Scroll-jump ownership belongs to the authenticated shell, not Food's local screen.
  if (!shells.includes('<AuthenticatedScrollJumpAction enabled scrollController={scrollController} />')) {
    fail('Canonical scroll assistant must be rendered by AuthenticatedScreenShell.');
  }
  for (const forbidden of ['export function ClosePreviewControl', 'closePreview:', 'closePreviewText:']) if (shells.includes(forbidden)) fail(`Floating Close Preview control must stay retired: ${forbidden}`);

  if (shells.includes('PREVIEW_SEARCH_INDEX.slice(0, 6)')) fail('Authenticated Preview search must stay empty until the user enters a query.');
  if (!shells.includes("width: '100%'")) fail('Authenticated Preview shell must keep a stable full-width mobile content contract.');
  if (!shells.includes("Platform.OS === 'web' ? ({ 'aria-selected': active } as any) : {}")) fail('MP-IH7 Bottom Nav must emit explicit web aria-selected because React Native Web 0.21 does not map accessibilityState selected state.');
  if (!shells.includes("height: '100%'") || !shells.includes('paddingHorizontal: previewSpacing.xs')) fail('Floating Bottom Nav must remain full-width, simple and compactable without custom geometry.');
}

if (exists('src/modernization-preview/components/FormControl.tsx')) {
  const primitive = read('src/modernization-preview/components/PreviewTextInput.tsx');
  for (const token of ['forwardRef<TextInput, PreviewTextInputProps>', 'usePreviewInputFocus', 'onFocus={handleFocus}', 'onBlur={handleBlur}', 'onFocusChange?.(true)', 'onFocusChange?.(false)', 'fontSize: 16', "Platform.OS === 'web'"]) {
    if (!primitive.includes(token)) fail(`Canonical PreviewTextInput behavior is missing: ${token}`);
  }
  const formControl = read('src/modernization-preview/components/FormControl.tsx');
  if (!formControl.includes("focused ? theme.accent.base : theme.colors.border")) fail('Shared form controls must use a constant-width accent focus border.');
  if (!primitive.includes('fontSize: 16')) fail('Shared Preview input must prevent iOS Safari focus zoom.');
  for (const token of ['PreviewTextInput', 'onFocus={onFocus}', 'onBlur={onBlur}', 'onFocusChange={setFocused}']) {
    if (!formControl.includes(token)) fail(`Preview FormControl must consume the shared input-focus owner: ${token}`);
  }
  const inputFocus = read('src/modernization-preview/interaction/focus/usePreviewInputFocus.ts');
  for (const token of ['usePreviewFocusVisibilityRegistration', 'requestFocusedControlReveal();', 'setFocused(true)', 'setFocused(false)', 'onFocus?.(event)', 'onBlur?.(event)']) {
    if (!inputFocus.includes(token)) fail(`Shared Preview focus-entry contract is missing: ${token}`);
  }
  for (const token of ["'aria-invalid'", "'aria-describedby'", "'aria-errormessage'", 'nativeID={errorId}', 'accessibilityRole="alert"', 'accessibilityLiveRegion="polite"', 'nativeAccessibilityHint']) {
    if (!formControl.includes(token)) fail(`MP-IH6 FormControl error accessibility contract is missing: ${token}`);
  }
}

if (exists('src/modernization-preview/foundation/tokens.ts')) {
  const tokens = read('src/modernization-preview/foundation/tokens.ts');
  for (const token of ['export const previewScrollJumpGeometry', 'visibleSize: 28', 'contentGap: previewSpacing.xs', 'navGap: previewSpacing.sm']) {
    if (!tokens.includes(token)) fail(`Shared scroll-jump geometry token is missing: ${token}`);
  }
}

if (exists('src/modernization-preview/components/Controls.tsx')) {
  const controls = read('src/modernization-preview/components/Controls.tsx');
  for (const token of ['unifiedDateControl', 'SingleDateLauncher', 'DateRangeLauncher']) if (!controls.includes(token)) fail(`Shared date/range control contract is missing: ${token}`);
  if (!controls.includes('height: 44')) fail('Shared date navigator and quick-range control must use the same fixed 44px outer height.');
  for (const token of ['usePreviewRovingTabList', 'resolvePreviewRovingTabIndex', 'resolvePreviewRovingTabTarget', 'ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End', 'tabIndex', 'onKeyDown']) {
    if (!controls.includes(token)) fail(`MP-IH6 shared tab keyboard contract is missing: ${token}`);
  }
  for (const token of ['function webTabSelectedProps(selected: boolean)', "{ 'aria-selected': selected }", '{...webTabSelectedProps(selected)}', "{...(accessibilityRole === 'tab' ? webTabSelectedProps(selected) : {})}", '{...webTabSelectedProps(customSelected || calendarActive)}']) {
    if (!controls.includes(token)) fail(`MP-IH7 explicit web tab selected-state contract is missing: ${token}`);
  }
  if (controls.includes("dateCenterPill, { backgroundColor: theme.accent.base }")) fail('Nutrients date label must remain neutral inside the shared date-navigation pill.');
  if (controls.includes("customSelected ? theme.accent.base : theme.accent.surface")) fail('Calendar actions must not keep the old greenish accent-surface background when inactive.');
}

if (exists('src/modernization-preview/components/PreviewSearchOverlay.tsx')) {
  const searchOverlay = read('src/modernization-preview/components/PreviewSearchOverlay.tsx');
  for (const token of ["const searchInputId = 'fitmacros-preview-search-input'", 'initialFocusTargetId={searchInputId}', 'nativeID={searchInputId}']) {
    if (!searchOverlay.includes(token)) fail(`MP-IH6 Search initial-focus ownership is missing: ${token}`);
  }
  if (searchOverlay.includes('autoFocus')) fail('Preview Search must not restore local autoFocus after MP-IH6.');
}

if (exists('src/modernization-preview/interaction/modal/usePreviewModalAccessibilityScope.web.ts')) {
  const modalScope = read('src/modernization-preview/interaction/modal/usePreviewModalAccessibilityScope.web.ts');
  for (const token of ["scope.setAttribute('role', 'dialog')", "scope.setAttribute('aria-modal', 'true')", 'collectPreviewModalFocusableElements', 'resolvePreviewModalTabTarget', 'isolatePreviewModalBackground', "document.addEventListener('focusin'", "document.addEventListener('keydown'", "event.key !== 'Tab'", 'trigger?.isConnected', 'MODAL_SCOPE_SELECTOR']) {
    if (!modalScope.includes(token)) fail(`MP-IH6 web modal accessibility scope is missing: ${token}`);
  }
}

if (exists('src/modernization-preview/components/Feedback.tsx')) {
  const feedback = read('src/modernization-preview/components/Feedback.tsx');
  for (const token of ["accessibilityRole={state === 'error' ? 'alert' : undefined}", "accessibilityLiveRegion={state === 'error' ? 'polite' : 'none'}"]) {
    if (!feedback.includes(token)) fail(`MP-IH6 shared application error announcement is missing: ${token}`);
  }
}

if (exists('src/modernization-preview/components/Expandable.tsx')) {
  const expandable = read('src/modernization-preview/components/Expandable.tsx');
  for (const token of ['persistentContent', 'persistentContent={primaryInsight}', 'defaultExpanded={false}', 'export const EXPANDABLE_COLLAPSE_DURATION = 150', 'export function MeasuredReveal', 'measuredHeight', 'height: height * progress.value', 'opacity: progress.value', "revealClip: { width: '100%', overflow: 'hidden' }", 'revealMeasureHidden', '<MeasuredReveal visible={expanded}>', 'withTiming(target', 'duration: visible ? motion.standard : EXPANDABLE_COLLAPSE_DURATION', 'easing: visible ? Easing.out(Easing.cubic) : Easing.inOut(Easing.cubic)', 'duration: expanded ? motion.standard : EXPANDABLE_COLLAPSE_DURATION', 'easing: expanded ? Easing.out(Easing.cubic) : Easing.inOut(Easing.cubic)', '<IconStage size={22}>', 'useAuthenticatedScrollFocus', 'pendingExpandFocus.current = true', 'focusSection(sectionRef.current)', 'theme.colors.surfaceHero', 'theme.shadows.todaySurface', "quietSection: { borderRadius: 22 }", "borderColor: borderless || quietSurface ? 'transparent' : theme.colors.border", 'paddingBottom: 12', 'bodyAfterPersistent: { paddingTop: 0 }']) if (!expandable.includes(token)) fail(`Bottom-safe measured expandable-section contract is missing: ${token}`);
  if (expandable.includes('collapsedContent={primaryInsight}') || expandable.split('{primaryInsight}').length > 2) fail('Guide primary insight must render exactly once as persistent content; duplicate expanded/collapsed copies are forbidden.');
  for (const forbidden of ['LinearTransition', 'FadeIn', 'FadeOut', 'layout={layoutTransition}', 'entering={', 'exiting={', 'translateY: (1 - progress.value) * -4', 'rgba(220,227,223,0.58)', 'quietSection: { borderRadius: 22, borderWidth']) if (expandable.includes(forbidden)) fail(`Expandable content must not use layout/enter/exit or transform movement that can stretch or jitter content: ${forbidden}`);
  for (const token of ['hitSlop={4}', "headerPressable: { width: '100%', minHeight: 48", 'setExpanded((value) => !value)']) if (!expandable.includes(token)) fail(`Expandable header interaction contract is missing: ${token}`);
}
if (exists('src/modernization-preview/components/DomainRows.tsx')) {
  const rows = read('src/modernization-preview/components/DomainRows.tsx');
  for (const token of ['theme.metrics.calories', 'theme.metrics.protein', 'theme.metrics.carbs', 'theme.metrics.fats']) if (!rows.includes(token)) fail(`Logged-food nutrition row is missing semantic metric color: ${token}`);
  if (!rows.includes('export function InlineNutritionMetrics')) fail('Food/history nutrition metadata must be owned by the shared InlineNutritionMetrics primitive.');
  for (const token of ['<InlineNutritionMetrics calories={food.calories}', 'RecordRowShell', 'leadingOnPress={onOpenDetails}', 'titleOnPress={onOpenDetails}', 'compact={compact}']) if (!rows.includes(token)) fail(`Food entry shared row/semantic nutrition contract is missing: ${token}`);
  for (const forbidden of ["presentation?: 'card' | 'divider'", '_presentation']) if (rows.includes(forbidden)) fail(`FoodEntryRow must not restore the retired no-op presentation API: ${forbidden}`);
  if (!rows.includes('previousWeightKg')) fail('WeightEntryRow must present trend direction/value relative to the previous check-in.');
  for (const token of ['RecordRowShell', 'WeightThumbnail']) if (!rows.includes(token)) fail(`WeightEntryRow must use the canonical logged-record row/photo structure: ${token}`);
}

if (exists('src/modernization-preview/components/Controls.tsx')) {
  const controls = read('src/modernization-preview/components/Controls.tsx');
  for (const token of ['segmentedIndicator', 'rangeIndicator', 'dateNavigatorMain', 'dateCalendarSlot', 'withTiming(selectedIndex', 'motion.selection', "density?: 'compact' | 'standard'", 'options.length + (hasCalendar ? 1 : 0)']) {
    if (!controls.includes(token)) fail(`Shared Home control contract is missing: ${token}`);
  }
  if (!controls.includes('flex: 5') || !controls.includes('flex: 3')) fail('DateNavigator must preserve the five-slot neutral date arena with centered left/date/right content.');
  if (!controls.includes('height: 44')) fail('Home date/range controls must retain the canonical 44px family height.');
  if (!controls.includes('borderRadius: previewRadii.pill')) fail('Search/date/range controls must use the shared pill geometry.');
  if (controls.includes('Animated.timing(animatedIndex') || controls.includes('useSlidingIndex')) fail('Shared tabs/ranges must not restore the rejected legacy slow sliding-selection implementation.');
}

if (exists('src/modernization-preview/foundation/tokens.ts')) {
  const tokens = read('src/modernization-preview/foundation/tokens.ts');
  for (const token of ['selection: 70', 'fast: 90', 'standard: 140', 'deliberate: 180', 'tapPopScale: 1.08', 'tapPopGrow: 45', 'tapPopReturn: 120', 'iconButtonPopScale: 1.055', 'iconButtonPopGrow: 80', 'iconButtonPopReturn: 150', 'tileIconPopScale: 1.035', 'tileIconPopGrow: 80', 'tileIconPopReturn: 150', 'controlPressIn: 90', 'controlPressOut: 160', 'recordReveal: 200']) if (!tokens.includes(token)) fail(`Professional motion timing contract is missing: ${token}`);
  for (const token of ['previewModalGeometry', 'normalMaxHeightRatio: 0.84']) if (!tokens.includes(token)) fail(`Normal modal geometry token is missing: ${token}`);
  for (const token of ['previewAuthenticatedSectionGeometry', 'headerToContentGap: previewSpacing.sm', 'entryRowVerticalInset: 10']) if (!tokens.includes(token)) fail(`Authenticated section rhythm token is missing: ${token}`);
  for (const token of ['authenticatedGutterCompact: 16', 'authenticatedGutterWide: 24', 'bottomNavHeight: 66', 'bottomNavShrinkScale: 0.90', 'bottomNavBottomGap: 18', 'bottomNavContentGap: 14', 'previewHomeHeroGeometry', 'compactHeight: 286', 'wideHeight: 320']) {
    if (!tokens.includes(token)) fail(`Home structure token contract is missing: ${token}`);
  }
}

if (exists('src/modernization-preview/foundation/motion.ts')) {
  const motion = read('src/modernization-preview/foundation/motion.ts');
  for (const token of ['AccessibilityInfo', 'prefers-reduced-motion: reduce', 'reduceMotionChanged', 'usePreviewMotion', 'triggerPreviewTapPop', 'triggerPreviewIconPop', 'triggerPreviewTileIconPop', 'setPreviewPressProgress', 'previewMotion.iconButtonPopScale', 'previewMotion.iconButtonPopGrow', 'previewMotion.iconButtonPopReturn', 'previewMotion.tileIconPopScale', 'previewMotion.controlPressIn', 'previewMotion.controlPressOut', 'previewMotion.recordReveal', 'withSequence', 'withTiming']) {
    if (!motion.includes(token)) fail(`Preview motion accessibility/press-feedback contract is missing: ${token}`);
  }
} else {
  fail('Preview motion accessibility foundation is missing.');
}

if (exists('src/modernization-preview/foundation/icons.tsx') && exists('src/modernization-preview/foundation/lockedIcons.tsx')) {
  const icons = read('src/modernization-preview/foundation/icons.tsx');
  const lockedIcons = read('src/modernization-preview/foundation/lockedIcons.tsx');
  for (const token of ['Plus,', 'Minus,', 'bottomNavAdd: LockedAddIcon', 'increase: Plus', 'decrease: Minus', 'topPicks: LockedTopPicksIcon', 'mealLog: LockedMealLogIcon']) {
    if (!icons.includes(token)) fail(`Canonical Preview icon ownership is missing: ${token}`);
  }
  for (const forbidden of ['  add: LockedAddIcon', '  remove: Minus']) if (icons.includes(forbidden)) fail(`Retired Preview Plus/Minus alias must stay removed: ${forbidden}`);
  for (const token of ['const TOP_PICKS =', 'LockedTopPicksIcon', 'LockedAddIcon']) if (!lockedIcons.includes(token)) fail(`Locked custom icon family is missing: ${token}`);
}

if (exists('src/modernization-preview/navigation/routes.ts')) {
  const routes = read('src/modernization-preview/navigation/routes.ts');
  if (!routes.includes("route: 'food', label: 'Food', description: 'Quick Log, Auto-Log and Manage', icon: 'mealLog'")) fail('Food route must use the food semantic icon outside the special Bottom Nav Plus treatment.');
}

if (exists('src/modernization-preview/components/DatePickerLauncher.tsx')) {
  const datePicker = read('src/modernization-preview/components/DatePickerLauncher.tsx');
  for (const token of ['ModalComposerShell', 'SingleDateLauncher', 'DateRangeLauncher', 'buildMonthGrid', 'Choose date', 'Choose date range', '>Cancel<', "mode === 'range' ? 'Apply' : 'Done'", 'IconButton', 'label="Previous month"', 'label="Next month"']) {
    if (!datePicker.includes(token)) fail(`Shared cross-platform date-picker contract is missing: ${token}`);
  }
  if (datePicker.includes('DateTimePicker') || datePicker.includes("type: 'date'") || datePicker.includes('showPicker')) fail('Modernization Preview date selection must use the shared fitmacros calendar popup rather than platform-sized native picker UI.');
}
for (const legacyPicker of ['src/modernization-preview/components/NativeDatePickerLauncher.native.tsx', 'src/modernization-preview/components/NativeDatePickerLauncher.web.tsx', 'src/modernization-preview/components/NativeDatePickerLauncher.types.ts']) {
  if (exists(legacyPicker)) fail(`Legacy platform-specific Preview date picker must be removed after shared calendar migration: ${legacyPicker}`);
}

if (exists('src/components/ui/cameraHardwareControls.js') && exists('src/features/assisted-entry/MealScannerComposer.jsx')) {
  const cameraHardware = read('src/components/ui/cameraHardwareControls.js');
  const mealScanner = read('src/features/assisted-entry/MealScannerComposer.jsx');
  for (const token of ['export function buildCameraZoomPresets', 'quickZoomFactors', 'candidateFactors', 'export function normalizeCameraZoomValue']) if (!cameraHardware.includes(token)) fail(`Shared camera zoom-preset owner is missing: ${token}`);
  for (const token of ['buildCameraZoomPresets', 'normalizeCameraZoomValue']) if (!mealScanner.includes(token)) fail(`Production Meal Scanner must consume shared camera zoom ownership: ${token}`);
  for (const forbidden of ['function buildZoomPresets(', 'function normalizeZoomValue(']) if (mealScanner.includes(forbidden)) fail(`Production Meal Scanner must not restore local camera zoom ownership: ${forbidden}`);
}

if (exists('src/modernization-preview/components/Overlays.tsx')) {
  const overlays = read('src/modernization-preview/components/Overlays.tsx');
  if (overlays.includes('export function BottomSheetShell')) fail('Modernization Preview must not retain the retired bottom-sheet implementation after popup-modal normalization.');
  for (const token of ['<Modal transparent visible', 'export function ModalComposerShell', '<CenteredModalShell', 'showCloseButton={props.showCloseButton ?? true}', 'closeLabel={closeLabel}', "justifyContent: 'center'", 'maxWidth: 560', 'resolvePreviewModalViewportGeometry(naturalViewportHeight, minHeight)', 'const resolvedMinHeight = modalViewportGeometry.minHeight', 'maxHeight: normalMaxHeight', 'minHeight: resolvedMinHeight', 'usePreviewOverlayDismiss', 'usePreviewModalAccessibilityScope', 'PreviewModalInitialFocusPolicy', 'initialFocusTargetId?: string', 'accessibilityLabel?: string', 'nativeID={modalScopeId}', 'accessibilityViewIsModal']) {
    if (!overlays.includes(token)) fail(`Shared Preview modal composer contract is missing: ${token}`);
  }
  for (const forbidden of ['CameraCaptureShell', 'CameraCapturePreview', 'mediaPickerService', 'processPreviewAssistedEntry', 'PreviewFocusVisibilityLift', 'cameraRoot:', 'barcodeEntry:']) {
    if (overlays.includes(forbidden)) fail(`Shared modal owner must not regain specialized Camera/Barcode ownership: ${forbidden}`);
  }
  for (const token of ['compact?: boolean', 'edgeDismiss?: boolean', 'headerDivider?: boolean', 'footerDivider?: boolean', 'minHeight?: number', 'contentFill?: boolean', 'viewportHeightOverride?: number', 'fixedTop?: number', 'naturalViewportHeight', 'Math.max(viewportHeight, previewViewport.baseline.height)', 'height: naturalViewportHeight', 'composerContentFill', "edgeDismiss: { position: 'absolute', top: 12, right: 12 }", 'resolvedHeaderDivider', 'resolvedFooterDivider']) {
    if (!overlays.includes(token)) fail(`Shared compact/dividerless modal geometry is missing: ${token}`);
  }
  for (const forbidden of ['effectiveViewportHeight', 'keyboardFrame.height', 'top: keyboardTop', 'bottom: keyboardBottomInset', 'modalRootHeight', 'keyboardAvailableHeight']) {
    if (overlays.includes(forbidden)) fail(`Shared modal must preserve natural layout and leave focus reveal to the shared focus owner: ${forbidden}`);
  }
}

if (exists('src/modernization-preview/components/CameraCaptureShell.tsx')) {
  const cameraShell = read('src/modernization-preview/components/CameraCaptureShell.tsx');
  for (const token of [
    "from '../platform/camera/CameraCapturePreview'",
    "from '../platform/camera/cameraCapture.contract'",
    "from '../platform/media/mediaPickerService'",
    "from '../interaction/viewport/PreviewViewportProvider'",
    "from '../interaction/lifecycle/usePreviewAppActivity'",
    "from '../interaction/lifecycle/usePreviewOperationGuard'",
    "from '../interaction/modal/usePreviewOverlayDismiss'",
    'useCameraCapturePermission()',
    '<CameraCapturePreview',
    'cameraRef.current.capturePhoto(0.9)',
    'cameraRef.current.captureBackdrop(0.72)',
    'cameraRef.current?.applyZoom(option.zoomValue)',
    'mediaPickerService.pickImageFromLibrary()',
    'photoFlashSupported',
    'cameraTorchOn',
    'cameraTorchOff',
    "processingMessage = 'Processing, please wait…'",
    'barcodeProcessingOverlay',
    'CameraGuideFrame',
    '<CameraGuideFrame compact label="Barcode scan guide" />',
    'CAMERA_ZOOM_INDICATOR_WIDTH = 42',
    'CAMERA_ZOOM_INDICATOR_LEFT = 5',
    'lensIndicatorStyle',
    'withTiming(index, { duration: 180 })',
    'cameraFlashOn',
    'cameraFlashOff',
    'processPreviewAssistedEntry',
    'scanEnabled={!scanLocked}',
    'placeholder="Enter barcode number"',
    'keyboardType="number-pad"',
    'accessibilityLabel="Send barcode"',
    'usePreviewOperationGuard',
    'beginOperation',
    'invalidateOperations',
    'isOperationCurrent',
    'usePreviewAppActivity',
    'Capture paused while fitmacros was in the background',
    'Boolean(appActive && permission?.granted',
  ]) {
    if (!cameraShell.includes(token)) fail(`Specialized Camera/Barcode contract is missing: ${token}`);
  }
  for (const forbidden of [
    "from 'expo-camera'",
    "from 'expo-image-picker'",
    'createElement',
    'startScannerCameraStream',
    'getScannerCameraZoomCapabilities',
    'applyScannerCameraZoom',
    'runCameraCaptureFlash',
    'getCameraTorchState',
    'captureFoodScanImageFileFromVideo',
    'useCameraPermissions',
    '<CameraView',
    'launchImageLibraryAsync',
    'getAvailableLensesAsync',
    'webPhotoSessionRef',
    'useBrowserPhotoCamera',
    'barcodeFooterBottom',
    'previewViewport.keyboard.inset + previewSpacing.sm',
  ]) {
    if (cameraShell.includes(forbidden)) fail(`Camera provider/retired geometry must stay outside specialized presentation: ${forbidden}`);
  }
  for (const token of ['PHOTO_CAMERA_BASELINE_FOOTER_HEIGHT', "cameraLayoutFooterHeight = mode === 'photo'", ': PHOTO_CAMERA_BASELINE_FOOTER_HEIGHT', 'const previewViewport = usePreviewViewport()', 'previewViewport.baseline.height', 'barcodeInputFocused', 'FullScreenCaptureModal', 'PreviewFocusRevealSurface', 'targetRef={barcodeInputRef}', 'ref={barcodeInputRef}', 'PreviewTextInput', 'onFocusChange={setBarcodeInputFocused}', 'stableCameraViewportHeight', 'barcodeFooterHeight', 'setBarcodeFooterHeight(event.nativeEvent.layout.height)', 'cameraHeaderHeight', 'cameraFooterHeight', 'cameraShadeDepth', 'cameraTopOffset', 'cameraBottomOffset', 'setCameraHeaderHeight(event.nativeEvent.layout.height)', 'setCameraFooterHeight(event.nativeEvent.layout.height)', 'style={[styles.cameraTopShade, { height: cameraShadeDepth }]}', 'style={[styles.cameraBottomShade, { height: cameraShadeDepth }]}', 'style={[styles.cameraStage, { top: cameraShadeDepth, bottom: cameraShadeDepth }]}']) {
    if (!cameraShell.includes(token)) fail(`Shared Photo-baseline/focus-visible camera geometry is missing: ${token}`);
  }
  for (const forbidden of ['keyboardBottomInset', 'modalHeight - keyboardBottomInset', 'barcodeInputFocused ? { top:']) {
    if (cameraShell.includes(forbidden)) fail(`Barcode must not restore bespoke keyboard-position geometry: ${forbidden}`);
  }
  const captureModal = read('src/modernization-preview/components/FullScreenCaptureModal.tsx');
  const captureGeometry = read('src/modernization-preview/foundation/modalGeometry.ts');
  const previewRoot = read('src/modernization-preview/PreviewRoot.tsx');
  const previewOverlayHost = read('src/modernization-preview/components/PreviewOverlayHost.tsx');

  for (const token of [
    "Platform.OS === 'web'",
    'if (web) {',
    '<WebCaptureOverlay contained={contained} onClose={onClose}>',
    'nativeID={scopeId}',
    'usePreviewModalAccessibilityScope',
    '...StyleSheet.absoluteFillObject',
    'zIndex: 6500',
    'styles.captureFrame',
    'styles.containedFrame',
    'styles.webImmersiveFrame',
    'styles.nativeImmersiveFrame',
    'style={styles.backdrop}',
    'width: geometry.width, height: geometry.height',
    'presentationStyle="fullScreen"',
    'transparent={false}',
  ]) if (!captureModal.includes(token)) fail(`Shared Preview-root capture presentation contract missing: ${token}`);
  if (captureModal.includes('transparent={contained}') || captureModal.includes('presentationStyle={contained')) {
    fail('Web Photo/Barcode must not use the full-window RNW Modal presentation.');
  }
  if (!previewRoot.includes('<PreviewOverlayHost />') || !previewOverlayHost.includes('<CameraCaptureShell')) {
    fail('Web capture must mount directly under the Preview root overlay host.');
  }
  for (const token of [
    'previewLayout.authenticatedMaxWidth',
    'PREVIEW_CAPTURE_DESKTOP_MIN_WIDTH',
    'PREVIEW_CAPTURE_DESKTOP_MIN_HEIGHT',
    'PREVIEW_CAPTURE_MAX_WIDTH = 640',
    'PREVIEW_CAPTURE_MAX_HEIGHT = 820',
    'resolvePreviewCaptureHostGeometry',
  ]) if (!captureGeometry.includes(token)) fail(`Preview workspace camera frame geometry missing: ${token}`);
  if (captureModal.includes('root: { flex: 1')) fail('Contained camera frame must not inherit immersive flex sizing.');
  if (!cameraShell.includes('const frameHeight = contained ? modalHeight : stableCameraViewportHeight')) {
    fail('Camera shade geometry must consume the actual contained frame.');
  }
  for (const forbidden of ['keyboardBottomInset', 'resolvePreviewKeyboardVisibleFrame']) {
    if (captureModal.includes(forbidden)) fail(`Full-screen capture modal must not own focused-control keyboard placement: ${forbidden}`);
  }
  if (cameraShell.includes('style={[styles.barcodeFooter, { bottom: cameraBottomOffset }]}')) fail('Barcode manual entry must stay vertically centered in the lower shaded region instead of returning to the safe-area floor.');
  for (const forbidden of ['height: 150,', 'height: 235,']) {
    if (cameraShell.includes(forbidden)) fail(`Camera interface must not restore asymmetric fixed shade geometry: ${forbidden}`);
  }
}

for (const file of [
  'src/platform/camera/cameraCapture.contract.ts',
  'src/platform/camera/CameraCapturePreview.web.tsx',
  'src/platform/camera/CameraCapturePreview.native.tsx',
  'src/platform/media/mediaPickerService.contract.ts',
  'src/platform/media/mediaPickerService.web.ts',
  'src/platform/media/mediaPickerService.native.ts',
]) {
  if (!exists(file)) fail(`Missing camera/media platform capability file: ${file}`);
}
if (exists('src/platform/camera/CameraCapturePreview.web.tsx')) {
  const cameraWeb = read('src/platform/camera/CameraCapturePreview.web.tsx');
  for (const token of ["from 'expo-camera'", "createElement('video'", 'cameraService.implementation?.startScannerCameraStream', 'runCameraCaptureFlash', 'captureFoodScanImageFileFromVideo', 'cameraService.implementation?.applyScannerCameraZoom']) {
    if (!cameraWeb.includes(token)) fail(`Web camera capability must preserve the approved provider behavior: ${token}`);
  }
}
if (exists('src/platform/camera/CameraCapturePreview.native.tsx')) {
  const cameraNative = read('src/platform/camera/CameraCapturePreview.native.tsx');
  for (const token of ["from 'expo-camera'", 'useCameraPermissions', '<CameraView', 'getAvailableLensesAsync', 'takePictureAsync']) {
    if (!cameraNative.includes(token)) fail(`Native camera capability must preserve Expo Camera behavior: ${token}`);
  }
}

if (exists('src/modernization-preview/state/types.ts')) {
  const previewTypes = read('src/modernization-preview/state/types.ts');
  if (previewTypes.includes("type: 'date-picker'") || previewTypes.includes("type: 'date-range'")) fail('Preview date/calendar selection must stay local to the shared date-picker launcher rather than entering global Preview overlay state.');
  for (const token of ["status: 'loading' | 'success' | 'error'", "tone: 'success' | 'warning' | 'error'", 'barcode?: string;']) {
    if (!previewTypes.includes(token)) fail(`Preview shared feedback/barcode type contract is missing: ${token}`);
  }
}
if (exists('src/modernization-preview/state/types.ts') && exists('src/modernization-preview/state/previewReducer.ts')) {
  const previewTypes = read('src/modernization-preview/state/types.ts');
  const reducer = read('src/modernization-preview/state/previewReducer.ts');
  if (!previewTypes.includes('details?: string')) fail('Food template/log model must support persisted food detail/explanation text.');
  if (!reducer.includes('details: action.details') || !reducer.includes('details: template.details')) fail('Manual food details must persist through saved templates and logged records.');
  if (!previewTypes.includes("export type PreviewEntryPoint = 'login' | 'onboarding' | 'main'")) fail('Modernization Preview must expose the three Admin review entry points.');
  for (const forbidden of ['PreviewHomeMode', 'homeMode:', 'homeWeightRange:', "type: 'SET_HOME_MODE'", "type: 'SET_HOME_WEIGHT_RANGE'"]) {
    if (previewTypes.includes(forbidden) || reducer.includes(forbidden)) fail(`Today must not restore removed tab/range state: ${forbidden}`);
  }
}

if (exists('src/modernization-preview/screens/PreviewHomeScreen.tsx')) {
  const homeScreen = read('src/modernization-preview/screens/PreviewHomeScreen.tsx');
  if (!homeScreen.includes('title="Food Log"') || !homeScreen.includes('defaultExpanded')) fail('Today Food Log must be explicitly expanded by default.');
  for (const token of ['mood="positive"', 'animateCount', 'animateMutations']) if (!homeScreen.includes(token)) fail(`Today smooth-fast motion opt-in is missing: ${token}`);

  const home = read('src/modernization-preview/screens/PreviewHomeScreen.tsx');
  for (const token of ['HeroCarousel', 'NutritionSummaryHero', 'WeightSummaryHero', 'RecordList', 'RecordRemoveAction', 'Food Log', "const TODAY = '2026-09-27'", '<PreviewText variant="hero">Today</PreviewText>', 'borderless', 'color={theme.accent.foreground}', 'divided', 'size={30}', '<FoodLogIcon size={19}', 'onOpenDetails', "context: 'logged'"]) {
    if (!home.includes(token)) fail(`Today mockup-first contract is missing: ${token}`);
  }
  if (home.includes('showSupporting={false}')) fail('Today Guide must reveal its supporting guidance when expanded.');
  for (const forbidden of ['SegmentedControl', 'DateNavigator', 'RangeSelector', 'WeightEntryRow', 'Weight Log', 'Log weight', 'SET_HOME_MODE', 'SET_HOME_WEIGHT_RANGE', 'buildWeightChartSeries', 'CartesianChart']) {
    if (home.includes(forbidden)) fail(`Today must not restore removed controls or Weight Log structure: ${forbidden}`);
  }
}

if (exists('src/modernization-preview/components/HeroCarousel.tsx')) {
  const hero = read('src/modernization-preview/components/HeroCarousel.tsx');
  const shelf = read('src/modernization-preview/components/FoodShelf.tsx');
  const owner = read('src/modernization-preview/interaction/scroll/usePreviewCarouselNavigation.ts');
  const arrows = read('src/modernization-preview/components/CarouselArrowControls.tsx');
  const paging = read('src/modernization-preview/foundation/carouselPaging.ts');
  const wheel = read('src/modernization-preview/interaction/scroll/usePreviewCarouselWheel.web.ts');
  for (const presentation of [hero, shelf]) {
    for (const token of ['usePreviewCarouselNavigation', '<CarouselArrowControls', 'ref={navigation.scrollRef}', 'onScroll={navigation.onScroll}', 'onContentSizeChange={navigation.onContentSizeChange}']) {
      if (!presentation.includes(token)) fail('Carousel must consume the same measured scroll/navigation owner: ' + token);
    }
  }
  for (const token of ['pagingEnabled', 'directionalLockEnabled', 'nestedScrollEnabled', 'HERO_PAGE_SIDE_SPACE', 'HERO_VERTICAL_SHADOW_SPACE', 'scrollSnapType', 'scrollSnapAlign', 'pageVisual', 'previewHomeHeroGeometry']) {
    if (!hero.includes(token)) fail('Today hero paging/presentation must remain intact: ' + token);
  }
  for (const token of ['snapToInterval={128}', 'FoodLogActionButton', 'FoodThumbnail', 'scrollSnapType', 'wheelEnabled:']) {
    if (!shelf.includes(token)) fail('Top Picks shelf presentation and desktop gestures must remain intact: ' + token);
  }
  for (const token of ['measuredContentWidth', 'onViewportLayout', 'resolveCarouselPageCount', 'resolveCarouselTargetOffset', 'goToPage']) {
    if (!owner.includes(token)) fail('Canonical carousel scroll model missing: ' + token);
  }
  if (!arrows.includes('accessibilityLabel') || !wheel.includes('passive: false')) fail('Accessible carousel arrows and mouse-wheel navigation are required.');
  const sizingTokens = read('src/modernization-preview/foundation/tokens.ts');
  if (!sizingTokens.includes('carouselNavigation: 36') || !arrows.includes('previewControlSizes.carouselNavigation')) {
    fail('One canonical shared 36px carousel arrow size is required.');
  }
  if (arrows.includes('size?: number') || hero.includes('size={44}') || shelf.includes('size={36}')) {
    fail('Hero and Top Picks cannot override canonical carousel arrow sizing.');
  }
  if (!hero.includes('centerY={HERO_VERTICAL_SHADOW_SPACE + heroHeight / 2}')
      || !shelf.includes('centerY={previewAuthenticatedSectionGeometry.headerToContentGap + 60}')) {
    fail('Carousel arrows must use shared size-independent vertical centering.');
  }
  if (!hero.includes('edgeOverlap={showDesktopArrows}')
      || !hero.includes('showDesktopArrows && styles.webEdgeOverlap')
      || !arrows.includes('edgeOverlap ? -size / 2 : inset')) {
    fail('Web hero arrow controls must remain half outside the unclipped card edge.');
  }
  if (!shelf.includes('edgeOverlap={showDesktopArrows}')
      || !shelf.includes('showDesktopArrows && styles.webEdgeOverlap')
      || !shelf.includes("styles.section, showDesktopArrows && styles.webEdgeOverlap")) {
    fail('Top Picks desktop navigation must straddle the outer section edge rather than overlap food cards.');
  }
  if (!shelf.includes("Platform.OS === 'web'") || !shelf.includes("webEdgeOverlap: { overflow: 'visible' }")) {
    fail('Top Picks edge-overlap presentation must remain desktop-web-only.');
  }

  if (!paging.includes('resolveCarouselPageCount') || !paging.includes('resolveCarouselTargetOffset')) fail('Carousel paging bounds must use measured extent.');
  if (hero.includes('PanResponder.create') || shelf.includes('PanResponder.create')) fail('Carousels must not add competing pan gesture owners.');
}

if (exists('src/modernization-preview/components/Shells.tsx')) {
  const shells = read('src/modernization-preview/components/Shells.tsx');
  if (!shells.includes("marginHorizontal: 'auto'") || !shells.includes("width: '100%'")) {
    fail('Floating scroll assistant must be centered within the authenticated max-width workspace.');
  }
  for (const token of ['AuthenticatedScrollFocusOptions', 'anchorY?: number', 'ensureVisible?: boolean', 'topGap?: number', 'safeViewportTop', 'options.ensureVisible', 'AuthenticatedScrollFocusContext', 'useAuthenticatedScrollFocus', 'EXPANDABLE_FOCUS_BOTTOM_GAP = 24', 'Math.max(previewLayout.bottomNavContentGap, EXPANDABLE_FOCUS_BOTTOM_GAP)', 'const scrollRef = useRef<PreviewFocusScrollViewRef>(null)', 'programmaticScrollRef', 'programmaticScrollEndTimerRef', 'beginHumanScroll', 'scheduleProgrammaticScrollEnd', 'programmaticScrollRef.current = true', 'if (programmaticScrollRef.current)', 'lastScrollY.current = y', 'onScrollBeginDrag={beginHumanScroll}', 'onTouchStart={beginHumanScroll}', 'onMomentumScrollEnd', 'target.measureInWindow', 'targetHeight', 'hasAnchor', 'targetY - (options.anchorY as number)', 'safeViewportBottom', 'previewLayout.bottomNavHeight', 'navBottomOffset', 'targetBottom - safeViewportBottom', 'scrollRef.current?.measureInWindow', 'scrollRef.current?.scrollTo', 'ref={scrollRef}', '<AuthenticatedScrollFocusContext.Provider value={scrollController}>', 'focusOwnerId="auth-login"', 'focusOwnerId={`authenticated:${activeRoute}`}', 'focusOwnerId={`deep-page:${title}`}']) if (!shells.includes(token)) fail(`Authenticated/shared-shell focus-aware scroll contract is missing: ${token}`);
  if (shells.includes('<ScrollView') || shells.includes('useRef<ScrollView>')) fail('Shared Login/authenticated/deep shells must not restore ordinary ScrollView ownership after MP-IH4.');
  for (const token of ['previewIcons.topNotifications', 'ThemeToggle', 'authenticatedHorizontalInset', 'authenticatedGutterCompact', 'authenticatedGutterWide', 'MaterialFill', 'PreviewBottomNavMotionProvider', 'BottomNavMotionContext', 'useBottomNavMotionValues', 'triggerPreviewTapPop', "dispatch({ type: 'NAVIGATE', route })", 'bottomNavShrinkScale', 'navShrunken', 'BOTTOM_NAV_TAP_RESTORE_DURATION = 270', 'Easing.out(Easing.cubic)', 'destinationPressStyle', 'tapPopEnabled', 'tapPopEnabled={!shrunken}', 'if (tapPopEnabled)', 'triggerPreviewTapPop(scale, motion.reducedMotion)', '<Animated.View style={[styles.addCircle, theme.shadows.subtle, destinationPressStyle]}>', 'onInteraction', 'handleScroll', 'delta > 4', 'delta < -4', 'BOTTOM_NAV_BOTTOM_BOUNCE_GUARD = 36', 'contentSize.height - event.nativeEvent.layoutMeasurement.height', 'withinBottomBounceGuard', "Platform.OS === 'web'", 'bottomNavHeight', 'bottomNavBottomGap', 'bottomNavContentGap']) {
    if (!shells.includes(token)) fail(`Authenticated shell interaction contract is missing: ${token}`);
  }
  for (const forbidden of ['navigationDelay', 'setTimeout(() =>', 'restoreFromTap', "activeRoute === 'food' ? 18 : 0", 'plusRotation', 'animatePlusRotation', 'TOP_NAV_RESTORE_DURATION', 'AuthenticatedTopNav({ hidden', '<AuthenticatedTopNav hidden=', 'topNavAnimatedStyle', 'topNavWorkspaceAnimatedStyle', 'withSpring', 'pressed ? 1.055 : 1']) if (shells.includes(forbidden)) fail(`Retired Bottom Nav rotation/slow-hold/Top Nav hiding behavior must stay removed: ${forbidden}`);
  const notificationIndex = shells.indexOf('label="Notifications"');
  const themeToggleIndex = shells.indexOf('<ThemeToggle');
  if (notificationIndex < 0 || themeToggleIndex < 0 || notificationIndex > themeToggleIndex) fail('Top Nav must place Notifications before the quieter Light/Dark toggle.');
  for (const forbidden of ['SearchField', 'previewIcons.topSearch', 'PREVIEW_SEARCH_INDEX']) if (shells.includes(forbidden)) fail(`Authenticated Top Nav must keep Search under More, not in the shared Top Nav: ${forbidden}`);
  if (!shells.includes('previewLayout.authenticatedMaxWidth') || !shells.includes('previewLayout.bottomNavMaxWidth') || !shells.includes('topNavWorkspace')) fail('Authenticated Preview web sizing must keep content, Top Nav and Bottom Nav on shared responsive workspace tokens.');
  if (!shells.includes('height: previewLayout.topNavHeight + insets.top') || !shells.includes('minHeight: previewLayout.topNavHeight') || !shells.includes("overflow: 'visible'")) fail('Top Nav must remain statically visible at its token-owned height.');
  if (!shells.includes("width: '100%'")) fail('Authenticated Preview shell must keep a stable full-width mobile content contract.');
  for (const forbidden of ['bottomActiveIndicator', 'BottomNavSurface', 'bottomNavIndicatorGeometry', 'previousBottomNavRoute', 'previousBottomNavWidth', 'translateY: -11']) if (shells.includes(forbidden)) fail(`Bottom Nav must not restore a moving highlighter or custom surface geometry: ${forbidden}`);
  if (!shells.includes('const Icon = isAdd ? previewIcons.bottomNavAdd : previewIcons[item.icon]') || !shells.includes('<MaterialFill color={theme.accent.base} />') || !shells.includes('<Icon size={32} color="#FFFFFF" />')) fail('Bottom Nav Plus must exclusively use the locked custom Plus inside the separately material-filled Accent circle.');
  if (!shells.includes("bottom: bottomOffset") || !shells.includes("bottom: previewLayout.bottomNavHeight + navBottomOffset + previewSpacing.xs")) fail('Bottom Nav and dock must share the low, safe bottom-anchor contract.');
}

if (exists('src/modernization-preview/screens/PreviewFoodScreen.tsx')) {
  const foodScreen = read('src/modernization-preview/screens/PreviewFoodScreen.tsx');
  for (const token of ['FoodShelfCarousel', 'FoodLogActionButton', 'QuickLogMethodGrid', "'Library'", "'Search Results'", '<previewIcons.mealLog size={19}', '<previewIcons.topSearch size={19}', "type: 'log-food'", 'actionKey', 'search-results', 'buildPreviewFoodDiscoveryViewModel', 'foodDiscovery.topPicks', 'quickLogLibrary', 'count={sectionItems.length}', 'pageSize={quickLogLibrary ? 10', "revealMode={quickLogLibrary ? 'paged' : 'all'}"]) {
    if (!foodScreen.includes(token)) fail(`Quick Log approved structure is missing: ${token}`);
  }
  for (const forbidden of ['function buildTopPicks(', 'function getTimeOfDayCategory(', "new Date().getHours()", "!log.id.startsWith('preview-log-')", 'libraryExpanded', 'librarySectionRef', 'SectionReturnToTopAction', 'AuthenticatedScrollToTopAction', "moreLabel: 'View All'", "lessLabel: 'View Less'", 'viewControl={canToggleLibrary', 'QUICK_FILTERS', 'sourceFilter', 'bottomDock=', 'QuickLogActionDock', "type: 'food-category'"]) {
    if (foodScreen.includes(forbidden)) fail(`Quick Log must not restore screen-owned semantic/filter/dock/category-popover logic: ${forbidden}`);
  }
  if (foodScreen.includes('pressEffect="pop"')) fail('Manage entry-row action must rely on IconButton shared feedback without the retired per-call pressEffect override.');
}

if (exists('src/modernization-preview/components/FoodShelf.tsx') && exists('src/modernization-preview/components/DomainRows.tsx') && exists('src/modernization-preview/components/Records.tsx')) {
  const foodShelf = read('src/modernization-preview/components/FoodShelf.tsx');
  const domainRows = read('src/modernization-preview/components/DomainRows.tsx');
  const records = read('src/modernization-preview/components/Records.tsx');
  for (const token of ['onOpenDetails', 'View details for', 'styles.photoAction']) if (!foodShelf.includes(token)) fail(`Top Picks detail-entry contract is missing: ${token}`);
  for (const token of ['onOpenDetails', 'leadingOnPress={onOpenDetails}', 'titleOnPress={onOpenDetails}']) if (!domainRows.includes(token)) fail(`Food row detail-entry contract is missing: ${token}`);
  for (const token of ['leadingOnPress?:', 'titleOnPress?:', 'event.stopPropagation()', 'styles.titleAction']) if (!records.includes(token)) fail(`Shared row sub-action contract is missing: ${token}`);
}

if (exists('src/modernization-preview/components/Controls.tsx')) {
  const controls = read('src/modernization-preview/components/Controls.tsx');
  for (const token of ['export function SearchField', 'const [focused, setFocused] = useState(false)', 'onFocus={() => setFocused(true)}', 'onBlur={() => setFocused(false)}', "borderColor: focused ? theme.accent.base : 'transparent'", 'borderWidth: 1', 'styles.clearIconQuiet', 'backgroundColor: theme.colors.canvas']) {
    if (!controls.includes(token)) fail(`SearchField active-accent border contract is missing: ${token}`);
  }
}

if (exists('src/modernization-preview/state/types.ts') && exists('src/modernization-preview/state/previewReducer.ts')) {
  const previewTypes = read('src/modernization-preview/state/types.ts');
  const previewReducer = read('src/modernization-preview/state/previewReducer.ts');
  if (!previewTypes.includes('actionKey: string') || !previewTypes.includes('actionKey?: string')) fail('Quick Log action state must retain the initiating control key through the overlay contract.');
  if (!previewReducer.includes('actionKey: action.actionKey') || !previewReducer.includes('actionKey: string')) fail('Quick Log reducer must retain the initiating control key through loading and success states.');
}

if (exists('src/modernization-preview/screens/PreviewMoreScreen.tsx')) {
  const more = read('src/modernization-preview/screens/PreviewMoreScreen.tsx');
  if (more.includes('SearchField') || more.includes('PREVIEW_SEARCH_INDEX') || more.includes('Search fitmacros')) fail('More must invoke the shared Search overlay rather than duplicate search implementation.');
  for (const token of ['title="Search"', "type: 'SET_OVERLAY', overlay: { type: 'search' }", 'SelectionChips<PreviewThemeMode>', "type: 'SET_THEME'", 'MoreSection title="Settings"']) if (!more.includes(token)) fail(`More settings contract is missing: ${token}`);
  for (const token of ['usePreviewRuntime', 'MoreSection title="Preview"', 'label="Exit Preview"', 'detail="Return to Admin"', 'onPress={exitPreview}']) if (!more.includes(token)) fail(`Preview exit ownership in More is missing: ${token}`);

}


if (exists('src/modernization-preview/components/Button.tsx')) {
  const button = read('src/modernization-preview/components/Button.tsx');
  for (const token of ['export function DismissButton', 'label={label}', 'framed', 'size={36}', 'previewIcons.close', 'export function ActionTileButton', 'triggerPreviewTileIconPop', 'setPreviewPressProgress', 'pressedLayerStyle', 'compressed variant="button-pressed"']) if (!button.includes(token)) fail(`Shared button interaction contract is missing: ${token}`);
  for (const forbidden of ['setPreviewPillPressDepth', 'translateY: pressDepth.value', 'pressedContent']) if (button.includes(forbidden)) fail(`Large/pill buttons must keep centered geometry with material-only press feedback: ${forbidden}`);
}
if (exists('src/modernization-preview/components/MaterialFill.tsx')) {
  const materialFill = read('src/modernization-preview/components/MaterialFill.tsx');
  for (const token of ['compressed = false', 'compressionStrength', 'compressed ? 0.72 : 1']) if (!materialFill.includes(token)) fail(`Compressed material press state is missing: ${token}`);
}
if (exists('src/modernization-preview/components/Controls.tsx')) {
  const controls = read('src/modernization-preview/components/Controls.tsx');
  for (const token of ['label="Previous date"', 'label="Next date"', 'const Decrease = previewIcons.decrease', 'const Increase = previewIcons.increase', 'const iconSize = 18', 'const strokeWidth = 2.3']) if (!controls.includes(token)) fail(`Shared icon/quantity-control interaction contract is missing: ${token}`);
}

if (exists('src/modernization-preview/components/Shells.tsx')) {
  const shells = read('src/modernization-preview/components/Shells.tsx');
  for (const token of ['export type AuthenticatedScrollSnapshot', 'logicalContentHeight: number', 'export function useAuthenticatedScrollController', 'scrollToTop: () => void', 'scrollToBottom: () => void', 'const scrollToTop = useCallback', 'const scrollToBottom = useCallback', "scrollRef.current?.scrollTo({ y: 0, animated: true })", 'scrollRef.current?.scrollToEnd({ animated: true })', 'structuralBottomClearance', 'logicalContentHeight: Math.max(0, nextPhysical.contentHeight - structuralBottomClearance)', 'publishScrollSnapshot', 'onContentSizeChange={(_width, height) => publishScrollSnapshot({ contentHeight: height })}', 'onLayout={(event) => publishScrollSnapshot({ viewportHeight: event.nativeEvent.layout.height })}', 'sharedBottomContentClearance', 'floatingOverlayClearance', 'previewScrollJumpGeometry.visibleSize + previewScrollJumpGeometry.contentGap', '+ sharedBottomContentClearance', 'paddingBottom: structuralBottomClearance', '- EXPANDABLE_FOCUS_BOTTOM_GAP\n            - floatingOverlayClearance', 'previewScrollJumpGeometry.navGap', 'getScrollSnapshot', 'subscribeScroll', 'scrollSubscribersRef', 'floatingOverlay?: ReactNode', 'floatingOverlayWrap', "alignItems: 'center'"]) {
    if (!shells.includes(token)) fail(`Authenticated scroll-controller/floating-action contract is missing: ${token}`);
  }
}

if (exists('src/modernization-preview/components/Expandable.tsx')) {
  const expandable = read('src/modernization-preview/components/Expandable.tsx');
  for (const token of ['collapsedHeight = 0', 'expandedHeight', 'fill = false', 'persistentCollapsedContent', 'collapsedHeight + Math.max(0, height - collapsedHeight) * progress.value', 'expandedHeight === undefined && measuredHeight === null && visible ? null : revealStyle', 'revealContentFill']) {
    if (!expandable.includes(token)) fail(`MeasuredReveal persistent viewport contract is missing: ${token}`);
  }
}
if (!exists('src/modernization-preview/components/ScrollNavigation.tsx')) {
  fail('Shared ScrollNavigation owner is missing.');
} else {
  const scrollNavigation = read('src/modernization-preview/components/ScrollNavigation.tsx');
  for (const token of ['export type ScrollJumpDirection', 'export type ScrollJumpMetrics', 'export function hasScrollableOverflow', "Pick<ScrollJumpMetrics, 'viewportSize' | 'contentSize'>", 'export function resolveScrollJumpDirection', 'hasScrollableOverflow({ viewportSize, contentSize })', "return atBottom ? 'up' : 'down'", 'export function ScrollJumpButton', 'previewScrollJumpGeometry.visibleSize', 'previewIcons.scrollUp', 'previewIcons.scrollDown', 'theme.colors.surfaceRaised', 'theme.colors.neutralIcon', 'Animated.loop', 'export function AuthenticatedScrollJumpAction', 'logicalContentHeight', 'contentSize: snapshot.logicalContentHeight', 'resolveScrollJumpDirection', 'scrollController.subscribeScroll', 'scrollController.scrollToBottom()', 'scrollController.scrollToTop()']) {
    if (!scrollNavigation.includes(token)) fail(`Shared scroll-jump navigation contract is missing: ${token}`);
  }
}

if (exists('src/modernization-preview/components/Records.tsx')) {
  const records = read('src/modernization-preview/components/Records.tsx');
  for (const token of ['imageUri?: string', "photoKind?: 'captured' | 'barcode'", 'barcode?: string', "photoKind === 'barcode'", 'BarcodeResultVisual', "barcode={barcode || '—'}"]) if (!records.includes(token)) fail(`Assisted food-photo thumbnail contract is missing: ${token}`);
  if (records.includes('<Barcode size={Math.round(size * 0.48)}')) fail('Barcode food photos must use the shared dynamic gradient visual, not an icon-only placeholder.');
  for (const token of ['pageSize = 5', 'RecordSection', 'RecordRowShell', 'WeightThumbnail', 'Show More', 'Show Less', 'EntryImagePlaceholder', 'imagePlaceholder', 'borderless = true', 'quietSurface = true', 'MeasuredReveal', 'useAuthenticatedScrollFocus', 'animateMutations = false', 'visualItems', 'rowVisibility', 'mutationPrimaryKeys', 'previousItemsRef', 'addedKeys', 'removedKeys', 'focusSection(listRef.current)', 'focusSection(loadControlsRef.current, { anchorY })', "pendingFocusRef = useRef<'expand' | 'collapse' | null>(null)", 'const renderLoadControl', 'const renderStaticRows', 'duration={motion.recordReveal}', 'motion.recordReveal', 'overflowPages', 'page.start < cappedVisibleCount', 'previewAuthenticatedSectionGeometry.entryRowVerticalInset', "icon = 'decrease'", 'strokeWidth={2.3}', 'selected = false', 'selected?: boolean', 'backgroundColor: selected ? theme.colors.surfaceSoft : theme.colors.surfaceEntry', 'accessibilityState={selected ? { selected: true } : undefined}']) {
    if (!records.includes(token)) fail(`Canonical RecordList shared reveal/focus/icon/spacing contract is missing: ${token}`);
  }
  for (const token of ["recordRows: { gap: 0 }", "overflowRows: { paddingTop: 0 }", "row: { minHeight: 68", "borderBottomWidth: StyleSheet.hairlineWidth", "compactRow: { minHeight: 64, paddingVertical: previewAuthenticatedSectionGeometry.entryRowVerticalInset }", "listStack: { gap: 0, marginTop: -previewAuthenticatedSectionGeometry.entryRowVerticalInset }", "loadControls: { minHeight: 36, marginTop: 10, paddingTop: 2, paddingBottom: 0", "loadMore: { minHeight: 36, borderRadius: previewRadii.pill"]) {
    if (!records.includes(token)) fail(`Canonical record-list geometry is missing: ${token}`);
  }
  for (const token of ["revealMode = 'all'", "revealMode?: 'all' | 'paged'", 'const [visibleCount, setVisibleCount] = useState(pageSize)', "revealMode === 'paged'", 'setVisibleCount(pageSize)', 'const collapsePagedOverflow', "pendingFocusRef.current = 'expand'", 'renderLoadControl({', 'showMore: hasMore']) {
    if (!records.includes(token)) fail(`Large-library paged RecordList contract is missing: ${token}`);
  }
  for (const forbidden of ['visibleItems.map', "icon = 'remove'", "icon?: 'remove'", 'viewControl', 'SectionTextAction', 'focusMode === \'expand\' ? motion.standard', 'FadeIn', 'animatedKeys', 'LinearTransition', 'layout={', 'cardRow:', 'card?: boolean', 'theme.shadows.subtle']) {
    if (records.includes(forbidden)) fail(`RecordList must not restore an instant paged branch or competing row/icon ownership: ${forbidden}`);
  }
}
if (exists('src/modernization-preview/components/PreviewSurface.tsx')) {
  const previewSurface = read('src/modernization-preview/components/PreviewSurface.tsx');
  for (const token of ["export type PreviewSurfaceVariant = 'primary' | 'floating' | 'transparent'", "variant = 'primary'", "variant === 'floating'", "backgroundColor: theme.colors.surfaceEntry", "backgroundColor: theme.colors.surfaceRaised", 'theme.colors.border', 'theme.shadows.authenticatedSurface', 'theme.shadows.raised', 'previewAuthenticatedSurfaceGeometry.primaryRadius']) if (!previewSurface.includes(token)) fail(`Canonical authenticated surface contract is missing: ${token}`);
  for (const forbidden of ["'today'", "'section'", "'hero'", "'elevated'", 'todaySurface', 'surfaceSection', 'borderStrong', 'theme.shadows.subtle']) if (previewSurface.includes(forbidden)) fail(`PreviewSurface must not restore screen-specific or legacy parallel surface ownership: ${forbidden}`);
}

if (exists('src/modernization-preview/components/Controls.tsx') && exists('src/modernization-preview/components/Cards.tsx') && exists('src/modernization-preview/components/Expandable.tsx')) {
  const controls = read('src/modernization-preview/components/Controls.tsx');
  const cards = read('src/modernization-preview/components/Cards.tsx');
  const expandable = read('src/modernization-preview/components/Expandable.tsx');
  if (!controls.includes("tone = 'neutral'")) fail('Count pills must default to neutral presentation rather than Accent.');
  for (const token of ['animateChanges = false', 'previousValue', 'opacity.value = 0.55', 'duration: motion.fast']) if (!controls.includes(token)) fail(`Subtle CountPill change motion is missing: ${token}`);
  if (!controls.includes("backgroundColor: theme.colors.surfaceNeutral")) fail('CountPill fill must use the shared neutral surface, independent of Accent family.');
  for (const token of ['AccentSelectionFill', 'MaterialFill', 'theme.accent.hover']) if (!controls.includes(token)) fail(`Shared textured Accent selection contract is missing: ${token}`);
  if (!cards.includes("countTone = 'neutral'")) fail('Section headers must default item counts to neutral presentation.');
  for (const token of ['homeHeroFrame', "height: '100%'", 'homeSurfaceStyle', 'radial-gradient(circle at 0% 0%', 'radial-gradient(circle at 100% 100%', '<PreviewSurface', 'variant="primary"', 'previewAuthenticatedSurfaceGeometry.primaryRadius', '<SectionHeader', 'styles.sectionBody', 'previewAuthenticatedSectionGeometry.headerToContentGap']) if (!cards.includes(token)) fail(`Approved authenticated card/hero composition contract is missing: ${token}`);
  for (const token of ["theme.mode === 'dark' ? 0.028 : 0.18", "'rgba(83, 139, 178, 0.028)'"]) if (!cards.includes(token)) fail(`Dark Hero atmospheric gradients/shadow must remain subtle: ${token}`);
  for (const forbidden of ['HomeHeroSurface', 'TodaySurfaceShapes']) if (cards.includes(forbidden)) fail(`Home HeroCard must not restore SVG-owned geometry: ${forbidden}`);
  for (const token of ['quietSurface', "variant={borderless && !quietSurface ? 'transparent' : 'primary'}", 'backgroundColor: theme.colors.surfaceNeutral', 'previewAuthenticatedSurfaceGeometry.insetRadius', 'previewAuthenticatedSectionGeometry.headerToContentGap', "mood?: 'positive' | 'neutral' | 'negative'", 'previewIcons.guidePositive', 'previewIcons.guideNeutral', 'previewIcons.guideNegative', '<HighlightIcon size={27}', 'EXPANDABLE_COLLAPSE_DURATION = 150']) if (!expandable.includes(token)) fail(`Authenticated expandable/Guide contract is missing: ${token}`);
  if (expandable.includes('guideHighlight') || expandable.includes('insightGlyphWrap, { backgroundColor')) fail('Guide mood icon must not restore the filled CircleCheck highlight treatment.');
  for (const forbidden of ["rgba(255,255,255,0.80)", "rgba(255,255,255,0.035)"]) if (expandable.includes(forbidden)) fail(`Today Guide/Food Log quietSurface must share the Hero surface token rather than restore an opacity veil: ${forbidden}`);
  if (expandable.includes("rgba(96,181,124,0.14)") || expandable.includes("rgba(63,117,101,0.07)") || expandable.includes('backgroundColor: theme.colors.surfaceSoft')) fail('Guide highlight must not restore Accent-tinted recommendation surfaces.');
  if (cards.includes('theme.shadows.authenticatedSurface') || cards.includes('theme.shadows.todaySurface') || cards.includes('borderColor: theme.colors.borderStrong')) fail('Cards must consume PreviewSurface instead of duplicating authenticated surface shadow/border ownership.');
  if (expandable.includes('theme.shadows.authenticatedSurface') || expandable.includes('theme.shadows.todaySurface') || expandable.includes('backgroundColor: quietSurface') || expandable.includes('borderColor: borderless || quietSurface')) fail('ExpandableSection must consume PreviewSurface instead of duplicating authenticated surface ownership.');
}

if (exists('src/modernization-preview/components/Button.tsx')) {
  const buttons = read('src/modernization-preview/components/Button.tsx');
  for (const token of ['export function ThemeToggle', "accessibilityRole=\"switch\"", 'THEME_TOGGLE_WIDTH = 54', 'THEME_TOGGLE_HEIGHT = 32', 'THEME_TOGGLE_THUMB_SIZE = 28', 'THEME_TOGGLE_BORDER_WIDTH = 1', 'THEME_TOGGLE_INNER_GAP = 1', 'THEME_TOGGLE_LIGHT_X = 0', 'THEME_TOGGLE_DARK_X =', 'THEME_TOGGLE_BORDER_WIDTH * 2', 'THEME_TOGGLE_INNER_GAP * 2', 'borderWidth: THEME_TOGGLE_BORDER_WIDTH', 'padding: THEME_TOGGLE_INNER_GAP', "alignItems: 'flex-start'", 'withTiming(', 'previewAppearanceColors.darkThemeIcon', 'previewAppearanceColors.lightThemeIcon', 'backgroundColor: theme.colors.surfaceNeutral', 'color={iconColor}']) if (!buttons.includes(token)) fail(`Compact Light/Dark toggle contract is missing: ${token}`);
  for (const forbidden of ['THEME_TOGGLE_THUMB_SIZE = 26', 'THEME_TOGGLE_INSET', 'THEME_TOGGLE_TRAVEL', "position: 'absolute'"]) if (buttons.includes(forbidden)) fail(`Theme toggle must keep the 28px thumb on the corrected border-box geometry: ${forbidden}`);
  for (const forbidden of ['#FFF3CF', '#E3A52B']) if (buttons.includes(forbidden)) fail(`Theme toggle must not restore the aggressive highlighted treatment: ${forbidden}`);
  for (const token of ['triggerPreviewIconPop(pressScale, motion.reducedMotion)', 'iconButtonContent']) if (!buttons.includes(token)) fail(`Shared IconButton tap-pop contract is missing: ${token}`);
  for (const forbidden of ["pressEffect?: 'default' | 'pop'", "pressEffect === 'pop'"]) if (buttons.includes(forbidden)) fail(`Shared IconButton must not restore per-call press-effect forks: ${forbidden}`);
  if (!buttons.includes("tone?: 'accent' | 'positive' | 'danger' | 'neutral'") || !buttons.includes("tone === 'positive' ? theme.status.success")) fail('Shared circular actions must support the bright positive material family.');
  for (const token of ['export function CircularActionButton', 'triggerPreviewIconPop(pressScale, motion.reducedMotion)', 'styles.circularActionVisual', 'circularActionVisual']) if (!buttons.includes(token)) fail(`Circular/entry-row action tap-pop contract is missing: ${token}`);
  if (buttons.includes("pressed && !disabled && { transform: [{ scale: 0.97 }]")) fail('Circular/entry-row actions must not retain the old shrink-on-hold feedback.');
  for (const token of ['authenticatedRadius', 'borderRadius: previewRadii.pill', "variant === 'public-primary' ? styles.publicRadius : styles.authenticatedRadius"]) if (!buttons.includes(token)) fail(`Canonical flat authenticated Button contract is missing: ${token}`);
  for (const token of ['MaterialFill', 'const materialBaseColor', '<MaterialFill color={materialBaseColor} />', 'compressed variant="button-pressed"']) if (!buttons.includes(token)) fail(`Authenticated primary buttons must consume the shared centered material press treatment: ${token}`);
  for (const forbidden of ['PrimaryButtonFill', 'previewPrimaryHighlight']) if (buttons.includes(forbidden)) fail(`Authenticated Button must stay shared rather than restoring legacy decorative ownership: ${forbidden}`);
}

if (exists('src/modernization-preview/components/Records.tsx')) {
  const records = read('src/modernization-preview/components/Records.tsx');
  for (const token of ['export function RecordRemoveAction', "icon = 'decrease'", "icon?: 'decrease' | 'delete'", 'previewIcons[icon]', 'CircularActionButton']) if (!records.includes(token)) fail(`Canonical logged-entry remove action is missing: ${token}`);
}
for (const file of ['src/modernization-preview/screens/PreviewHomeScreen.tsx', 'src/modernization-preview/screens/PreviewHistoryScreen.tsx']) {
  if (!exists(file)) continue;
  const source = read(file);
  if (!source.includes('RecordRemoveAction')) fail(`${file} must consume the canonical shared remove action for logged records.`);
}

if (exists('src/modernization-preview/components/Overlays.tsx')) {
  const overlays = read('src/modernization-preview/components/Overlays.tsx');
  for (const token of ['const scrim = theme.colors.scrim', 'PreviewSurface', 'variant="floating"', 'detailsPanel: { borderRadius: previewAuthenticatedSurfaceGeometry.primaryRadius }', 'confirmationPanel: { borderRadius: previewAuthenticatedSurfaceGeometry.primaryRadius }', 'DismissButton', 'closeLabel="Close confirmation"', 'confirmationLead', 'borderBottomColor: theme.colors.divider', 'borderTopColor: theme.colors.divider']) if (!overlays.includes(token)) fail(`Shared modal theme-cohesion contract is missing: ${token}`);
  for (const forbidden of ["rgba(0,0,0,0.68)", "rgba(0,0,0,0.62)", "detailsPanel: { borderRadius: 30, minHeight: 520", "confirmationPanel: { borderRadius: 26, minHeight: 220"]) if (overlays.includes(forbidden)) fail(`Legacy modal visual treatment must stay retired: ${forbidden}`);
}

if (exists('src/modernization-preview/components/PreviewOverlayHost.tsx')) {
  const host = read('src/modernization-preview/components/PreviewOverlayHost.tsx');
  for (const token of [
    "overlay.type === 'search'", '<PreviewSearchOverlay',
    "overlay.type === 'food-details'", '<PreviewFoodDetailsOverlay',
    "overlay.type === 'history-day'", '<PreviewHistoryDayOverlay',
    "overlay.type === 'adjustment-add-food'", '<PreviewAdjustmentAddFoodOverlay',
    "overlay.type === 'weight-checkin'", '<PreviewWeightCheckInOverlay',
    "overlay.type === 'manual-food'", '<PreviewManualFoodOverlay',
    "overlay.type === 'manage-menu'", '<PreviewManageFoodMenuOverlay',
    "overlay.type === 'confirm'", '<PreviewConfirmationOverlay',
    'VoiceCaptureComposer', "source: 'voice', draft",
  ]) if (!host.includes(token)) fail(`Thin PreviewOverlayHost routing contract is missing: ${token}`);
  for (const forbidden of ['StyleSheet.create', 'function PreviewSearchOverlay(', 'function PreviewFoodDetailsOverlay(', 'function PreviewHistoryDayOverlay(', 'function PreviewConfirmationOverlay(']) {
    if (host.includes(forbidden)) fail(`PreviewOverlayHost must remain routing-only: ${forbidden}`);
  }
  for (const forbidden of ['function VoiceCapture()', 'voicePromptCard', 'waveform:', 'Estimated from the described sandwich ingredients', "tone: 'info'"]) {
    if (host.includes(forbidden)) fail(`Retired simulated Voice/toast implementation must stay removed: ${forbidden}`);
  }
}

if (exists('src/modernization-preview/components/PreviewConfirmationOverlay.tsx')) {
  const confirmation = read('src/modernization-preview/components/PreviewConfirmationOverlay.tsx');
  for (const token of ['ConfirmationDialogShell', '>Cancel<', '>Delete<', 'delete-food-log', 'delete-weight-checkin', 'variant="destructive-filled"']) {
    if (!confirmation.includes(token)) fail(`Shared destructive confirmation contract is missing: ${token}`);
  }
  for (const forbidden of ["'Delete food entry?'", 'FoodEntryRow food={foodLog} logged={foodLog} compact', 'FoodDetailMetric', 'Food information']) {
    if (confirmation.includes(forbidden)) fail(`Retired food modal presentation must stay removed: ${forbidden}`);
  }
}

if (exists('src/modernization-preview/components/PreviewFoodOverlays.tsx')) {
  const foodOverlays = read('src/modernization-preview/components/PreviewFoodOverlays.tsx');
  for (const token of ['ModalComposerShell', 'variant="details"', 'closeLabel="Close food details"', 'maxWidth={520}', 'FoodModalSummary', 'FoodNutritionBoxes', 'FoodDetailsPanel', 'barcode={barcode}', 'barcode={food.barcode || template?.barcode}', 'ToggleSettingRow', 'label="Save as Template"', 'onChange={setSaveAsTemplate}']) {
    if (!foodOverlays.includes(token)) fail(`Food overlay presentation/shared-setting contract is missing: ${token}`);
  }
  for (const forbidden of ['SwitchControl label="Save as Template"', 'styles.switchRow', 'styles.switchCopy']) {
    if (foodOverlays.includes(forbidden)) fail(`Manual Food must consume ToggleSettingRow instead of rebuilding shared setting-row geometry: ${forbidden}`);
  }
}

if (exists('src/modernization-preview/components/PreviewHistoryOverlays.tsx')) {
  const historyOverlays = read('src/modernization-preview/components/PreviewHistoryOverlays.tsx');
  for (const token of ['title="Weight Check-In"', '>Cancel<', '>Check-in<', 'modalActionButton']) {
    if (!historyOverlays.includes(token)) fail(`Shared Weight Check-In modal contract is missing: ${token}`);
  }
  if (historyOverlays.includes('only affects the Modernization Preview') || historyOverlays.includes('Preview check-in')) {
    fail('User-facing Home overlays must read like production UI rather than exposing Preview-only copy.');
  }
}

if (exists('src/modernization-preview/foundation/useVisualKeyboardViewport.ts')) {
  fail('Preview foundation must not own browser/native keyboard viewport mechanics after platform-capability migration.');
}
for (const file of [
  'src/platform/keyboard/keyboardViewport.contract.ts',
  'src/platform/keyboard/useKeyboardViewport.web.ts',
  'src/platform/keyboard/useKeyboardViewport.native.ts',
]) {
  if (!exists(file)) fail(`Missing keyboard viewport platform capability: ${file}`);
}
if (exists('src/platform/keyboard/useKeyboardViewport.web.ts')) {
  const keyboardViewportWeb = read('src/platform/keyboard/useKeyboardViewport.web.ts');
  for (const token of ['window.visualViewport', "visualViewport.addEventListener('resize'", "visualViewport.addEventListener('scroll'", 'viewportOffsetTop', 'keyboardInset', 'keyboardVisible: keyboardInset > 120', 'stableViewportHeight']) {
    if (!keyboardViewportWeb.includes(token)) fail(`Web keyboard viewport capability is missing: ${token}`);
  }
}
if (exists('src/platform/keyboard/useKeyboardViewport.native.ts')) {
  const keyboardViewportNative = read('src/platform/keyboard/useKeyboardViewport.native.ts');
  for (const forbidden of ['window.', 'document.', 'navigator.']) {
    if (keyboardViewportNative.includes(forbidden)) fail(`Native keyboard viewport capability must remain browser-free: ${forbidden}`);
  }
}

if (exists('src/modernization-preview/foundation/tokens.ts')) {
  const radii = read('src/modernization-preview/foundation/tokens.ts');
  const form = read('src/modernization-preview/components/FormControl.tsx');
  const overlays = read('src/modernization-preview/components/Overlays.tsx');
  for (const token of ['modalRadius: 24', 'fieldRadius: 14', 'compactControlRadius: 12']) {
    if (!radii.includes(token)) fail(`Authenticated semantic corners missing: ${token}`);
  }
  for (const token of ['borderRadius: previewAuthenticatedSurfaceGeometry.modalRadius', 'borderRadius: previewAuthenticatedSurfaceGeometry.compactControlRadius']) {
    if (!overlays.includes(token)) fail(`Modal surface/compact control radius ownership missing: ${token}`);
  }
  if (!form.includes('const radius = previewAuthenticatedSurfaceGeometry.fieldRadius') || !form.includes('borderRadius: previewAuthenticatedSurfaceGeometry.fieldRadius')) {
    fail('Outlined field and notch must use the same semantic field corner radius.');
  }
}
if (exists('src/modernization-preview/components/VoiceCaptureComposer.tsx')) {
  const voice = read('src/modernization-preview/components/VoiceCaptureComposer.tsx');
  for (const token of ["from '../platform/audio/useVoiceCapture'", "from '../interaction/viewport/PreviewViewportProvider'", "from '../interaction/lifecycle/usePreviewAppActivity'", "from '../interaction/lifecycle/usePreviewOperationGuard'", 'useVoiceCapture(100)', 'const previewViewport = usePreviewViewport()', 'resolvePreviewModalViewportGeometry(stableViewportHeight, requestedVoiceModalMinHeight)', 'const voiceModalMinHeight = voiceModalGeometry.minHeight ?? 0', 'startVoiceCapture()', 'stopVoiceCapture()', 'cancelVoiceCapture()', 'cleanupVoiceCapture()', '<ModalComposerShell', 'showCloseButton={false}', 'showHandle', 'minHeight={voiceModalMinHeight}', 'fixedHeight={voiceModalMinHeight}', 'contentScrollEnabled', '<RadialGradient id="voiceMicEdgeGlow"', '<Mic size={39} color={theme.colors.neutralIcon}', 'statusTitle', 'statusDetail', 'FormControl', 'centerEmptyLabel', 'onFocus={() => setTextFocused(true)}', 'usePreviewOperationGuard', 'beginOperation', 'invalidateOperations', 'isOperationCurrent', 'usePreviewAppActivity', 'Voice capture paused while fitmacros was in the background', "if (!text.trim()) return", 'Math.ceil(text.length / 36)', 'voiceCanvas', 'transcribePreviewVoiceRecording', 'recorderState.metering', 'textInput', 'label="Description"', 'placeholder="Describe what you ate..."', 'editorExpanded', 'numberOfLines={editorExpanded ? 4 : 2}', 'styles.inlineExpandAction', 'footer={', 'disabled={!canContinue}', 'detailMaximize', 'detailMinimize', "'Expand writing area'", "'Reduce writing area'", 'VOICE_EDITOR_MIN_HEIGHT = 88', 'VOICE_EDITOR_MAX_HEIGHT = 132', 'heroMicButton', "'Listening…'", 'meterBars', "'Stop recording' : 'Start voice recording'", "'Cancel recording' : 'Cancel voice entry'", 'accessibilityLabel="Continue with reviewed voice entry"', 'appendAudioLevelSample', 'audioLevelBarHeight', 'accessibilityLabel="Voice or text food entry"', "mode: 'voice'", 'transcript,']) {
    if (!voice.includes(token)) fail(`Voice Log stable-modal/two-row assistant-composer contract is missing: ${token}`);
  }
  if (voice.includes('Math.sin(') || voice.includes('submitAfterTranscription')) fail('Voice meter must use real samples and recording must stop for review before submission.');
  if (voice.includes('VOICE_EDITOR_LARGE') || voice.includes('textContentHeight') || voice.includes('styles.actionSlot')) fail('Voice must preserve the 2/4-row field and a shared always-visible footer.');
  if (voice.includes('contentFill') || voice.includes('<InsetSurface') || voice.includes('<MaterialFill') || voice.includes('showCompactMic') || voice.includes('Math.min(560, Math.max(440')) fail('Voice must not restore the old oversized, flex-filled modal.');
  if (!voice.includes('requestedVoiceModalMinHeight = Math.min(446, Math.max(414')) fail('Voice must retain the compact bounded modal minimum while using shared focus ownership.');
  const audioHistory = read('src/modernization-preview/foundation/audioLevelHistory.ts');
  for (const token of ['normalizeAudioLevel', 'appendAudioLevelSample', 'createAudioLevelHistory', 'audioLevelBarHeight', 'metering + 60']) {
    if (!audioHistory.includes(token)) fail(`Actual microphone-level history must remain canonical: ${token}`);
  }
  const voiceProvider = read('src/modernization-preview/platform/audio/voiceCaptureProvider.ts');
  if (!voiceProvider.includes('isMeteringEnabled: true') || !voiceProvider.includes('metering: recorderState.metering')) {
    fail('Voice presentation must use metering supplied by the real recorder provider.');
  }
  for (const forbidden of ["from 'expo-audio'", 'AudioModule', 'RecordingPresets', 'setAudioModeAsync', 'useAudioRecorder', 'useAudioRecorderState', 'prepareToRecordAsync', 'recorder.record()', 'recorder.stop()', 'requestAnimationFrame(() =>', 'void startRecording();', 'title="Voice Log"', '>Stop & Process<', 'Recording waveform', 'Try saying:', 'voicePromptCard', 'preserveTopOnResize', 'VOICE_EDITOR_MIN_HEIGHT = 84', 'VOICE_COLLAPSED_HEIGHT = previewControlSizes.minimumTouch', 'keyboardComposerLift', 'previewViewport.keyboard.inset', 'previewViewport.visual.top']) {
    if (voice.includes(forbidden)) fail(`Voice Log must keep provider mechanics behind the platform capability and preserve approved UX: ${forbidden}`);
  }
}
for (const file of [
  'src/platform/audio/voiceCapture.contract.ts',
  'src/platform/audio/voiceCaptureProvider.ts',
  'src/platform/audio/useVoiceCapture.web.ts',
  'src/platform/audio/useVoiceCapture.native.ts',
]) {
  if (!exists(file)) fail(`Missing voice capture platform capability: ${file}`);
}
if (exists('src/platform/audio/voiceCaptureProvider.ts')) {
  const voiceProvider = read('src/platform/audio/voiceCaptureProvider.ts');
  for (const token of ["from 'expo-audio'", 'AudioModule.requestRecordingPermissionsAsync', 'useAudioRecorder', 'useAudioRecorderState', 'setAudioModeAsync', 'prepareToRecordAsync', 'recorder.record()', 'recorder.stop()']) {
    if (!voiceProvider.includes(token)) fail(`Voice capture provider boundary is missing: ${token}`);
  }
}

if (exists('src/modernization-preview/components/AssistedEntryVisuals.tsx')) {
  const visuals = read('src/modernization-preview/components/AssistedEntryVisuals.tsx');
  for (const token of ['BarcodeResultVisual', 'LinearGradient', 'RoundedRect', 'barcode: string', '{value}', "colors={['#111614', '#24302B', '#50645A']}"]) {
    if (!visuals.includes(token)) fail(`Dynamic barcode-result visual contract is missing: ${token}`);
  }
}

if (exists('src/modernization-preview/components/Feedback.tsx')) {
  const feedback = read('src/modernization-preview/components/Feedback.tsx');
  for (const token of ['useSafeAreaInsets', 'previewLayout.topNavHeight + 8', 'toastHost', 'toastStatus', 'accessibilityLiveRegion="polite"', 'PreviewSurface', 'variant="floating"', 'variant="primary"', "state.toast.tone === 'warning'", 'previewMetricColors.fats', 'previewIcons.warning', 'backgroundColor: color', 'color="#FFFFFF"', 'height: 54', 'maxWidth: 420', 'numberOfLines={1}']) if (!feedback.includes(token)) fail(`Shared fixed action-toast contract is missing: ${token}`);
  for (const forbidden of ['DismissButton', 'bottom: 104', 'borderColor: color', 'toastDot', "state.toast.tone === 'info'", 'minHeight: 58']) if (feedback.includes(forbidden)) fail(`Retired variable/dismissible toast treatment must stay removed: ${forbidden}`);
  for (const forbiddenCopy of ['Preview data loads', 'fixture intentionally', 'Preview error state']) if (feedback.includes(forbiddenCopy)) fail(`Shared feedback copy must read like production UI, not a test environment: ${forbiddenCopy}`);
}

if (!exists('src/modernization-preview/foundation/lockedIcons.tsx')) fail('Locked fitmacros icon source file is missing.');
if (exists('src/modernization-preview/assets/locked-icons')) fail('Duplicate locked-icon SVG source must stay retired; foundation/lockedIcons.tsx is the single runtime/source owner.');
if (exists('src/modernization-preview/components/TodaySurfaceShapes.tsx')) fail('Retired Today SVG Hero/Bottom Nav surface ownership must stay removed.');
if (!exists('src/modernization-preview/components/MaterialFill.tsx')) fail('Shared color-material fill primitive is missing.');
if (!exists('src/modernization-preview/components/MaterialRing.tsx')) fail('Shared textured ring primitive is missing.');
if (!exists('src/modernization-preview/components/IconStage.tsx')) fail('Shared compact-control IconStage primitive is missing.');
if (!exists('src/modernization-preview/foundation/material.ts')) fail('Shared material tone foundation is missing.');
if (exists('src/modernization-preview/foundation/lockedIcons.tsx')) {
  const lockedIcons = read('src/modernization-preview/foundation/lockedIcons.tsx');
  for (const token of ['LockedHomeIcon', 'LockedHistoryIcon', 'LockedAddIcon', 'LockedInsightsIcon', 'LockedMoreIcon', 'LockedGuideIcon', 'LockedEatenIcon', 'LockedMealLogIcon', 'LockedCaloriesIcon', 'LockedBurnedIcon', 'LockedProteinIcon', 'LockedCarbsIcon', 'LockedFatsIcon']) {
    if (!lockedIcons.includes(token)) fail(`Locked icon implementation is missing: ${token}`);
  }
  const addBlock = lockedIcons.slice(lockedIcons.indexOf('export const LockedAddIcon'));
  if (addBlock.includes('<Circle')) fail('Bottom Nav Add icon must remain a transparent-background Plus glyph; the Accent circle belongs to the wrapper.');
  if (!addBlock.includes('fill={color}')) fail('Bottom Nav Add Plus glyph must remain runtime-colorable.');
}
if (exists('src/modernization-preview/foundation/theme.ts')) {
  const previewTheme = read('src/modernization-preview/foundation/theme.ts');
  for (const token of ['authenticatedSurface', "'0px 4px 7px -5px rgba(0, 0, 0, 0.30)'", "'0px 4px 8px -6px rgba(30, 67, 52, 0.24)'", "shadowColor: '#000000'", "shadowOpacity: 0.07", "shadowOpacity: 0.04"]) if (!previewTheme.includes(token)) fail(`Shared authenticated surface lift contract is missing: ${token}`);
  if (previewTheme.includes('todaySurface')) fail('Authenticated foundation shadow ownership must not be screen-named.');
}

if (exists('src/modernization-preview/foundation/material.ts')) {
  const materialFoundation = read('src/modernization-preview/foundation/material.ts');
  for (const token of ["export type PreviewCloudTone = 'shallow' | 'soft' | 'deep'", "highlight: mixHex(base, '#FFFFFF', dark ? 0.025 : 0.070)", "shallow: mixHex(base, '#000000', dark ? 0.015 : 0.025)", "soft: mixHex(base, '#000000', dark ? 0.030 : 0.050)", "deep: mixHex(base, '#000000', dark ? 0.055 : 0.085)", 'const rx = 16 +', 'const opacity = 0.18 +']) if (!materialFoundation.includes(token)) fail(`Vivid localized-depth material foundation is missing: ${token}`);
  if ((materialFoundation.match(/mixHex\(base, '#FFFFFF'/g) || []).length !== 1) fail('Material may use only the single restrained highlight tone; base hue must remain dominant.');
}
if (exists('src/modernization-preview/components/MaterialFill.tsx')) {
  const materialFill = read('src/modernization-preview/components/MaterialFill.tsx');
  for (const token of ['createPreviewCloudLayout', 'useId', 'useMemo', 'clouds.map', 'clouds.slice(0, 2)', "cloudStrength = theme.mode === 'dark' ? 0.48 : 0.68", "sheenStrength = theme.mode === 'dark' ? 0.34 : 1", 'tones.highlight', 'tones.shallow', 'tones.deep', 'linear-gradient(116deg', '0.76 * sheenStrength', 'linear-gradient(145deg', 'tones.base} 0%', 'tones.base} 46%', 'nativeSheenPatch', 'nativeSpecularWide', 'nativeSpecularMid', 'nativeSpecularCore', "opacity: theme.mode === 'dark' ? 0.040 : 0.130"]) if (!materialFill.includes(token)) fail(`Shared vivid textured material v2 is missing: ${token}`);
  for (const forbidden of ['NATIVE_GRAIN_POINTS', 'nativeGrain', '3px 3px', '4px 4px', 'nativeSpecular: {']) if (materialFill.includes(forbidden)) fail(`Material v2 must not restore dotted grain or a single hard specular strip: ${forbidden}`);
}
if (exists('src/modernization-preview/components/MaterialRing.tsx')) {
  const materialRing = read('src/modernization-preview/components/MaterialRing.tsx');
  for (const token of ['MaterialRingGraphic', 'LinearGradient', 'RadialGradient', 'createPreviewCloudLayout', 'clouds.map', 'ring-cloud-', 'specularGradientId', "cloudStrength = theme.mode === 'dark' ? 0.46 : 0.64", 'tones.highlight', 'tones.shallow', 'offset="0.48"', 'stopOpacity={0.74}', "theme.mode === 'dark' ? 0.34 : 0.48", "theme.mode === 'dark' ? 0.24 : 0.62"]) if (!materialRing.includes(token)) fail(`Shared vivid textured ring material v2 is missing: ${token}`);
  for (const forbidden of ['Mask', 'grainDot', 'grainGap', 'lightCloudId', 'deepCloudId']) if (materialRing.includes(forbidden)) fail(`Material rings must not restore fixed or dotted texture machinery: ${forbidden}`);
}
for (const retiredShapeAsset of ['src/modernization-preview/assets/locked-shapes/today-hero.svg', 'src/modernization-preview/assets/locked-shapes/bottom-nav.svg']) {
  if (exists(retiredShapeAsset)) fail(`Retired notched geometry asset must stay removed: ${retiredShapeAsset}`);
}

if (exists('src/modernization-preview/foundation/tokens.ts')) {
  const tokens = read('src/modernization-preview/foundation/tokens.ts');
  for (const token of ["base: '#56AE8F'", "soft: '#E7F7F0'", "eaten: '#52B7C9'", "success: '#5DBE84'", "error: '#EA707A'", "success: '#75D39D'", "error: '#F18B94'", "lightThemeIcon: '#F4BB41'", "darkThemeIcon: '#7C91D2'", 'bottomNavHeight: 66', 'bottomNavShrinkScale: 0.90', 'bottomNavBottomGap: 18', 'bottomNavContentGap: 14']) if (!tokens.includes(token)) fail(`Bright semantic/Accent/raised Bottom Nav token is missing: ${token}`);
}

if (exists('src/modernization-preview/foundation/icons.tsx')) {
  const icons = read('src/modernization-preview/foundation/icons.tsx');
  const canonicalIconKeys = [
    'topSearch', 'topNotifications', 'home', 'history', 'bottomNavAdd', 'insights', 'more', 'overflow', 'back', 'calendar',
    'expand', 'collapse', 'edit', 'delete', 'increase', 'decrease', 'signOut', 'profile', 'account', 'subscription', 'premium', 'settings', 'theme',
    'systemTheme', 'lightTheme', 'darkTheme', 'accent', 'cookies', 'support', 'faq', 'troubleshooting', 'status', 'contact',
    'feedback', 'terms', 'privacy', 'magicEmail', 'photo', 'barcode', 'voice', 'manual', 'favorite', 'autoLog', 'guide', 'topPicks', 'guidePositive', 'guideNeutral', 'guideNegative',
    'calories', 'eaten', 'burned', 'protein', 'carbs', 'fats', 'weight', 'activity', 'goal', 'exportPdf', 'reset',
    'restorePurchase', 'info', 'imagePlaceholder',
  ];
  for (const key of canonicalIconKeys) if (!icons.includes(`${key}:`)) fail(`Canonical Preview icon registry is missing semantic key: ${key}`);
  for (const token of ['increase: Plus', 'decrease: Minus', 'bottomNavAdd: LockedAddIcon', 'topPicks: LockedTopPicksIcon']) if (!icons.includes(token)) fail(`Canonical Preview icon ownership is missing: ${token}`);
  for (const token of ['LockedHomeIcon', 'LockedHistoryIcon', 'LockedAddIcon', 'LockedInsightsIcon', 'LockedMoreIcon', 'LockedGuideIcon', 'LockedEatenIcon', 'LockedMealLogIcon', 'LockedCaloriesIcon', 'LockedBurnedIcon', 'LockedProteinIcon', 'LockedCarbsIcon', 'LockedFatsIcon']) {
    if (!icons.includes(token)) fail(`Locked fitmacros icon family is missing from the semantic registry: ${token}`);
  }
  for (const icon of ['Search', 'Bell', 'Scale', 'Smile', 'Meh', 'Frown']) {
    if (!icons.includes(icon)) fail(`Shared Preview registry is missing expected Lucide utility glyph: ${icon}`);
  }
}

if (exists('src/modernization-preview/components/IconStage.tsx')) {
  const iconStage = read('src/modernization-preview/components/IconStage.tsx');
  for (const token of ['export function IconStage', "alignItems: 'center'", "justifyContent: 'center'", 'offsetX', 'offsetY']) if (!iconStage.includes(token)) fail(`Shared IconStage geometry contract is missing: ${token}`);
}
if (exists('src/modernization-preview/components/Button.tsx')) {
  const buttons = read('src/modernization-preview/components/Button.tsx');
  for (const token of ['triggerPreviewIconPop', 'triggerPreviewTileIconPop', 'setPreviewPressProgress', 'const pressedBackground', 'theme.accent.pressed', 'theme.colors.surfaceNeutralStrong', 'export function ActionTileButton']) {
    if (!buttons.includes(token)) fail(`Shared button interaction family is incomplete: ${token}`);
  }
  for (const forbidden of ["pressEffect?: 'default' | 'pop'", 'pressEffect="pop"', "scale: 0.992", 'setPreviewPillPressDepth', 'translateY: pressDepth.value']) {
    if (buttons.includes(forbidden)) fail(`Shared button interaction family must keep small-icon pop, stationary action tiles and centered material-only large-button feedback: ${forbidden}`);
  }
}

for (const [file, tokens] of [
  ['src/modernization-preview/components/Button.tsx', ['IconStage size={Math.max(18, Math.min(24, size - 14))}', 'IconStage size={Math.max(18, Math.min(22, size - 8))}', '<IconStage size={24}>{icon}</IconStage>', '...StyleSheet.absoluteFillObject']],
  ['src/modernization-preview/components/Cards.tsx', ['<IconStage size={22}>{icon}</IconStage>', 'width: 22, height: 22']],
  ['src/modernization-preview/components/Controls.tsx', ['<IconStage size={20}><Calendar size={18}', 'label="Previous date"', 'label="Next date"', 'width: 20, height: 20']],
  ['src/modernization-preview/components/Shells.tsx', ['<IconStage size={36}><Icon size={32}', '<IconStage size={24}><Icon size={22}', 'width: 36, height: 36']],
  ['src/modernization-preview/components/FoodWorkspace.tsx', ['ActionTileButton', 'icon={<Icon size={22}', '<Delete size={18}']],
  ['src/modernization-preview/components/Records.tsx', ['Math.max(16, Math.round(size * 0.54))', "trailing: { flexShrink: 0, alignItems: 'center'"]],
]) {
  if (!exists(file)) continue;
  const source = read(file);
  for (const token of tokens) if (!source.includes(token)) fail(`Compact-control optical geometry contract is missing from ${file}: ${token}`);
}

if (exists('src/modernization-preview/components/index.ts')) {
  const inventory = read('src/modernization-preview/components/index.ts');
  const canonicalComponents = [
    'SurfaceCard', 'HeroCard', 'SectionCard', 'ExpandableSection', 'MaterialFill', 'MaterialRingGraphic', 'IconStage',
    'Button', 'IconButton', 'CountPill', 'Badge', 'Divider',
    'PreviewTextInput', 'FormControl', 'SegmentedControl', 'SelectionTrack', 'SelectionPill', 'SelectionCard', 'SelectionIndicator', 'QuickFilterRow', 'QuantityStepper', 'SearchField', 'RangeSelector', 'DateNavigator', 'SingleDateLauncher', 'DateRangeLauncher',
    'InsetSurface', 'NavigationRow', 'PreferenceControlRow', 'ToggleSettingRow', 'MetricGrid', 'MetricCell', 'MetricBoxRow', 'MetricBox', 'FieldGrid', 'ServiceStatus', 'LegalBullet', 'StatusSummary',
    'AuthenticatedScreenShell', 'AuthenticatedTopNav', 'FloatingBottomNav', 'DeepPageShell', 'PublicSiteChrome', 'AuthLoginShell',
    'RecordRowShell', 'RecordRemoveAction', 'FoodEntryRow', 'WeightEntryRow', 'DailyBreakdownRow',
    'ModalComposerShell', 'AnchoredPopover', 'CameraCaptureShell',
    'QuickLogMethodGrid', 'FoodWorkspace', 'FoodShelfCarousel', 'FoodShelfCard', 'FoodLogActionButton', 'FoodLogComposer', 'AutoLogComposer',
    'AsyncActionState', 'ToastHost', 'AppStateView',
    'MetricRing', 'MetricBar', 'HistorySummaryHero', 'WeightSummaryHero', 'HeroCarousel', 'TrendChartShell', 'InsightsOverallProgressHero', 'InsightsTrendExplorer',
    'SimulatorOutlookHero', 'SimulatorInfluenceGrid', 'ProjectionPathChart', 'ScenarioSummaryCard', 'EditScenarioComposer',
    'ProfileSection', 'ProfileOverview', 'NutritionTargetGrid', 'MoreSection', 'MoreProfileSummary', 'PremiumUpsellCard', 'AccentPicker', 'PremiumQuotaComparison', 'PremiumPlanSelector', 'PremiumHeroPanel', 'PremiumFeatureGrid',
    'ProviderAuthButton', 'AuthBrandSlot', 'AuthIntro', 'MagicEmailSignInCard', 'AuthDivider', 'AuthProviderStack', 'AuthLegalNotice',
    'OnboardingFrame', 'OnboardingQuestionHeader', 'OnboardingBody', 'OnboardingTextInput', 'OnboardingMetricInput', 'OnboardingChoiceGrid', 'OnboardingProcessingState', 'OnboardingRecommendedPlan', 'OnboardingWelcomeState',
  ];
  for (const component of canonicalComponents) if (!inventory.includes(component)) fail(`Canonical shared component inventory is missing: ${component}`);
}

if (exists('src/modernization-preview/components/Analytics.tsx')) {
  const analytics = read('src/modernization-preview/components/Analytics.tsx');
  for (const token of ['calorieTriptych', 'energyMetricSide', 'remainingRingCell', 'nutritionHeroWide', 'calorieRingSize', 'width < 360 ? 104', 'MacroHeroMetric', 'MaterialRingGraphic', 'MaterialFill', 'theme.metricPresentation.caloriesTrack', 'useAnimatedNutritionValues', 'requestAnimationFrame', 'duration = Math.max(1, motion.standard)', 'Math.round(remaining).toLocaleString()', 'Math.round(value).toLocaleString()', 'minWidth: 0']) if (!analytics.includes(token)) fail(`Nutrients Hero responsive/material contract is missing: ${token}`);
  for (const token of ['export function WeightSummaryHero', 'startingWeightKg', 'currentWeightKg', 'targetWeightKg', 'Last check-in', 'weightJourney']) if (!analytics.includes(token)) fail(`Today Weight Hero contract is missing: ${token}`);
  if ((analytics.match(/<HeroCard geometry="home"/g) || []).length < 2) fail('Nutrients and Weight must share the Home HeroCard footprint rather than screen-specific geometry.');
  const nutritionBlock = analytics.slice(analytics.indexOf('export function NutritionSummaryHero'), analytics.indexOf('export function WeightSummaryHero'));
  if (nutritionBlock.includes('heroDivider')) fail('Nutrients Hero must not retain the removed internal divider line.');
}

if (exists('src/modernization-preview/charts/TrendChartShell.tsx')) {
  const chart = read('src/modernization-preview/charts/TrendChartShell.tsx');
  if (!chart.includes("from 'victory-native'")) fail('Shared Preview chart foundation is not using Victory Native XL.');
  if (!chart.includes('CartesianChart') || !chart.includes('<Line')) fail('Shared Preview chart foundation is missing CartesianChart/Line primitives.');
  if (!chart.includes('DashPathEffect') || !chart.includes('showYAxis')) fail('Shared Preview chart foundation must support dashed target lines and visible y-axis labels.');
  if (!chart.includes('fillRemainingShell') || !chart.includes("flex: 1") || !chart.includes('legendFill')) fail('Shared Preview chart shell must fill the Weight Hero remainder and center its legend intentionally.');
  for (const token of ['yDomain', 'yTickCount', 'transitionKey', 'interpolateSeries', 'motion.deliberate']) if (!chart.includes(token)) fail(`Responsive Weight chart contract is missing: ${token}`);
  if (chart.includes('chartTransitionKey') || chart.includes('FadeIn.duration(motion.standard)')) fail('Weight chart must not remount/fade the entire chart when ranges change.');
}

if (exists('src/app/+html.tsx')) {
  const rootHtml = read('src/app/+html.tsx');
  for (const token of ['viewport-fit=cover', 'position: fixed', 'inset: 0', 'display: flex', 'flex-direction: column', '#root > *', 'flex: 1 1 auto', 'min-height: 0', 'overflow: hidden', 'overscroll-behavior: none']) if (!rootHtml.includes(token)) fail(`Global web/PWA fixed-root viewport ownership is missing: ${token}`);
  for (const forbidden of ['100dvh', '100vh', '-webkit-fill-available']) if (rootHtml.includes(forbidden)) fail(`Global web/PWA root must not restore competing viewport-height owners: ${forbidden}`);
}
if (exists('src/styles/tokens.css') && exists('src/styles/globals.css') && exists('src/features/protected/universal/AuthenticatedWebShell.module.css')) {
  const globalTokens = read('src/styles/tokens.css');
  const globalCss = read('src/styles/globals.css');
  const authenticatedShellCss = read('src/features/protected/universal/AuthenticatedWebShell.module.css');
  for (const token of ['--app-height: 100%;', '--visual-viewport-height: 100%;']) if (!globalTokens.includes(token)) fail(`Shared PWA height token must inherit from the fixed root: ${token}`);
  for (const forbidden of ['--app-height: 100dvh;', '--visual-viewport-height: 100dvh;']) if (globalTokens.includes(forbidden)) fail(`Shared PWA height tokens must not restore independent dynamic viewport ownership: ${forbidden}`);
  for (const token of ['height: 100%;', 'min-height: 0;', 'overflow: hidden;']) if (!globalCss.includes(token)) fail(`Global CSS parent-fill viewport contract is missing: ${token}`);
  for (const forbidden of ['min-height: 100dvh;', 'min-height: 100vh;']) if (globalCss.includes(forbidden)) fail(`Global CSS must not restore competing viewport-unit app roots: ${forbidden}`);
  for (const token of ['min-height: 0;', 'height: 100%;']) if (!authenticatedShellCss.includes(token)) fail(`Authenticated web shell must fill the fixed root: ${token}`);
  if (authenticatedShellCss.includes('height: var(--app-height);')) fail('Authenticated web shell must not calculate a second viewport height.');
}
if (exists('src/modernization-preview/PreviewRoot.tsx')) {
  const previewRootSource = read('src/modernization-preview/PreviewRoot.tsx');
  for (const token of ["height: '100%'", "minHeight: '100%'", 'PreviewBottomNavMotionProvider', 'PreviewViewportProvider', 'PreviewFocusVisibilityProvider']) if (!previewRootSource.includes(token)) fail(`Preview root must fill the global viewport and preserve shared runtime ownership: ${token}`);
  if (previewRootSource.includes('useWindowDimensions')) fail('Preview root must not compete with the global web/PWA viewport owner.');
  for (const token of ['PreviewRuntimeProvider', 'onExit={onClose}']) if (!previewRootSource.includes(token)) fail(`Preview runtime boundary is missing: ${token}`);
  if (previewRootSource.includes('ClosePreviewControl') || previewRootSource.includes('Close Preview')) fail('Preview root must not restore the global floating Close Preview control.');

}

if (exists('src/app/(modernization-preview)/modernization.web.tsx')) {
  const webRoute = read('src/app/(modernization-preview)/modernization.web.tsx');
  if (webRoute.includes("import { WithSkiaWeb")) fail('Preview web route must not statically import WithSkiaWeb because Expo static rendering evaluates route modules in Node.');
  if (!webRoute.includes("await import('@shopify/react-native-skia/lib/module/web')")) fail('Preview web route must defer React Native Skia loading until the hydrated browser runtime.');
  if (!webRoute.includes('LoadSkiaWeb')) fail('Preview web route must initialize CanvasKit before importing the Skia-dependent Preview implementation.');
  if (!webRoute.includes("import('@/modernization-preview/PreviewRouteEntry')")) fail('Preview web route must load a component outside the Expo app directory after CanvasKit is ready.');
}

for (const vercelConfigPath of ['vercel.json', 'vercel.expo-preview.json']) {
  if (!exists(vercelConfigPath)) {
    fail(`Missing Preview web security config: ${vercelConfigPath}`);
    continue;
  }
  const vercelConfig = JSON.parse(read(vercelConfigPath));
  const mainCsp = (vercelConfig.headers || [])
    .find((entry) => entry.source === '/((?!__/auth).*)')
    ?.headers?.find((header) => header.key === 'Content-Security-Policy')
    ?.value || '';
  if (!mainCsp.includes("script-src 'self' 'wasm-unsafe-eval'")) {
    fail(`${vercelConfigPath} must allow WebAssembly compilation with 'wasm-unsafe-eval' so React Native Skia CanvasKit can initialize in the hydrated Modernization Preview.`);
  }
  if (mainCsp.includes("script-src 'self' 'unsafe-eval'")) {
    fail(`${vercelConfigPath} main application CSP must not broaden the Preview fix to general 'unsafe-eval'.`);
  }
}

for (const file of [
  'src/modernization-preview/screens/PreviewDeepPageScreen.tsx',
  'src/modernization-preview/screens/PreviewInsightsScreen.tsx',
  'src/modernization-preview/components/PreviewOverlayHost.tsx',
  'src/modernization-preview/state/previewReducer.ts',
]) {
  if (!exists(file)) continue;
  const source = read(file);
  for (const forbidden of ["tone: 'info'", 'for this session.', 'Preview state.', 'preferences saved.', 'report ready.']) {
    if (source.includes(forbidden)) fail(`Action-toast copy must stay short/generic and use only semantic success/warning/error tones: ${file} -> ${forbidden}`);
  }
}

if (exists('package.json')) {
  const pkg = JSON.parse(read('package.json'));
  const deps = pkg.dependencies || {};
  for (const [name, version] of Object.entries({
    '@shopify/react-native-skia': '2.12.0',
    'victory-native': '42.0.1',
    'lucide-react-native': '0.577.0',
  })) if (deps[name] !== version) fail(`package.json must pin ${name} to ${version}; found ${deps[name] || 'missing'}.`);
  if (!pkg.scripts?.['skia:web:setup']) fail('Missing skia:web:setup script.');
  if (!pkg.scripts?.['modernization:preview:source:validate']) fail('Missing Modernization Preview source validation script.');
}

if (exists('package-lock.json')) {
  const lock = JSON.parse(read('package-lock.json'));
  const rootDeps = lock.packages?.['']?.dependencies || {};
  for (const [name, version] of Object.entries({
    '@shopify/react-native-skia': '2.12.0',
    'victory-native': '42.0.1',
    'lucide-react-native': '0.577.0',
  })) {
    if (rootDeps[name] !== version) fail(`package-lock root must pin ${name} to ${version}; found ${rootDeps[name] || 'missing'}.`);
    if (lock.packages?.[`node_modules/${name}`]?.version !== version) fail(`package-lock package record for ${name}@${version} is missing.`);
  }
  for (const requiredPackage of ['canvaskit-wasm', 'react-reconciler', 'd3-zoom', 'its-fine']) {
    if (!lock.packages?.[`node_modules/${requiredPackage}`]) fail(`package-lock is missing Preview chart dependency ${requiredPackage}.`);
  }
}

const adminSources = [
  'src/features/admin/AdminScreen.jsx',
  'src/features/native/screens/WebFocusedUtilityNativeScreen.tsx',
  'src/app/(protected)/admin.web.tsx',
  'src/app/(protected)/admin.tsx',
];
for (const file of adminSources) {
  if (!exists(file) || !read(file).includes('Modernization')) fail(`Admin launcher wiring is missing from ${file}.`);
}
if (exists('src/features/admin/AdminScreen.jsx')) {
  const adminScreen = read('src/features/admin/AdminScreen.jsx');
  for (const token of ['ModernizationLauncher', "{ value: 'login', label: 'Login' }", "{ value: 'onboarding', label: 'Onboarding' }", "{ value: 'main', label: 'Main' }", 'className={styles.planSimulator}']) {
    if (!adminScreen.includes(token)) fail(`Admin Modernization launcher contract is missing: ${token}`);
  }
  if (adminScreen.includes('Open the isolated Modernization Preview.') || adminScreen.includes('Open Modernization Preview</Button>')) fail('Admin Modernization section must not retain the removed description or single launch CTA.');
}
if (exists('src/app/(protected)/admin.web.tsx')) {
  const adminWebRoute = read('src/app/(protected)/admin.web.tsx');
  if (!adminWebRoute.includes('window.location.assign(`/modernization?entry=${entry}`)')) {
    fail('Admin web launcher must use full-document navigation with the requested Login/Onboarding/Main entry point.');
  }
  if (adminWebRoute.includes("router.push('/modernization')") || adminWebRoute.includes("router.replace('/modernization')")) {
    fail('Admin web launcher must not use an in-app Expo Router transition to enter the isolated Modernization Preview.');
  }
}
if (exists('src/modernization-preview/PreviewRouteEntry.tsx')) {
  const previewEntry = read('src/modernization-preview/PreviewRouteEntry.tsx');
  if (!previewEntry.includes("window.location.assign('/admin')")) {
    fail('Preview web close path must leave the isolated Preview with a full document navigation so production auth runtime restarts cleanly.');
  }
  for (const token of ['useLocalSearchParams', 'resolvePreviewEntry', "entry === 'onboarding' || entry === 'main'", 'entry={resolvePreviewEntry(params.entry)}']) {
    if (!previewEntry.includes(token)) fail(`Preview direct-entry routing contract is missing: ${token}`);
  }
}

if (exists('src/modernization-preview/state/types.ts')) {
  const types = read('src/modernization-preview/state/types.ts');
  const templateBlock = types.match(/export type PreviewFoodTemplate = \{([\s\S]*?)\n\};/)?.[1] || '';
  if (/\bcategory\s*:/.test(templateBlock)) fail('Preview food templates must remain category-neutral; category belongs to log/schedule occurrences.');
  if (!types.includes('autoLogOccurrences: PreviewAutoLogOccurrence[]')) fail('Preview Auto-Log model must support multiple occurrences.');
}


if (exists('src/modernization-preview/state/fixtures.ts')) {
  const fixtures = read('src/modernization-preview/state/fixtures.ts');
  for (const scenario of [
    'baseline-free', 'premium-trial', 'empty-new-user', 'rich-history', 'sparse-weight',
    'auto-log-configured', 'theme-accent-review', 'destructive-review',
  ]) if (!fixtures.includes(`key: '${scenario}'`)) fail(`Preview fixture catalog is missing deterministic scenario: ${scenario}`);
  for (const forbidden of ['async-error-quota', 'Preview quota reached', 'assistedUsage:']) if (fixtures.includes(forbidden)) fail(`Preview fixtures must stay free of assisted-entry quota state: ${forbidden}`);
  if (fixtures.includes('structuredClone')) fail('Preview fixtures use structuredClone, which is avoided for cross-runtime compatibility.');
  for (const foodId of ['food-scrambled-eggs', 'food-apple', 'food-blueberries', 'food-steak', 'food-broccoli', 'food-shrimp', 'food-pasta-tomato', 'food-brown-rice', 'food-sweet-potato', 'food-tuna-salad', 'food-cottage-cheese-fruit']) {
    if (!fixtures.includes(`id: '${foodId}'`)) fail(`Preview photography fixture catalog is missing food: ${foodId}`);
  }
}

if (exists('src/modernization-preview/state/onboardingModel.ts')) {
  const onboarding = read('src/modernization-preview/state/onboardingModel.ts');
  if (!onboarding.includes('thresholdKg = 0.5')) fail('Preview onboarding goal inference no longer mirrors the verified production 0.5kg threshold.');
  for (const message of ['Enter your name.', 'Set your birth date.', 'Set your height.', 'Set your current weight.', 'Set your target weight.', 'Choose your activity level.']) {
    if (!onboarding.includes(message)) fail(`Preview onboarding model is missing verified production validation copy: ${message}`);
  }
}

if (exists('src/modernization-preview/components/Shells.tsx')) {
  const shells = read('src/modernization-preview/components/Shells.tsx');
  if (!shells.includes('hardwareBackPress')) fail('DeepPageShell must support native back behavior.');
  for (const token of ['resolvePreviewBottomNavOffset', 'resolvePreviewBottomNavOffset(insets.bottom)']) {
    if (!shells.includes(token)) fail(`Authenticated shell safe-area hardening is missing: ${token}`);
  }
  if ((shells.match(/resolvePreviewBottomNavOffset\(insets\.bottom\)/g) || []).length < 2) fail('Bottom Nav safe-area resolution must drive both nav placement and content clearance.');
}
if (exists('src/modernization-preview/components/PreviewSearchOverlay.tsx')) {
  const searchOverlay = read('src/modernization-preview/components/PreviewSearchOverlay.tsx');
  for (const token of ['PREVIEW_SEARCH_INDEX', 'SearchField', 'NavigationRow', 'selected={index === activeSearchIndex}', 'accessibilityLabel={`Open ${item.label}`}', "key === 'ArrowDown'", "key === 'ArrowUp'", "key === 'Enter'"]) {
    if (!searchOverlay.includes(token)) fail(`More-owned product search must preserve the shared keyboard/navigation-row contract: ${token}`);
  }
  for (const forbidden of ['<Pressable', 'searchResult: {', 'searchResultCopy: {', 'searchResultTitle: {', 'searchResultDetail: {', 'previewIcons[item.icon]']) {
    if (searchOverlay.includes(forbidden)) fail(`Search results must consume NavigationRow instead of rebuilding navigation-row geometry: ${forbidden}`);
  }
}

if (exists('src/modernization-preview/components/Overlays.tsx')) {
  const overlays = read('src/modernization-preview/components/Overlays.tsx');
  const overlayDismiss = read('src/modernization-preview/interaction/modal/usePreviewOverlayDismiss.ts');
  if (!overlays.includes('usePreviewOverlayDismiss') || !overlayDismiss.includes("event.key === 'Escape'") || !overlayDismiss.includes('hardwareBackPress')) {
    fail('Preview overlay shells must consume the shared Escape/native-back dismissal owner.');
  }
}

if (exists('src/modernization-preview/screens/PreviewDeepPageScreen.tsx')) {
  const deep = read('src/modernization-preview/screens/PreviewDeepPageScreen.tsx');
  if (!deep.includes('<AppStateView')) fail('Preview Review Controls must consume the shared AppStateView primitive.');
  for (const forbidden of ['async-error-quota', 'Review quota/error fixture']) if (deep.includes(forbidden)) fail(`Preview Review Controls must not restore quota-blocking fixtures: ${forbidden}`);
}

if (exists('src/modernization-preview/state/types.ts') && exists('src/modernization-preview/state/previewReducer.ts')) {
  const types = read('src/modernization-preview/state/types.ts');
  const reducer = read('src/modernization-preview/state/previewReducer.ts');
  for (const token of ['autoLogStartDate', 'autoLogEndDate', 'autoLogDays']) if (!types.includes(token)) fail(`Preview Auto-Log temporary schedule state is missing: ${token}`);
  if (!reducer.includes("case 'SAVE_AUTO_LOG'")) fail('Preview Auto-Log schedule mutations are not reducer-owned.');
  for (const forbidden of ['assistedUsage:', 'PreviewAssistedEntryKind', "case 'INCREMENT_ASSISTED_USAGE'", "type: 'INCREMENT_ASSISTED_USAGE'", 'async-error-quota', 'Preview quota reached']) {
    if (types.includes(forbidden) || reducer.includes(forbidden)) fail(`Modernization Preview must remain unlimited for assisted-entry testing: ${forbidden}`);
  }
  for (const token of ["type: 'log-food'", 'servings?: number']) if (!types.includes(token)) fail(`Preview food-log serving/overlay contract is missing: ${token}`);
  for (const token of ['normalizeServings', 'scaleNutrition', 'loggedServingLabel', "case 'LOG_FOOD':", "case 'LOG_FOOD_ON_DATE':"]) if (!reducer.includes(token)) fail(`Preview serving-aware food logging is missing: ${token}`);
  if (types.includes("type: 'food-category'")) fail('Retired food-category popover overlay must not return.');
}

if (exists('src/modernization-preview/screens/PreviewFoodScreen.tsx')) {
  const food = read('src/modernization-preview/screens/PreviewFoodScreen.tsx');
  if (food.includes('PremiumFeatureGate')) fail('Modernization Preview must remain freely navigable; Auto-Log review cannot be blocked by the production Premium gate.');
  for (const forbidden of ['assistedLimits', 'assistedUsage', 'daily Preview limit reached']) if (food.includes(forbidden)) fail(`Modernization Preview assisted entry must remain unlimited: ${forbidden}`);
}

if (exists('src/modernization-preview/screens/PreviewDeepPageScreen.tsx')) {
  const deep = read('src/modernization-preview/screens/PreviewDeepPageScreen.tsx');
  if (deep.includes('GenericDeepPage')) fail('Preview secondary deep pages must be explicit compositions rather than a generic placeholder page.');
  for (const component of ['NotificationsPage', 'CookiePreferencesPage', 'SupportCenterPage', 'TroubleshootingPage', 'FaqPage', 'StatusPage', 'ContactPage', 'FeedbackPage', 'LegalContentPage']) {
    if (!deep.includes(`function ${component}`)) fail(`Preview secondary destination implementation is missing: ${component}`);
  }
}

if (exists('src/modernization-preview/components/PreviewOverlayHost.tsx')) {
  const host = read('src/modernization-preview/components/PreviewOverlayHost.tsx');
  for (const forbiddenLocal of ['function AutoLogComposer(', 'function EditScenarioComposer(', 'function PreviewSearchOverlay(', 'function PreviewFoodDetailsOverlay(', 'function PreviewHistoryDayOverlay(', 'function PreviewConfirmationOverlay(']) {
    if (host.includes(forbiddenLocal)) fail(`PreviewOverlayHost still owns feature overlay implementation: ${forbiddenLocal}`);
  }
  for (const shared of [
    "from './FoodWorkspace'",
    "from './Simulator'",
    "from './PreviewSearchOverlay'",
    "from './PreviewFoodOverlays'",
    "from './PreviewHistoryOverlays'",
    "from './PreviewConfirmationOverlay'",
  ]) if (!host.includes(shared)) fail(`PreviewOverlayHost is not consuming canonical overlay/composer module: ${shared}`);
  for (const token of ["from './FoodLogComposer'", "overlay.type === 'log-food'", '<FoodLogComposer', "type: 'LOG_FOOD'", "type: 'LOG_FOOD_ON_DATE'"]) {
    if (!host.includes(token)) fail(`Shared food-log confirmation routing is missing: ${token}`);
  }
  for (const forbidden of ["overlay.type === 'food-category'", 'function FoodCategoryPopover(', 'pendingFoodId', 'inlineCategoryPicker']) {
    if (host.includes(forbidden)) fail(`PreviewOverlayHost must not restore the retired inline/category logging path: ${forbidden}`);
  }
  for (const forbidden of ['recentLog', 'initialCategory=']) {
    if (host.includes(forbidden)) fail(`Food Log must always open on its shared Breakfast default rather than inherit meal history: ${forbidden}`);
  }
}

// Every reusable pattern outside Today must have one shared owner.
// Screen files remain route/data composition only; shared UI geometry and reusable visual
// patterns live under components/.
if (exists('src/modernization-preview/components/Controls.tsx')) {
  const controls = read('src/modernization-preview/components/Controls.tsx');
  for (const token of [
    'export function SelectionTrack',
    '<SelectionTrack selectedIndex={selectedIndex} slotCount={options.length}',
    'variant="range"',
    'export function SelectionPill',
    'export function SelectionCard',
    'export function SelectionIndicator',
    'function AccentSelectionFill',
    '<AccentSelectionFill />',
    'range ? theme.colors.surfaceSecondary : theme.colors.surfaceNeutral',
    "{ color: selected ? '#FFFFFF' : theme.colors.text }",
    'export function QuantityStepper',
    '<IconButton',
    'backgroundColor: theme.colors.surfaceRaised',
  ]) if (!controls.includes(token)) fail(`Shared selection/control foundation is missing: ${token}`);
  const rangeBlock = controls.slice(controls.indexOf('export function RangeSelector'), controls.indexOf('export function DateNavigator'));
  if (rangeBlock.includes('useSharedValue') || rangeBlock.includes('useAnimatedStyle')) fail('RangeSelector must consume SelectionTrack rather than own duplicate moving-indicator mechanics.');
  if (controls.includes('styles.quickFilter,') || controls.includes('styles.chip,')) fail('QuickFilterRow/SelectionChips must consume SelectionPill rather than restore parallel pill implementations.');
  if (controls.includes('NeutralSelectionFill')) fail('Segmented tabs must keep solid Accent selection while the track stays neutral; a neutral selected-indicator fork is forbidden.');
  if (controls.includes('theme.accent.surface')) fail('Shared controls must not use subtle Accent-wash backgrounds.');
  const quantityBlock = controls.slice(controls.indexOf('export function QuantityStepper'), controls.indexOf('export function SwitchControl'));
  if (quantityBlock.includes("transform: [{ scale: 1.04 }]") || !quantityBlock.includes('<IconButton')) fail('QuantityStepper must consume the shared small-icon grow interaction instead of owning a local press scale.');
  for (const token of ['borderless?: boolean', 'segmentedBorderlessOuter', 'compact?: boolean', 'quantityStepperCompact', 'quantityStepperActionCompact']) {
    if (!controls.includes(token)) fail(`Shared compact/borderless food-control contract is missing: ${token}`);
  }
}
if (exists('src/modernization-preview/components/AppPatterns.tsx')) {
  const patterns = read('src/modernization-preview/components/AppPatterns.tsx');
  for (const token of ['export function InsetSurface', 'export function NavigationRow', 'export function PreferenceControlRow', 'export function ToggleSettingRow', 'export function MetricGrid', 'export function MetricCell', 'export function MetricBoxRow', 'export function MetricBox', 'export function FieldGrid', 'export function ServiceStatus', 'export function LegalBullet', 'export function StatusSummary']) {
    if (!patterns.includes(token)) fail(`Shared app pattern is missing: ${token}`);
  }
  for (const token of ['previewAuthenticatedSurfaceGeometry.insetRadius', "tone?: 'neutral' | 'accent' | 'semantic'", 'theme.colors.surfaceNeutral', 'metricBoxIcon', 'metricBoxValueRow', 'borderRadius: previewRadii.xl', 'RecordVisualSlot', 'SwitchControl', 'selected = false', 'selected?: boolean', 'accessibilityLabel?: string', 'selected={selected}', 'accessibilityLabel={accessibilityLabel || label}']) if (!patterns.includes(token)) fail(`Shared app-pattern foundation is incomplete: ${token}`);
  for (const forbidden of ['MetricPillRow', 'MetricPill', 'metricPill', "'bright'", 'theme.accent.surface']) if (patterns.includes(forbidden)) fail(`Retired food metric-pill or subtle Accent-surface geometry must not return: ${forbidden}`);
}
if (exists('src/modernization-preview/components/FoodWorkspace.tsx')) {
  const foodWorkspace = read('src/modernization-preview/components/FoodWorkspace.tsx');
  for (const token of ['<PreviewSurface style={styles.foodControlSection}>', 'borderless', '<SearchField', '{quickActions}', 'foodControlSection:']) {
    if (!foodWorkspace.includes(token)) fail(`Food workspace must group tabs, search and logging actions in the shared borderless section: ${token}`);
  }
  for (const token of ['SelectionPill', 'FieldGrid', 'InsetSurface', 'QuickLogMethodGrid', 'ActionTileButton', 'compact', 'quiet', 'methodGrid']) if (!foodWorkspace.includes(token)) fail(`Food workspace shared-pattern convergence is missing: ${token}`);
  for (const forbidden of ['QuickLogActionDock', 'styles.actionDock', 'styles.dayChip', 'styles.twoColumn', 'styles.flexField', 'theme.shadows.raised', 'methodAction', 'methodLabel', 'scale: 1.04']) if (foodWorkspace.includes(forbidden)) fail(`Food workspace must not restore local reusable layout/surface/interaction ownership: ${forbidden}`);
}
if (exists('src/modernization-preview/components/FoodShelf.tsx')) {
  const foodShelf = read('src/modernization-preview/components/FoodShelf.tsx');
  for (const token of ['export function FoodShelfCarousel', 'export function FoodShelfCard', 'export function FoodLogActionButton', 'horizontal', '<PreviewSurface variant="primary" style={styles.section}>', '<SectionHeader title={title} icon={<TopPicksIcon size={19}', 'const TopPicksIcon = previewIcons.topPicks', 'const Increase = previewIcons.increase', 'styles.sectionBody', 'previewAuthenticatedSectionGeometry.headerToContentGap', 'FoodThumbnail', 'size={120}', 'snapToInterval={128}', 'styles.addAction', "position: 'absolute'", 'right: 6', 'bottom: 6', 'actionState.actionKey === actionKey', 'top-picks:']) {
    if (!foodShelf.includes(token)) fail(`Single-wrapper Top Picks photo-action contract is missing: ${token}`);
  }
  for (const token of ["status === 'loading'", "status === 'success'", "status === 'error'", 'tone="accent"', 'previewIcons.close']) {
    if (!foodShelf.includes(token)) fail(`Quick Log action-state presentation is missing: ${token}`);
  }
  if (foodShelf.includes('tone="positive"') || foodShelf.includes('tone="danger"')) fail('Quick Log terminal feedback must keep the same accent button fill; toast owns success/error color.');
  for (const forbidden of ['See All', 'See all', 'InlineNutritionMetrics', 'favoriteBadge', '{food.name}</PreviewText>', '{food.serving}</PreviewText>', 'food.calories', 'cardFooter', 'InsetSurface', 'styles.title']) {
    if (foodShelf.includes(forbidden)) fail(`Top Picks must stay single-wrapper and photo-only apart from the overlaid add action: ${forbidden}`);
  }
}
if (exists('src/modernization-preview/components/FoodLogComposer.tsx')) {
  const foodLogComposer = read('src/modernization-preview/components/FoodLogComposer.tsx');
  for (const token of ['export function FoodLogComposer', 'ModalComposerShell', 'title=""', 'showCloseButton={false}', 'showHandle', "useState<MealCategory>('Breakfast')", 'FoodModalSummary', 'FoodNutritionBoxes', 'SegmentedControl<MealCategory>', '<QuantityStepper', 'getFoodServingStep', 'formatLoggedFoodServing', 'servingSummary', 'minimumServings', 'borderless', 'compact', 'Decrease serving', 'Increase serving', 'headerDivider={false}', 'footerDivider={false}', 'contentGap={previewSpacing.sm}', '>Log</Button>']) {
    if (!foodLogComposer.includes(token)) fail(`Compact food-log composer is missing: ${token}`);
  }
  for (const forbidden of ['CircularActionButton', 'styles.stepper', 'MetricBoxRow', '<MetricBox', 'FoodThumbnail', 'edgeDismiss']) {
    if (foodLogComposer.includes(forbidden)) fail(`Food Log must consume shared modal/food presentation ownership instead of local duplicates: ${forbidden}`);
  }
}

if (!exists('src/modernization-preview/components/FoodModalContent.tsx')) {
  fail('Shared FoodModalContent owner is missing.');
} else {
  const foodModalContent = read('src/modernization-preview/components/FoodModalContent.tsx');
  for (const token of ['export function FoodModalSummary', 'previewIcons.foodDescription', 'previewIcons.foodServing', 'previewIcons.foodTimestamp', 'detailMetaRow', 'timestampText', 'export function FoodNutritionBoxes', 'export function FoodDetailsPanel', 'export function formatFoodLoggedTimestamp', 'export function formatFoodServingQuantity', 'export function getFoodServingStep', 'export function formatFoodPerServing', 'export function formatLoggedFoodServing', 'export function buildFoodFullDetails', 'BillboardText', 'animationRef', 'animationStarterRef', 'currentOffsetRef', 'pausedOffsetRef', 'pausedRef', 'offset.addListener', 'offset.removeListener', 'const [paused, setPaused] = useState(false)', 'Easing.linear', 'speedPxPerSecond = horizontal ? 22 : 14', 'togglePaused', 'animationRef.current?.stop()', 'pausedOffsetRef.current = currentOffsetRef.current', 'hitSlop={6}', 'event.stopPropagation()', 'pointerEvents="none"', "'Resume scrolling text'", "'Pause scrolling text'", 'repeatGap = horizontal ? 32 : lineHeight', 'travelDistance = contentSize + repeatGap', 'toValue: -travelDistance', '[0, 1].map((copyIndex)', 'ellipsizeMode="clip"', 'axis="horizontal"', 'axis="vertical"', 'verticalOverflow = !horizontal && contentSize > maximumViewportSize + 2', 'onLayout={(event) => setContentSize(Math.max(lineHeight, Math.ceil(event.nativeEvent.layout.height)))}', 'billboardRoot', 'FoodThumbnail', 'MetricBoxRow', 'servingText', 'contextText', 'MeasuredReveal', 'DETAILS_COLLAPSED_LINES = 5', 'DETAILS_EXPANDED_LINES = 10', 'DETAILS_COLLAPSED_HEIGHT', 'DETAILS_MAXIMIZED_HEIGHT', 'hasScrollableOverflow', 'resolveScrollJumpDirection', 'ScrollJumpMetrics', 'ScrollJumpDirection', 'canExpandRef', 'const [canExpand, setCanExpand] = useState(false)', 'viewportSize: DETAILS_COLLAPSED_HEIGHT', 'expanded || canExpand', 'previewIcons.detailMaximize', 'previewIcons.detailMinimize', "label={expanded ? 'Minimize details' : 'Maximize details'}", 'collapsedHeight={DETAILS_COLLAPSED_HEIGHT}', 'expandedHeight={DETAILS_MAXIMIZED_HEIGHT}', 'scrollEnabled', 'alwaysBounceVertical', 'onLayout={(event) => updateScrollMetrics({ viewportSize: event.nativeEvent.layout.height })}', 'onContentSizeChange={(_width, height) => updateScrollMetrics({ contentSize: height })}', 'scrollToEnd({ animated: true })', "scrollTo({ y: 0, animated: true })", '<ScrollJumpButton', "touchAction: 'pan-y'", "padStart(2, '0')", "timeZone: 'UTC'"]) {
    if (!foodModalContent.includes(token)) fail(`Shared food-modal presentation contract is missing: ${token}`);
  }
  for (const forbidden of ["presentation?: 'centered' | 'details'", "presentation === 'details'", 'AutoRevealText', 'towardEnd', 'firstRun', 'repeatDuration', "'… read more'", "'read less'", 'detailsMeasure', 'lineCount', 'numberOfLines={DETAILS_COLLAPSED_LINES}', 'detailsExpandedScroll', 'setScrollOffset', 'hasMoreBelow', 'DetailsScrollCue', 'DETAILS_JUMP_SWITCH_OFFSET', 'scrollEnabled={expanded}', 'detailsScrollContent', 'speedPxPerSecond = horizontal ? 30 : 18', 'offset.stopAnimation((value) =>']) {
    if (foodModalContent.includes(forbidden)) fail(`Food modal shared skeleton must not retain the retired split/reverse-reveal implementation: ${forbidden}`);
  }
}

if (exists('src/modernization-preview/components/Overlays.tsx')) {
  const overlays = read('src/modernization-preview/components/Overlays.tsx');
  for (const token of ['export function ModalComposerShell', 'showCloseButton={props.showCloseButton ?? true}', 'showHandle?: boolean', 'topRightMetadata?: ReactNode', 'preserveTopOnResize?: boolean', 'contentScrollEnabled?: boolean', 'contentScrollEnabled = true', 'scrollEnabled={contentScrollEnabled}', 'anchoredTop', 'composerOverlayTopAnchored', 'setAnchoredTop(Math.max(previewSpacing.lg, (viewportHeight - initialHeight) / 2))', 'marginTop: Math.max(0, anchoredTop - previewSpacing.lg)', 'PanResponder.create', 'gesture.dy >= 72', 'composerHandleHitArea', "position: 'absolute'", 'height: previewControlSizes.minimumTouch', 'composerTopRightMetadata', "variant === 'details' && styles.detailsContent", 'showHandle && styles.handleComposerContent', 'topRightMetadata && styles.metadataComposerContent', 'composerContentNoFooter', 'paddingBottom: previewSpacing.md', 'contentGap?: number', 'contentGap !== undefined && { gap: contentGap }', 'accessibilityHint="Drag down to close this modal"', '<ModalComposerShell {...props} />']) {
    if (!overlays.includes(token)) fail(`Canonical modal composer migration contract is missing: ${token}`);
  }
}

if (exists('src/modernization-preview/components/Records.tsx')) {
  const records = read('src/modernization-preview/components/Records.tsx');
  for (const token of ["revealMode?: 'all' | 'paged'", "showMore ? 'Show More' : 'Show Less'", 'const scheduleExpandFocus = () => {', "pendingFocusRef.current = 'expand'", 'const hasMore = cappedVisibleCount < items.length', 'const canCollapse = cappedVisibleCount > pageSize', 'scheduleExpandFocus();', 'setVisibleCount((current) => Math.min(items.length, Math.max(pageSize, current) + pageSize))', 'const collapsePagedOverflow = () => {', 'setVisibleCount(pageSize)']) {
    if (!records.includes(token)) fail(`Shared paged Show More/Show Less contract is missing: ${token}`);
  }
  for (const forbidden of ['export function SectionReturnToTopAction', "collapseAnchorYRef.current = y;\n      pendingFocusRef.current = 'collapse';\n      setVisibleCount(pageSize)"]) {
    if (records.includes(forbidden)) fail(`Paged Library disclosure must stay focus-neutral: ${forbidden}`);
  }
}

if (exists('src/modernization-preview/components/PreviewOverlayHost.tsx')) {
  const overlayHost = read('src/modernization-preview/components/PreviewOverlayHost.tsx');
  for (const token of ['onComplete={(draft)', "overlay: { type: 'manual-food', source: overlay.mode, draft }", 'draft?: PreviewAssistedFoodDraft', 'if (draft) return draft;', 'imageUri={photoUri}', 'photoKind={photoKind}']) if (!overlayHost.includes(token)) fail(`Assisted camera-to-composer handoff is missing: ${token}`);
  if (overlayHost.includes('INCREMENT_ASSISTED_USAGE')) fail('Modernization Preview assisted-entry handoff must not restore usage counting.');

  for (const token of ['FoodModalSummary', 'FoodNutritionBoxes', 'FoodDetailsPanel', 'formatFoodLoggedTimestamp', 'buildFoodFullDetails', 'formatFoodPerServing', 'formatLoggedFoodServing', 'PreviewFoodDetailsContext', "context === 'auto-log'", "context === 'manage'", 'timestampText={log ? formatFoodLoggedTimestamp(log.timestamp) : undefined}', 'timestampText={formatFoodLoggedTimestamp(foodLog.timestamp)}', 'title=""', 'showCloseButton={false}', 'showHandle', 'contentGap={previewSpacing.sm}', 'preserveTopOnResize', 'contentScrollEnabled={false}']) {
    if (!overlayHost.includes(token)) fail(`Food details/delete composer convergence is missing: ${token}`);
  }
  for (const forbidden of ['function FoodDetailMetric', 'function FoodMetaItem', 'buildFoodDetailExplanation']) {
    if (overlayHost.includes(forbidden)) fail(`Food details must not retain retired local presentation ownership: ${forbidden}`);
  }
}

const canonicalFoodPhotoFiles = [
  'chicken-breast.webp', 'oatmeal.webp', 'banana.webp', 'avocado.webp', 'greek-yogurt.webp', 'salmon.webp',
  'protein-shake.webp', 'scrambled-eggs.webp', 'mixed-greens-salad.webp', 'chicken-rice-bowl.webp',
  'turkey-sandwich.webp', 'apple.webp', 'blueberries.webp', 'steak.webp', 'broccoli.webp', 'shrimp.webp',
  'pasta-tomato-sauce.webp', 'brown-rice.webp', 'sweet-potato.webp', 'tuna-salad.webp', 'cottage-cheese-fruit.webp',
];
if (!exists('public/food-photos/manifest.json')) fail('Canonical Preview food-photo manifest is missing.');
else {
  const manifest = JSON.parse(read('public/food-photos/manifest.json'));
  if (manifest?.style !== 'Option B — warm lifestyle food photography with portrait-like shallow depth of field and softly blurred background') fail('Preview food-photo style lock does not match the approved Option B direction.');
  if (manifest?.optimization?.dimensions !== '384x384' || manifest?.optimization?.format !== 'WebP' || manifest?.optimization?.quality !== 72 || manifest?.optimization?.method !== 6) fail('Preview food-photo optimization contract must remain 384x384 WebP quality 72, method 6.');
  if (!Array.isArray(manifest?.assets) || manifest.assets.length !== canonicalFoodPhotoFiles.length) fail('Preview food-photo manifest must contain exactly the locked canonical asset set.');
}
for (const file of canonicalFoodPhotoFiles) {
  const relative = `public/food-photos/${file}`;
  if (!exists(relative)) {
    fail(`Missing canonical Preview food photo: ${relative}`);
    continue;
  }
  if (fs.statSync(path.join(root, relative)).size > 65536) fail(`Preview food photo exceeds the 64KiB loading budget: ${relative}`);
}
if (exists('src/modernization-preview/assets/foodArtwork.ts')) {
  const foodArtwork = read('src/modernization-preview/assets/foodArtwork.ts');
  for (const token of ['PHOTO_ART_BY_ID', 'PHOTO_ART_BY_LABEL', 'LEGACY_FOOD_ICON_ART', 'resolvePreviewFoodArtwork', 'previewAttachedFoodFallback', "require('../../../public/food-photos/chicken-breast.webp')", "require('../../../public/food-photos/cottage-cheese-fruit.webp')", "'food-chicken-shredded': require('../../../public/food-photos/chicken-breast.webp')", "'food-egg': require('../../../public/food-photos/scrambled-eggs.webp')", "'egg (large)': require('../../../public/food-photos/scrambled-eggs.webp')"]) {
    if (!foodArtwork.includes(token)) fail(`Canonical shared food-artwork owner is incomplete: ${token}`);
  }
}
if (exists('src/modernization-preview/components/Records.tsx')) {
  const records = read('src/modernization-preview/components/Records.tsx');
  for (const token of ['resolvePreviewFoodArtwork', 'previewAttachedFoodFallback', 'foodId?: string', 'resolvePreviewFoodArtwork(foodId, label)', 'styles.thumbImage', 'resizeMode="cover"']) {
    if (!records.includes(token)) fail(`Canonical food-photo Record thumbnail contract is missing: ${token}`);
  }
  for (const forbidden of ['const FOOD_ART', 'resolveFoodArt(', 'food-photo-atlas.webp', 'FOOD_ATLAS_COLUMNS', 'FOOD_ATLAS_ROWS', 'FoodAtlasImage']) {
    if (records.includes(forbidden)) fail(`Records must not restore local or atlas-based food-artwork ownership: ${forbidden}`);
  }
}
if (exists('src/modernization-preview/components/DomainRows.tsx')) {
  const rows = read('src/modernization-preview/components/DomainRows.tsx');
  if (!rows.includes("const artworkFoodId = 'templateId' in food ? food.templateId : food.id") || !rows.includes('FoodThumbnail foodId={artworkFoodId}')) fail('FoodEntryRow must pass the stable food/template id into the shared artwork resolver.');
}
if (exists('src/modernization-preview/components/FoodShelf.tsx')) {
  const shelf = read('src/modernization-preview/components/FoodShelf.tsx');
  if (!shelf.includes('FoodThumbnail foodId={food.id}')) fail('Top Picks must use the same stable-id food photography as all other food surfaces.');
}
if (exists('src/modernization-preview/components/FoodLogComposer.tsx') && exists('src/modernization-preview/components/FoodModalContent.tsx')) {
  const composer = read('src/modernization-preview/components/FoodLogComposer.tsx');
  const foodModalContent = read('src/modernization-preview/components/FoodModalContent.tsx');
  if (!composer.includes('<FoodModalSummary') || !composer.includes('foodId={template.id}') || !foodModalContent.includes('<FoodThumbnail foodId={foodId}')) {
    fail('Food Log must route its canonical food photo through the shared FoodModalSummary/FoodThumbnail ownership.');
  }
}

if (exists('src/modernization-preview/foundation/icons.tsx')) {
  const icons = read('src/modernization-preview/foundation/icons.tsx');
  for (const token of ['AlignLeft', 'ArrowDown', 'ArrowUp', 'Clock3', 'Maximize2', 'Minimize2', 'TriangleAlert', 'warning: TriangleAlert', 'scrollUp: ArrowUp', 'scrollDown: ArrowDown', 'foodDescription: AlignLeft', 'foodServing: Scale', 'foodTimestamp: Clock3', 'detailMaximize: Maximize2', 'detailMinimize: Minimize2']) {
    if (!icons.includes(token)) fail(`Shared food-detail semantic icon contract is missing: ${token}`);
  }
}
if (exists('src/modernization-preview/state/fixtures.ts')) {
  const fixtures = read('src/modernization-preview/state/fixtures.ts');
  for (const token of ["id: 'food-cottage-cheese-fruit'", 'Cottage Cheese, Mixed Berries, Banana, Honey & Toasted Almond Breakfast Bowl', 'creating a colorful high-protein breakfast bowl with creamy, juicy, crunchy and lightly sweet textures', 'this deliberately extremely long description exists specifically so the two-line description viewport is guaranteed to overflow on a phone', 'across the deliberate one-line repeat gap', 'without the description area ever becoming empty', 'This deliberately long Preview detail is also used to verify the compact five-line viewport', 'the overflow-aware Maximize2 and Minimize2 control']) {
    if (!fixtures.includes(token)) fail(`Preview overflow-test food fixture is missing: ${token}`);
  }
  const cottageDescriptionMatch = fixtures.match(/id: 'food-cottage-cheese-fruit',[\s\S]*?description: '([^']+)'/);
  if (!cottageDescriptionMatch || cottageDescriptionMatch[1].length < 700) {
    fail('Cottage Cheese Preview description must remain deliberately very long (700+ characters) so the two-line vertical billboard overflow is always testable.');
  }
}
if (exists('src/modernization-preview/state/fixtures.ts')) {
  const fixtures = read('src/modernization-preview/state/fixtures.ts');
  const servingValues = [...fixtures.matchAll(/\bserving:\s*'([^']+)'/g)].map((match) => match[1]);
  const unsupportedServingValues = servingValues.filter((value) => !/^\d+(?:\.\d+)?\s*(?:g|pc)$/i.test(value));
  if (unsupportedServingValues.length) fail(`Preview food serving fixtures must use only g or pc: ${unsupportedServingValues.join(', ')}`);
}
if (exists('src/modernization-preview/components/PreviewOverlayHost.tsx') && exists('src/modernization-preview/components/FoodModalContent.tsx')) {
  const host = read('src/modernization-preview/components/PreviewOverlayHost.tsx');
  const foodModalContent = read('src/modernization-preview/components/FoodModalContent.tsx');
  if (!host.includes('<FoodModalSummary') || !host.includes('foodId={log?.templateId || template?.id}') || !foodModalContent.includes('<FoodThumbnail foodId={foodId}')) {
    fail('Food Details must route the canonical food photo through shared FoodModalSummary/FoodThumbnail ownership.');
  }
}

if (exists('src/modernization-preview/components/ProfileMorePremium.tsx')) {
  const profilePremium = read('src/modernization-preview/components/ProfileMorePremium.tsx');
  for (const token of ['SelectionCard', 'SelectionIndicator', 'InsetSurface', 'PreviewSurface', 'MoreProfileSummary', 'PremiumUpsellCard', 'AccentPicker', 'ProfileOverview', 'NutritionTargetGrid', 'PremiumHeroPanel', 'PremiumFeatureGrid']) if (!profilePremium.includes(token)) fail(`Shared profile/more/premium pattern is missing: ${token}`);
  for (const forbidden of ['radioOuter', 'radioInner']) if (profilePremium.includes(forbidden)) fail(`Premium selection must not restore a local radio implementation: ${forbidden}`);
}
if (exists('src/modernization-preview/components/Simulator.tsx')) {
  const simulator = read('src/modernization-preview/components/Simulator.tsx');
  for (const token of ['SimulatorInfluenceGrid', 'FieldGrid', 'InsetSurface']) if (!simulator.includes(token)) fail(`Simulator shared-pattern convergence is missing: ${token}`);
  for (const forbidden of ['styles.twoColumn', 'styles.flexField']) if (simulator.includes(forbidden)) fail(`Simulator must not restore local reusable field-grid ownership: ${forbidden}`);
}
if (exists('src/modernization-preview/components/Auth.tsx')) {
  const auth = read('src/modernization-preview/components/Auth.tsx');
  for (const token of ['AuthBrandSlot', 'AuthIntro', 'MagicEmailSignInCard', 'AuthDivider', 'AuthProviderStack', 'AuthLegalNotice', 'ProviderAuthButton']) if (!auth.includes(`export function ${token}`)) fail(`Shared auth pattern is missing: ${token}`);
}
if (exists('src/modernization-preview/components/Onboarding.tsx')) {
  const onboardingUi = read('src/modernization-preview/components/Onboarding.tsx');
  for (const token of ['OnboardingFrame', 'OnboardingQuestionHeader', 'OnboardingBody', 'OnboardingTextInput', 'OnboardingMetricInput', 'OnboardingChoiceGrid', 'OnboardingProcessingState', 'OnboardingRecommendedPlan', 'OnboardingWelcomeState']) if (!onboardingUi.includes(`export function ${token}`)) fail(`Shared onboarding pattern is missing: ${token}`);
  for (const token of ['SelectionCard', 'SelectionIndicator', 'PreviewFocusScrollView', 'focusOwnerId={`onboarding:${currentStep}`}']) if (!onboardingUi.includes(token)) fail(`Onboarding shared focus/selection ownership is missing: ${token}`);
  if (onboardingUi.includes('<ScrollView')) fail('OnboardingFrame must not restore ordinary ScrollView ownership after MP-IH4.');
}
if (exists('src/modernization-preview/components/Overlays.tsx')) {
  const sharedOverlays = read('src/modernization-preview/components/Overlays.tsx');
  for (const token of ['PreviewSurface', 'variant="floating"', 'composerMotion', 'PreviewFocusScrollView', 'const modalFocusOwnerId = useId()', 'focusOwnerId={`modal:${modalFocusOwnerId}`}']) if (!sharedOverlays.includes(token)) fail(`Shared overlay/focus ownership is missing: ${token}`);
  for (const forbidden of ['theme.shadows.raised', 'backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border', '<ScrollView']) if (sharedOverlays.includes(forbidden)) fail(`Overlay shells must not reconstruct retired styling/scroll ownership: ${forbidden}`);
}

const semanticViewModelFiles = [
  'src/modernization-preview/view-models/semanticFixtures.ts',
  'src/modernization-preview/view-models/insightsViewModel.ts',
  'src/modernization-preview/view-models/projectionViewModel.ts',
  'src/modernization-preview/view-models/foodViewModel.ts',
  'src/modernization-preview/view-models/historyViewModel.ts',
];
for (const file of semanticViewModelFiles) {
  if (!exists(file)) continue;
  const source = read(file);
  for (const forbidden of ['core/engine', 'features/insights', 'features/projection', '/stores/', 'data/firebase', 'lib/firebase']) {
    if (source.includes(forbidden)) fail(`${file} must stay deterministic/Preview-local and cannot import production semantic/runtime ownership: ${forbidden}`);
  }
}

if (exists('src/modernization-preview/view-models/insightsViewModel.ts')) {
  const insightsViewModel = read('src/modernization-preview/view-models/insightsViewModel.ts');
  for (const token of ['buildPreviewInsightsViewModel', 'overallProgress', 'buildTrendKpis', 'Avg. difference', 'This period', 'Avg. rate']) {
    if (!insightsViewModel.includes(token)) fail(`Preview Insights view-model contract is missing: ${token}`);
  }
}
if (exists('src/modernization-preview/view-models/projectionViewModel.ts')) {
  const projectionViewModel = read('src/modernization-preview/view-models/projectionViewModel.ts');
  for (const token of ['buildPreviewProjectionViewModel', 'projectedWeight', 'scenarioSummary', 'influences', 'recoveryLabel', 'projectionSeries']) {
    if (!projectionViewModel.includes(token)) fail(`Preview Projection view-model contract is missing: ${token}`);
  }
}
if (exists('src/modernization-preview/view-models/foodViewModel.ts')) {
  const foodViewModel = read('src/modernization-preview/view-models/foodViewModel.ts');
  for (const token of ['buildPreviewFoodDiscoveryViewModel', 'getPreviewMealCategoryForHour', 'buildPreviewTopPicks', "!log.id.startsWith('preview-log-')", 'timeMatch ? 1200', 'item.favorite ? 900']) {
    if (!foodViewModel.includes(token)) fail(`Preview Food discovery view-model contract is missing: ${token}`);
  }
}
if (exists('src/modernization-preview/view-models/historyViewModel.ts')) {
  const historyViewModel = read('src/modernization-preview/view-models/historyViewModel.ts');
  for (const token of ['buildPreviewHistoryViewModel', 'buildDailyBreakdown', 'sumFoodLogs', 'fallbackFoods', '1842 + index * 43', 'shiftPreviewHistoryDate']) {
    if (!historyViewModel.includes(token)) fail(`Preview History view-model contract is missing: ${token}`);
  }
}

if (exists('src/modernization-preview/screens/PreviewInsightsScreen.tsx')) {
  const insightsScreen = read('src/modernization-preview/screens/PreviewInsightsScreen.tsx');
  for (const token of ['buildPreviewInsightsViewModel', 'buildPreviewProjectionViewModel', 'insightsViewModel.overallProgress', 'projectionViewModel.outlook', 'projectionViewModel.influences']) {
    if (!insightsScreen.includes(token)) fail(`Insights renderer must consume Preview semantic view models: ${token}`);
  }
  for (const forbidden of ['const TREND_VALUES', 'score={84}', 'status="On track"', 'projectedWeight="75.6 kg"', 'status="Likely to reach goal"', 'function formatBias(', 'function recoveryLabel(', 'function titleCase(']) {
    if (insightsScreen.includes(forbidden)) fail(`Insights renderer must not own product/fixture semantics: ${forbidden}`);
  }
}

if (exists('src/modernization-preview/screens/PreviewHistoryScreen.tsx')) {
  const historyScreen = read('src/modernization-preview/screens/PreviewHistoryScreen.tsx');
  for (const token of ['buildPreviewHistoryViewModel', 'shiftPreviewHistoryDate', 'historyViewModel.dailyData', 'historyViewModel.summaryMetrics', 'historyViewModel.adjustmentTotals']) {
    if (!historyScreen.includes(token)) fail(`History renderer must consume the Preview History view model: ${token}`);
  }
  for (const forbidden of ['function buildDailyBreakdown(', '42680', '1842 + index', 'function shiftDate(', 'function formatLongDate(', 'function formatShortDate(']) {
    if (historyScreen.includes(forbidden)) fail(`History renderer must not own aggregation/fallback semantics: ${forbidden}`);
  }
}

if (exists('src/modernization-preview/view-models/previewViewModels.test.ts')) {
  const viewModelTests = read('src/modernization-preview/view-models/previewViewModels.test.ts');
  for (const token of ['keeps Insights semantics deterministic', 'keeps Simulator presentation semantics', 'makes Top Picks deterministic', 'owns History aggregation']) {
    if (!viewModelTests.includes(token)) fail(`Preview semantic view-model regression coverage is missing: ${token}`);
  }
}

const sharedConsumers = [
  ['src/modernization-preview/screens/PreviewFoodScreen.tsx', ['FoodWorkspace', 'QuickLogMethodGrid', 'FoodShelfCarousel', 'FoodLogActionButton']],
  ['src/modernization-preview/screens/PreviewInsightsScreen.tsx', ['InsightsOverallProgressHero', 'InsightsTrendExplorer', 'SimulatorOutlookHero', 'ScenarioSummaryCard', 'SimulatorInfluenceGrid']],
  ['src/modernization-preview/screens/PreviewHistoryScreen.tsx', ['HistorySummaryHero']],
  ['src/modernization-preview/screens/PreviewMoreScreen.tsx', ['MoreSection', 'MoreProfileSummary', 'PremiumUpsellCard', 'NavigationRow', 'PreferenceControlRow', 'AccentPicker']],
  ['src/modernization-preview/screens/PreviewDeepPageScreen.tsx', ['ProfileSection', 'ProfileOverview', 'NutritionTargetGrid', 'PremiumQuotaComparison', 'PremiumPlanSelector', 'PremiumHeroPanel', 'PremiumFeatureGrid', 'NavigationRow', 'ToggleSettingRow', 'LegalBullet', 'ServiceStatus', 'StatusSummary', 'FieldGrid', 'AsyncActionState']],
  ['src/modernization-preview/screens/PreviewLoginScreen.tsx', ['ProviderAuthButton', 'AuthBrandSlot', 'AuthIntro', 'MagicEmailSignInCard', 'AuthDivider', 'AuthProviderStack', 'AuthLegalNotice']],
  ['src/modernization-preview/screens/PreviewOnboardingScreen.tsx', ['OnboardingFrame', 'OnboardingQuestionHeader', 'OnboardingBody', 'OnboardingTextInput', 'OnboardingMetricInput', 'OnboardingChoiceGrid', 'OnboardingProcessingState', 'OnboardingRecommendedPlan', 'OnboardingWelcomeState']],
];
for (const [file, components] of sharedConsumers) {
  if (!exists(file)) continue;
  const source = read(file);
  for (const component of components) if (!source.includes(component)) fail(`${file} does not consume canonical shared component ${component}.`);
}

for (const file of [
  'src/modernization-preview/screens/PreviewFoodScreen.tsx',
  'src/modernization-preview/screens/PreviewHistoryScreen.tsx',
  'src/modernization-preview/screens/PreviewInsightsScreen.tsx',
  'src/modernization-preview/screens/PreviewMoreScreen.tsx',
  'src/modernization-preview/screens/PreviewDeepPageScreen.tsx',
  'src/modernization-preview/screens/PreviewLoginScreen.tsx',
  'src/modernization-preview/screens/PreviewOnboardingScreen.tsx',
]) {
  if (exists(file) && read(file).includes('StyleSheet.create(')) fail(`${file} must remain composition/data-only; reusable visual ownership belongs in shared components.`);
}

const localUiRegressions = [
  ['src/modernization-preview/screens/PreviewHistoryScreen.tsx', ['function HistorySummary(']],
  ['src/modernization-preview/screens/PreviewInsightsScreen.tsx', ['function Influence(']],
  ['src/modernization-preview/screens/PreviewDeepPageScreen.tsx', ['function ToggleRow(', 'function ProfileKpi(', 'function ColorKpi(']],
  ['src/modernization-preview/screens/PreviewOnboardingScreen.tsx', ['function QuestionHeader(', 'function MetricInput(', 'function ChoiceGrid(', 'function ProcessingState(', 'function RecommendedPlan(', 'function WelcomeState(']],
];
for (const [file, forbidden] of localUiRegressions) {
  if (!exists(file)) continue;
  const source = read(file);
  for (const token of forbidden) if (source.includes(token)) fail(`${file} must not restore screen-local reusable UI implementation: ${token}`);
}

if (exists('src/modernization-preview/PreviewNavigator.tsx') && exists('src/modernization-preview/state/previewReducer.test.ts')) {
  const navigator = read('src/modernization-preview/PreviewNavigator.tsx');
  const reducerTest = read('src/modernization-preview/state/previewReducer.test.ts');
  if (!navigator.includes("case 'more': return <PreviewMoreScreen />")) fail('Primary More route must resolve to PreviewMoreScreen.');
  for (const token of ["route: 'more'", "route: 'support'", "type: 'BACK'", "toBe('more')"]) if (!reducerTest.includes(token)) fail(`More/deep-route regression coverage is missing: ${token}`);
}

if (exists('src/modernization-preview/components/Shells.tsx')) {
  const shells = read('src/modernization-preview/components/Shells.tsx');
  if (!shells.includes('export function PublicSiteChrome')) fail('PublicSiteChrome canonical shell is missing.');
  if (!shells.includes("display-mode: standalone")) fail('AuthLoginShell does not distinguish regular browser web from installed-PWA standalone mode.');
  const viewportWidthConsumerCount = (shells.match(/const \{ width \} = usePreviewViewport\(\)\.layout;/g) || []).length;
  if (viewportWidthConsumerCount < 4) fail('Shared shells must consume responsive width from the canonical Preview viewport owner.');
}

// Cross-screen shared-shell / shared-action convergence contracts.
for (const [file, screenName] of [
  ['src/modernization-preview/screens/PreviewHomeScreen.tsx', 'Home'],
  ['src/modernization-preview/screens/PreviewHistoryScreen.tsx', 'History'],
  ['src/modernization-preview/screens/PreviewFoodScreen.tsx', 'Food'],
  ['src/modernization-preview/screens/PreviewInsightsScreen.tsx', 'Insights'],
  ['src/modernization-preview/screens/PreviewMoreScreen.tsx', 'More'],
]) {
  const source = read(file);
  if (!source.includes('AuthenticatedScreenShell')) fail(`${screenName} must consume the canonical AuthenticatedScreenShell.`);
}
for (const [file, screenName] of [
  ['src/modernization-preview/screens/PreviewHomeScreen.tsx', 'Home'],
  ['src/modernization-preview/screens/PreviewHistoryScreen.tsx', 'History'],
]) {
  const source = read(file);
  if (!source.includes('RecordRemoveAction')) fail(`${screenName} logged entries must consume the canonical RecordRemoveAction.`);
}
const moreScreen = read('src/modernization-preview/screens/PreviewMoreScreen.tsx');
for (const token of ['AuthenticatedScreenShell', 'MoreSection', 'RecordRowShell', 'RecordVisualSlot', "dispatch({ type: 'NAVIGATE', route })"]) {
  if (!moreScreen.includes(token)) fail(`More shared-screen/route contract is missing: ${token}`);
}
for (const forbidden of ['ROW_TINTS', '#EEF2F4', '#E8F2FF', '#F1E9FF', '#FFEAF0']) {
  if (moreScreen.includes(forbidden)) fail(`More must not restore its former screen-local icon-wrapper palette: ${forbidden}`);
}
if (moreScreen.includes('<RecordRowShell') || moreScreen.includes('<RecordVisualSlot')) fail('More navigation rows must consume NavigationRow instead of reconstructing shared row/icon geometry.');

// Guard consumer convergence, including contracts that the old validator only checked by name.
for (const file of ['screens/PreviewHistoryScreen.tsx']) {
  const source = read(`src/modernization-preview/${file}`);
  if (!source.includes('<PageAction')) fail(`${file} must use the shared in-flow PageAction.`);
  if (source.includes('floatingAction=')) fail(`${file} must not float terminal page actions over navigation.`);
}
const todayScreen = read('src/modernization-preview/screens/PreviewHomeScreen.tsx');
if (todayScreen.includes("from '../components/AppPatterns'") || todayScreen.includes("from '../components/Onboarding'")) fail('Today must remain untouched by non-Today shared-pattern extraction.');
if (todayScreen.includes('<PageAction')) fail('Today must not restore the removed standalone Weight action.');
const foodOverlaySource = read('src/modernization-preview/components/PreviewFoodOverlays.tsx');
if (foodOverlaySource.includes('<RecordRowShell')) fail('Food overlay rows must consume the canonical FoodEntryRow.');
for (const file of ['screens/PreviewHistoryScreen.tsx', 'screens/PreviewFoodScreen.tsx', 'components/PreviewFoodOverlays.tsx', 'components/PreviewHistoryOverlays.tsx']) {
  if (!read(`src/modernization-preview/${file}`).includes('<RecordList')) fail(`${file} must share list reveal/pagination.`);
}
for (const file of ['screens/PreviewHomeScreen.tsx', 'screens/PreviewHistoryScreen.tsx', 'screens/PreviewFoodScreen.tsx', 'components/PreviewFoodOverlays.tsx', 'components/PreviewHistoryOverlays.tsx']) {
  if (!read(`src/modernization-preview/${file}`).includes('<RecordSection')) fail(`${file} must consume the canonical record-section header/divider contract.`);
}
if (exists('src/modernization-preview/components/DomainRows.tsx')) {
  const domainRows = read('src/modernization-preview/components/DomainRows.tsx');
  for (const token of ["compact = true", '<RecordRowShell', '<InlineNutritionMetrics']) if (!domainRows.includes(token)) fail(`Canonical domain-row structure is missing: ${token}`);
  if (domainRows.includes('presentation: _presentation') || domainRows.includes('presentation?:')) fail('FoodEntryRow must not restore the retired no-op presentation prop.');
  for (const forbidden of ["presentation = 'card'", "presentation === 'card'", 'card={', '\n      card\n']) if (domainRows.includes(forbidden)) fail(`Domain rows must not restore a competing card presentation: ${forbidden}`);
}
if (exists('src/modernization-preview/components/FoodWorkspace.tsx')) {
  const foodWorkspace = read('src/modernization-preview/components/FoodWorkspace.tsx');
  for (const token of ['QuickLogMethodGrid', 'methodGrid', 'ActionTileButton', 'icon={<Icon size={22}', 'compact', 'quiet']) {
    if (!foodWorkspace.includes(token)) fail(`Quick Log compact in-flow method/search contract is missing: ${token}`);
  }
  for (const forbidden of ['QuickLogActionDock', 'variant="floating"', 'styles.actionDock']) {
    if (foodWorkspace.includes(forbidden)) fail(`Quick Log must not restore the floating action dock: ${forbidden}`);
  }
}
for (const file of ['src/modernization-preview/screens/PreviewFoodScreen.tsx', 'src/modernization-preview/screens/PreviewHistoryScreen.tsx']) {
  const source = read(file);
  if (!source.includes('<FoodEntryRow')) fail(`${file} must consume the same canonical FoodEntryRow used by Today.`);
  if (source.includes('presentation="card"') || source.includes('card={true}')) fail(`${file} must not opt back into a competing record-card dialect.`);
}

const cardsSource = read('src/modernization-preview/components/Cards.tsx');
for (const forbidden of ['export function SectionTextAction', 'sectionTextAction:', 'sectionTextActionLabel:']) if (cardsSource.includes(forbidden)) fail(`Retired section-header text-action path must stay removed: ${forbidden}`);
const componentIndexSource = read('src/modernization-preview/components/index.ts');
for (const forbidden of ['SectionTextAction', 'ModalWindowShell', 'ComposerLayout']) if (componentIndexSource.includes(forbidden)) fail(`Retired Preview component export must stay removed: ${forbidden}`);
const homeSource = read('src/modernization-preview/screens/PreviewHomeScreen.tsx');
if (homeSource.includes('presentation="divider"')) fail('Today FoodEntryRow must not restore the retired no-op presentation prop.');

const previewAssistedProcessor = read('src/modernization-preview/assisted/previewAssistedProcessing.ts');
for (const token of ['processPreviewAssistedEntry', 'transcribePreviewVoiceRecording', "mode: 'photo'", "mode: 'barcode'", "mode: 'voice'", 'transcript: string', 'audioUri?: string', "photoKind: 'captured'", "photoKind: 'barcode'", 'Preview assistant result for:']) if (!previewAssistedProcessor.includes(token)) fail(`Preview assisted-processing simulator is incomplete: ${token}`);
for (const forbidden of ['scannerApi', 'estimateFoodPhoto', 'lookupBarcodeProduct', 'firebase', 'auth.currentUser']) if (previewAssistedProcessor.includes(forbidden)) fail(`Preview assisted processor must stay isolated from production scanner/auth ownership: ${forbidden}`);
const previewRuntimeContext = read('src/modernization-preview/PreviewRuntimeContext.tsx');
for (const token of ['PreviewRuntimeProvider', 'usePreviewRuntime', 'exitPreview']) if (!previewRuntimeContext.includes(token)) fail(`Preview runtime exit context is missing: ${token}`);

const historySource = read('src/modernization-preview/screens/PreviewHistoryScreen.tsx');
if (historySource.includes('pageSize={10}')) fail('History Daily Breakdown must use the canonical initial five-record reveal contract.');
const controlsSource = read('src/modernization-preview/components/Controls.tsx');
if (!controlsSource.includes('style={styles.quickFilterViewport}') || !controlsSource.includes('flexGrow: 0, flexShrink: 0')) fail('Quick filters must reserve a fixed, non-growing viewport.');
const overlaySource = read('src/modernization-preview/components/Overlays.tsx');
if (overlaySource.includes('styles.dialogPanel') || !overlaySource.includes('<ModalComposerShell') || !overlaySource.includes('variant="confirmation"')) fail('Confirmations must consume the shared compact ModalComposerShell variant.');
for (const forbidden of ['ModalWindowShell', 'export function ComposerLayout']) {
  if (overlaySource.includes(forbidden)) fail(`Retired modal alias must stay removed from the canonical overlay owner: ${forbidden}`);
}
for (const file of ['src/modernization-preview/components/FoodWorkspace.tsx', 'src/modernization-preview/components/Simulator.tsx', 'src/modernization-preview/components/PreviewOverlayHost.tsx']) {
  if (read(file).includes('ComposerLayout')) fail(`${file} must consume ModalComposerShell directly rather than the retired ComposerLayout alias.`);
}

if (exists('package.json')) {
  const packageJson = read('package.json');
  if (!packageJson.includes('"expo-audio": "~57.0.5"')) fail('Voice Log requires the SDK-57 expo-audio dependency.');
  if (!packageJson.includes('vitest run src/modernization-preview/state src/modernization-preview/view-models src/modernization-preview/foundation')) fail('Modernization Preview tests must include state, semantic view-model, and cross-platform foundation coverage.');
  if (!packageJson.includes('modernization:preview:cross-platform:validate')) fail('Modernization Preview must expose the M6 cross-platform hardening validator.');
}
if (exists('app.config.ts')) {
  const appConfig = read('app.config.ts');
  for (const token of ["'expo-audio'", 'voice food logging', 'enableBackgroundRecording: false']) {
    if (!appConfig.includes(token)) fail(`Voice Log native microphone config is missing: ${token}`);
  }
}
if (exists('src/modernization-preview/components/index.ts')) {
  const componentIndex = read('src/modernization-preview/components/index.ts');
  for (const token of ["export { BarcodeResultVisual } from './AssistedEntryVisuals';", "export { VoiceCaptureComposer } from './VoiceCaptureComposer';"]) {
    if (!componentIndex.includes(token)) fail(`Shared assisted-entry export is missing: ${token}`);
  }
}

if (failures.length) {
  console.error(`Modernization Preview source validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}


console.log(`Modernization Preview source validation passed (${previewFiles.length} isolated Preview source files checked).`);
