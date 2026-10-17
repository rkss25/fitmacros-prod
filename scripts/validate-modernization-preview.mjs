#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const assert = (condition, message) => {
  if (!condition) failures.push(message);
};

const requiredFiles = [
  'src/modernization-preview/PreviewRoot.tsx',
  'src/modernization-preview/components/Shells.tsx',
  'src/modernization-preview/components/sharedPresentationConsistencyArchitecture.test.ts',
  'src/modernization-preview/components/Overlays.tsx',
  'src/modernization-preview/components/CameraCaptureShell.tsx',
  'src/modernization-preview/foundation/carouselPaging.ts',
  'src/modernization-preview/foundation/carouselPaging.test.ts',
  'src/modernization-preview/components/sharedViewportLayoutArchitecture.test.ts',
  'src/modernization-preview/components/FullScreenCaptureModal.tsx',
  'src/modernization-preview/components/VoiceCaptureComposer.tsx',
  'src/modernization-preview/components/Onboarding.tsx',
  'src/modernization-preview/components/Controls.tsx',
  'src/modernization-preview/components/PreviewTextInput.tsx',
  'src/modernization-preview/components/FormControl.tsx',
  'src/modernization-preview/components/PreviewSearchOverlay.tsx',
  'src/modernization-preview/components/Records.tsx',
  'src/modernization-preview/components/FoodModalContent.tsx',
  'src/modernization-preview/screens/PreviewFoodScreen.tsx',
  'src/modernization-preview/components/Feedback.tsx',
  'src/modernization-preview/foundation/tokens.ts',
  'src/modernization-preview/foundation/theme.ts',
  'src/modernization-preview/foundation/modalGeometry.ts',
  'src/modernization-preview/foundation/modalGeometry.test.ts',
  'src/modernization-preview/foundation/crossPlatformLayout.ts',
  'src/modernization-preview/foundation/crossPlatformLayout.test.ts',
  'src/modernization-preview/platform/camera/CameraCapturePreview.web.tsx',
  'src/modernization-preview/platform/camera/CameraCapturePreview.native.tsx',
  'src/modernization-preview/platform/camera/cameraCapture.contract.ts',
  'src/modernization-preview/platform/camera/cameraWebSupport.ts',
  'src/modernization-preview/platform/media/mediaPickerService.ts',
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
  'src/modernization-preview/testing/interactionHardeningScenarios.ts',
  'src/modernization-preview/testing/interactionHardeningScenarios.test.ts',
  'scripts/validate-modernization-preview-boundary.mjs',
  'docs/architecture/modernization-preview-isolation-and-interaction-baseline.md',
  'docs/architecture/modernization-cross-platform-hardening.md',
  'docs/architecture/modernization-preview-platform-localization.md',
  'docs/architecture/modernization-preview-viewport-model.md',
  'docs/architecture/modernization-preview-focus-visibility.md',
  'docs/architecture/modernization-preview-specialized-capture-hardening.md',
  'docs/architecture/modernization-preview-shared-focus-migration.md',
  'docs/architecture/modernization-preview-modal-accessibility-hardening.md',
  'docs/architecture/modernization-preview-runtime-validation.md',
];

for (const file of requiredFiles) {
  assert(exists(file), `Missing M6 cross-platform hardening file: ${file}`);
}

if (!failures.length) {
  const rootSource = read('src/modernization-preview/PreviewRoot.tsx');
  const shells = read('src/modernization-preview/components/Shells.tsx');
  const overlays = read('src/modernization-preview/components/Overlays.tsx');
  const cameraShell = read('src/modernization-preview/components/CameraCaptureShell.tsx');
  const heroCarousel = read('src/modernization-preview/components/HeroCarousel.tsx');
  const carouselPaging = read('src/modernization-preview/foundation/carouselPaging.ts');
  const sharedLayoutTest = read('src/modernization-preview/components/sharedViewportLayoutArchitecture.test.ts');
  const fullScreenCaptureModal = read('src/modernization-preview/components/FullScreenCaptureModal.tsx');
  const formControl = read('src/modernization-preview/components/FormControl.tsx');
  const onboardingUi = read('src/modernization-preview/components/Onboarding.tsx');
  const voice = read('src/modernization-preview/components/VoiceCaptureComposer.tsx');
  const onboarding = read('src/modernization-preview/components/Onboarding.tsx');
  const controls = read('src/modernization-preview/components/Controls.tsx');
  const searchOverlay = read('src/modernization-preview/components/PreviewSearchOverlay.tsx');
  const records = read('src/modernization-preview/components/Records.tsx');
  const feedback = read('src/modernization-preview/components/Feedback.tsx');
  const tokens = read('src/modernization-preview/foundation/tokens.ts');
  const modalGeometry = read('src/modernization-preview/foundation/modalGeometry.ts');
  const modalGeometryTest = read('src/modernization-preview/foundation/modalGeometry.test.ts');
  const crossPlatformLayout = read('src/modernization-preview/foundation/crossPlatformLayout.ts');
  const crossPlatformLayoutTest = read('src/modernization-preview/foundation/crossPlatformLayout.test.ts');
  const hardeningScenarios = read('src/modernization-preview/testing/interactionHardeningScenarios.ts');
  const cameraWeb = read('src/modernization-preview/platform/camera/CameraCapturePreview.web.tsx');
  const cameraNative = read('src/modernization-preview/platform/camera/CameraCapturePreview.native.tsx');
  const cameraWebSupport = read('src/modernization-preview/platform/camera/cameraWebSupport.ts');
  const mediaPicker = read('src/modernization-preview/platform/media/mediaPickerService.ts');
  const voiceProvider = read('src/modernization-preview/platform/audio/voiceCaptureProvider.ts');
  const voiceAdapter = read('src/modernization-preview/platform/audio/useVoiceCapture.ts');
  const viewportSignalsWeb = read('src/modernization-preview/platform/keyboard/usePreviewViewportSignals.web.ts');
  const viewportSignalsNative = read('src/modernization-preview/platform/keyboard/usePreviewViewportSignals.native.ts');
  const viewportProvider = read('src/modernization-preview/interaction/viewport/PreviewViewportProvider.tsx');
  const viewportModel = read('src/modernization-preview/interaction/viewport/viewportModel.ts');
  const viewportModelTest = read('src/modernization-preview/interaction/viewport/viewportModel.test.ts');
  const focusProviderWeb = read('src/modernization-preview/interaction/focus/PreviewFocusVisibilityProvider.web.tsx');
  const focusScrollNative = read('src/modernization-preview/interaction/focus/PreviewFocusScrollView.native.tsx');
  const focusRevealSurface = read('src/modernization-preview/interaction/focus/PreviewFocusRevealSurface.tsx');
  const focusModel = read('src/modernization-preview/interaction/focus/focusVisibilityModel.ts');
  const focusModelTest = read('src/modernization-preview/interaction/focus/focusVisibilityModel.test.ts');
  const focusScrollTypes = read('src/modernization-preview/interaction/focus/PreviewFocusScrollView.types.ts');
  const sharedFocusOwnerMigrationTest = read('src/modernization-preview/interaction/focus/sharedFocusOwnerMigration.test.ts');
  const rovingTabs = read('src/modernization-preview/interaction/controls/rovingTabs.ts');
  const rovingTabsTest = read('src/modernization-preview/interaction/controls/rovingTabs.test.ts');
  const webTabSemanticsTest = read('src/modernization-preview/interaction/controls/webTabSemanticsArchitecture.test.ts');
  const modalA11yWeb = read('src/modernization-preview/interaction/modal/modalAccessibility.web.ts');
  const modalA11yWebTest = read('src/modernization-preview/interaction/modal/modalAccessibility.web.test.ts');
  const modalScopeWeb = read('src/modernization-preview/interaction/modal/usePreviewModalAccessibilityScope.web.ts');
  const modalA11yArchitectureTest = read('src/modernization-preview/interaction/modal/modalAccessibilityArchitecture.test.ts');
  const operationGuard = read('src/modernization-preview/interaction/lifecycle/usePreviewOperationGuard.ts');
  const appActivityWeb = read('src/modernization-preview/interaction/lifecycle/usePreviewAppActivity.web.ts');
  const appActivityNative = read('src/modernization-preview/interaction/lifecycle/usePreviewAppActivity.native.ts');
  const specializedCaptureTest = read('src/modernization-preview/interaction/lifecycle/specializedCaptureLifecycle.test.ts');
  const boundaryValidator = read('scripts/validate-modernization-preview-boundary.mjs');
  const matrixDoc = read('docs/architecture/modernization-cross-platform-hardening.md');
  const isolationDoc = read('docs/architecture/modernization-preview-isolation-and-interaction-baseline.md');
  const platformLocalizationDoc = read('docs/architecture/modernization-preview-platform-localization.md');
  const viewportModelDoc = read('docs/architecture/modernization-preview-viewport-model.md');
  const focusVisibilityDoc = read('docs/architecture/modernization-preview-focus-visibility.md');
  const sharedFocusMigrationDoc = read('docs/architecture/modernization-preview-shared-focus-migration.md');
  const specializedCaptureDoc = read('docs/architecture/modernization-preview-specialized-capture-hardening.md');
  const modalAccessibilityDoc = read('docs/architecture/modernization-preview-modal-accessibility-hardening.md');
  const runtimeValidationDoc = read('docs/architecture/modernization-preview-runtime-validation.md');

  // Shared responsive and accessibility foundations.
  for (const token of [
    "minHeight: '100%'",
    "overflow: 'hidden'",
    'PreviewViewportProvider',
    'PreviewFocusVisibilityProvider',
    'const baselineHeight = viewport.baseline.height',
    'viewport.pageAnchor.correctionY',
    'height: baselineHeight, flex: 0',
  ]) assert(rootSource.includes(token), `Preview root responsive/runtime contract missing: ${token}`);
  assert(!shells.includes('keyboardStableHeight'),
    'Authenticated shell must not duplicate the keyboard baseline already owned by PreviewRoot.');

  for (const token of [
    'useSafeAreaInsets',
    'usePreviewViewport',
    'previewLayout.authenticatedMaxWidth',
    'authenticatedHorizontalInset(width)',
    'resolvePreviewBottomNavOffset(insets.bottom)',
    "window.matchMedia?.('(display-mode: standalone)')",
    "Platform.OS === 'web' && !standaloneWeb",
    'hardwareBackPress',
    'keyboardShouldPersistTaps="handled"',
    'accessibilityRole="tab"',
    'accessibilityState={{ selected: active }}',
  ]) assert(shells.includes(token), `Shared shell cross-platform contract missing: ${token}`);

  assert((shells.match(/resolvePreviewBottomNavOffset\(insets\.bottom\)/g) || []).length >= 2,
    'Bottom Nav offset helper must drive both nav placement and authenticated content clearance.');

  for (const token of [
    'minimumTouch: 44',
    'authenticatedGutterBreakpoint: 720',
    'authenticatedMaxWidth: 960',
    'bottomNavMaxWidth: 620',
  ]) assert(tokens.includes(token), `Shared responsive/touch token missing: ${token}`);

  for (const token of [
    'useSafeAreaInsets',
    'paddingTop: Math.max(insets.top, 8)',
    'paddingBottom: Math.max(insets.bottom, 12)',
    'accessibilityRole="radiogroup"',
  ]) assert(onboarding.includes(token), `Onboarding cross-platform contract missing: ${token}`);

  for (const token of [
    'accessibilityRole="tablist"',
    'accessibilityRole="switch"',
    'accessibilityState={{ checked: value }}',
  ]) assert(controls.includes(token), `Shared control accessibility contract missing: ${token}`);

  for (const token of [
    'accessibilityState={selected ? { selected: true } : undefined}',
    "showMore ? 'Show more records' : 'Show fewer records'",
  ]) assert(records.includes(token), `Shared record accessibility contract missing: ${token}`);

  for (const token of [
    'accessibilityLiveRegion="polite"',
    'useSafeAreaInsets',
  ]) assert(feedback.includes(token), `Shared feedback accessibility/safe-area contract missing: ${token}`);

  // Shared modal geometry must use the same clamped viewport model as Voice.
  for (const token of [
    'resolvePreviewModalViewportGeometry',
    'availableHeight',
    'previewModalGeometry.minimumHeight',
    'previewModalGeometry.normalMaxHeightRatio',
    'Math.min(availableHeight, preferredMaxHeight)',
  ]) assert(modalGeometry.includes(token), `Modal viewport geometry owner missing: ${token}`);

  for (const token of [
    'resolvePreviewModalViewportGeometry(effectiveViewportHeight, minHeight)',
    'const resolvedMinHeight = modalViewportGeometry.minHeight',
    'maxHeight: normalMaxHeight',
    'minHeight: resolvedMinHeight',
    'onRequestClose={onClose}',
    "event.key === 'Escape'",
    'hardwareBackPress',
    'accessibilityViewIsModal',
    'accessibilityHint="Drag down to close this modal"',
  ]) assert(overlays.includes(token), `Modal cross-platform/dismissal contract missing: ${token}`);

  for (const token of [
    'resolvePreviewModalViewportGeometry(stableViewportHeight, requestedVoiceModalMinHeight)',
    'const voiceModalMinHeight = voiceModalGeometry.minHeight ?? 0',
    'contentScrollEnabled',
    'onFocus={() => setTextFocused(true)}',
    'usePreviewOperationGuard',
    'usePreviewAppActivity',
    "'Stop recording' : 'Start voice recording'",
    "'Cancel recording' : 'Cancel voice entry'",
    "'Stop recording' : 'Start voice recording'",
    "phase === 'recording' ? void finishRecording() : void startRecording()",
    'accessibilityLabel="Continue with reviewed voice entry"',
    'appendAudioLevelSample',
    'audioLevelBarHeight',
    '<RadialGradient id="voiceMicEdgeGlow"',
    'backgroundColor: theme.colors.surfaceRaised',
    '<Mic size={39} color={theme.colors.neutralIcon}',
    'fixedHeight={voiceModalMinHeight}',
    'centerEmptyLabel',
    'label="Description"',
    'numberOfLines={editorExpanded ? 4 : 2}',
    'styles.inlineExpandAction',
    'footer={',
    'statusTitle',
    'statusDetail',
    'showHandle',
    'showCloseButton={false}',
  ]) assert(voice.includes(token), `Voice cross-platform contract missing: ${token}`);
  assert(!voice.includes('Math.sin(') && !voice.includes('submitAfterTranscription'),
    'Voice must use real microphone sample history and review transcripts before continuing.');
  const foodWorkspace = read('src/modernization-preview/components/FoodWorkspace.tsx');
  const sharedButtons = read('src/modernization-preview/components/Button.tsx');
  const sharedCalendar = read('src/modernization-preview/components/DatePickerLauncher.tsx');
  const historyScreen = read('src/modernization-preview/screens/PreviewHistoryScreen.tsx');
  const insightsScreen = read('src/modernization-preview/screens/PreviewInsightsScreen.tsx');
  const sharedAnalytics = read('src/modernization-preview/components/Analytics.tsx');
  for (const token of ['<PreviewSurface style={styles.foodControlSection}>', 'borderless', '<SearchField', '{quickActions}', 'foodControlSection:']) {
    assert(foodWorkspace.includes(token), `Food controls must share one visible borderless section: ${token}`);
  }
  const controlSource = read('src/modernization-preview/components/Controls.tsx');
  const controlFoundation = read('src/modernization-preview/foundation/tokens.ts');
  for (const token of [
    'primaryTabHeight: 46', 'secondaryTabHeight: 38',
    'dateRangeHeight: 44', 'filterPillHeight: 34',
  ]) assert(controlFoundation.includes(token), `Phase 3 shared control geometry is missing: ${token}`);
  for (const token of [
    'previewControlTypography.primaryTab',
    'previewControlTypography.secondary',
    'previewControlGeometry.primaryTabHeight',
    'previewControlGeometry.secondaryTabHeight',
    'previewControlGeometry.dateRangeHeight',
    'previewControlGeometry.filterPillHeight',
    'quiet && { backgroundColor: theme.colors.surfaceEntry }',
  ]) assert(controlSource.includes(token), `Phase 3 canonical control consumption missing: ${token}`);
  assert(!controlSource.includes('styles.segmentLabel')
    && !controlSource.includes('styles.segmentCompactLabel')
    && !controlSource.includes('styles.rangeOptionLabel')
    && !controlSource.includes('range ? theme.colors.surfaceSecondary : theme.colors.surfaceNeutral')
    && !controlSource.includes('quiet && { backgroundColor: theme.colors.canvas }'),
    'Parallel tab typography and differing neutral Search/track fills must remain retired.');
  assert(foodWorkspace.includes('<SegmentedControl<PreviewFoodMode>')
    && !foodWorkspace.includes('          compact\n          borderless')
    && foodWorkspace.includes('<QuickFilterRow<PrimaryFilter>')
    && foodWorkspace.includes('<QuickFilterRow<SecondaryFilter>')
    && historyScreen.includes('<SegmentedControl<PreviewHistoryMode>')
    && insightsScreen.includes('<SegmentedControl<PreviewInsightsMode>')
    && sharedAnalytics.includes('<RangeSelector<Metric>'),
    'Food, History and Insights must consume canonical primary and secondary control owners.');
  assert(!foodWorkspace.includes('strongSurface')
    && !sharedButtons.includes('strongSurface')
    && sharedButtons.includes('styles.actionTile, { backgroundColor: theme.colors.surfaceNeutral }')
    && sharedButtons.includes('previewControlTypography.secondary')
    && sharedCalendar.includes('backgroundColor: theme.colors.surfaceNeutral')
    && !sharedCalendar.includes('styles.rangeFieldLabel')
    && !sharedCalendar.includes('styles.rangeFieldValue'),
    'Quick Log tiles and calendar must consume shared neutral fill/typography rather than component-specific copies.');
  assert(voice.includes("const micEnabled = phase === 'ready' || phase === 'recording'") && voice.includes('disabled={!canContinue}'),
    'Mic must toggle recording and Continue must remain present but disabled until a reviewed entry is available.');
  const radii = read('src/modernization-preview/foundation/tokens.ts');
  const field = read('src/modernization-preview/components/FormControl.tsx');
  const surface = read('src/modernization-preview/components/PreviewSurface.tsx');
  const authenticatedTheme = read('src/modernization-preview/foundation/theme.ts');
  const sharedText = read('src/modernization-preview/components/PreviewText.tsx');
  const sharedPatterns = read('src/modernization-preview/components/AppPatterns.tsx');
  const sharedCards = read('src/modernization-preview/components/Cards.tsx');
  const modalSource = read('src/modernization-preview/components/Overlays.tsx');
  const foodDetailsSource = read('src/modernization-preview/components/FoodModalContent.tsx');
  const recordListSource = read('src/modernization-preview/components/Records.tsx');
  const foodScreenSource = read('src/modernization-preview/screens/PreviewFoodScreen.tsx');
  const shellSource = read('src/modernization-preview/components/Shells.tsx');
  const neutralSurfaceConsumers = [
    read('src/modernization-preview/components/Controls.tsx'),
    read('src/modernization-preview/components/DatePickerLauncher.tsx'),
    read('src/modernization-preview/components/Records.tsx'),
  ];
  for (const token of ['modalRadius: 24', 'fieldRadius: 14', 'compactControlRadius: 12']) {
    assert(radii.includes(token), `Shared authenticated corner radius not defined: ${token}`);
  }
  assert(field.includes('const radius = previewAuthenticatedSurfaceGeometry.fieldRadius') && field.includes('borderRadius: previewAuthenticatedSurfaceGeometry.fieldRadius'),
    'Shared outlined field and border notch must consume the same semantic corner radius.');
  assert(surface.includes('previewAuthenticatedSurfaceGeometry.primaryRadius'),
    'Authenticated section radius must remain shared.');
  assert(!authenticatedTheme.includes('surfaceSection:') && !authenticatedTheme.includes('surfaceSoft:'),
    'Authenticated theme must not restore redundant surfaceSection/surfaceSoft neutral roles.');
  for (const value of [
    "surface: '#FFFFFF'",
    "surfaceEntry: '#FFFFFF'",
    "surface: '#151719'",
    "surfaceEntry: '#151719'",
    "surfaceNeutral: '#F3F4F4'",
    "surfaceNeutral: '#1D2123'",
    "surfaceRaised: '#191C1F'",
  ]) assert(authenticatedTheme.includes(value), `Phase 2 Light/Dark surface contract missing: ${value}`);
  assert(sharedPatterns.includes("tone === 'accent'") && sharedPatterns.includes('theme.accent.surface'),
    'Shared InsetSurface must honor its semantic accent fill in Light and Dark.');
  for (const role of ['caption', 'detail', 'body', 'label', 'section', 'title', 'hero']) {
    assert(radii.includes(`    ${role}: `) && sharedText.includes(`previewTypography.lineHeight.${role}`),
      `Phase 2 typography role missing: ${role}`);
  }
  assert(sharedCards.includes('sectionTitle: { flexShrink: 1 }') && !sharedCards.includes('fontSize: 17'),
    'Shared SectionHeading must use canonical section typography.');
  assert(records.includes('<PreviewText variant="detail" tone="muted" numberOfLines={1}>{detail}</PreviewText>'),
    'Shared record detail must consume canonical detail typography.');
  for (const source of neutralSurfaceConsumers) {
    assert(!source.includes('theme.colors.surfaceSoft'),
      'Shared authenticated consumers must use the canonical neutral surface role instead of surfaceSoft.');
  }
  assert(modalSource.includes('borderRadius: previewAuthenticatedSurfaceGeometry.modalRadius')
    && !modalSource.includes('styles.detailsPanel')
    && !modalSource.includes('styles.confirmationPanel'),
    'All centered modal variants must use the canonical composerPanel radius without duplicate overrides.');
  assert(modalSource.includes("variant={compact ? 'modalTitle' : 'section'}")
    && modalSource.includes('variant="dialogTitle"'),
    'Modal and confirmation typography must consume canonical text roles.');
  assert(!voice.includes('minHeight: 196') && !voice.includes('<View style={styles.gaugeSlot}>') && voice.includes('styles.activitySlot'),
    'Voice must keep a content-driven stage and avoid reserving an idle meter region.');
  assert(foodDetailsSource.includes('axis="vertical" visibleLines={2}')
    && foodDetailsSource.includes('const DETAILS_EXPANDED_LINES = 8;')
    && foodDetailsSource.includes('resolvePreviewModalTextViewportHeights(')
    && foodDetailsSource.includes('<InsetSurface style={styles.detailsPanel}>')
    && foodDetailsSource.includes('collapsedHeight={collapsedHeight}')
    && foodDetailsSource.includes('expandedHeight={expandedHeight}')
    && foodDetailsSource.includes('setContentHeight((current)')
    && foodDetailsSource.includes('detailsScrollContentWithJump')
    && foodDetailsSource.includes('detailsHeaderAction:')
    && !foodDetailsSource.includes('minHeight: 32, flexDirection:'),
    'Food Details must measure short/long text, align its header and reuse the shared neutral inset.');
  const modalGeometrySource = read('src/modernization-preview/foundation/modalGeometry.ts');
  assert(modalGeometrySource.includes('export function resolvePreviewModalTextViewportHeights('),
    'Measured modal text viewport must belong to the shared modal-geometry owner.');
  assert(recordListSource.includes("expandLabel = 'Show More'") && recordListSource.includes("collapseLabel = 'Show Less'"),
    'RecordList must own configurable disclosure copy with existing defaults.');
  assert(foodScreenSource.includes('revealMode="all"')
    && foodScreenSource.includes("expandLabel={quickLogLibrary ? 'View All' : undefined}")
    && foodScreenSource.includes("collapseLabel={quickLogLibrary ? 'View Less' : undefined}"),
    'Quick Log Library must reveal all remaining rows with View All / View Less through shared RecordList ownership.');
  const authenticatedShellStart = shellSource.indexOf('export function AuthenticatedScreenShell');
  const authenticatedShellEnd = shellSource.indexOf('const styles = StyleSheet.create', authenticatedShellStart);
  const authenticatedShellSource = shellSource.slice(authenticatedShellStart, authenticatedShellEnd);
  const publicChromeStart = shellSource.indexOf('export function PublicSiteChrome');
  const publicChromeEnd = shellSource.indexOf('export function AuthLoginShell', publicChromeStart);
  const publicChromeSource = shellSource.slice(publicChromeStart, publicChromeEnd);
  assert(authenticatedShellSource.includes('const { state } = usePreviewState();')
    && !publicChromeSource.includes('const { state } = usePreviewState();'),
    'Preview overlay state must be owned by AuthenticatedScreenShell, not unrelated public chrome.');
  assert(authenticatedShellSource.includes('const overlayActive = Boolean(state.overlay);')
    && authenticatedShellSource.includes('const pageScrollJumpEnabled = scrollJumpEnabled && !overlayActive;')
    && authenticatedShellSource.includes('const pageFloatingOverlay = overlayActive ? undefined : floatingOverlay;'),
    'Authenticated page-level floating controls must be suppressed while a modal overlay owns interaction.');
  const voiceHistory = read('src/modernization-preview/foundation/audioLevelHistory.ts');
  for (const token of ['normalizeAudioLevel', 'appendAudioLevelSample', 'audioLevelBarHeight']) {
    assert(voiceHistory.includes(token), `Voice actual meter model missing: ${token}`);
  }
  for (const forbidden of ['keyboardComposerLift', 'previewViewport.keyboard.inset', 'previewViewport.visual.top', 'const spaceBelowModal =']) {
    assert(!voice.includes(forbidden), `Voice must not restore the retired pre-IH5 keyboard-offset model: ${forbidden}`);
  }

  // Representative viewport regression cases.
  for (const token of [
    'resolvePreviewModalViewportGeometry(900, 560)',
    'resolvePreviewModalViewportGeometry(844, 560)',
    'resolvePreviewModalViewportGeometry(390, 440)',
    'resolvePreviewModalViewportGeometry(180, 440)',
  ]) assert(modalGeometryTest.includes(token), `Modal matrix regression case missing: ${token}`);

  for (const token of [
    'resolvePreviewBottomNavOffset(0)',
    'resolvePreviewBottomNavOffset(12)',
    'resolvePreviewBottomNavOffset(34)',
  ]) assert(crossPlatformLayoutTest.includes(token), `Bottom-nav safe-area regression case missing: ${token}`);

  for (const token of [
    'previewLayout.bottomNavBottomGap',
    'normalizedInset + 2',
  ]) assert(crossPlatformLayout.includes(token), `Bottom-nav cross-platform layout owner missing: ${token}`);

  // MP-IH1: platform provider mechanics are owned inside Modernization, not production src/platform/**.
  for (const token of [
    "from '../platform/camera/CameraCapturePreview'",
    "from '../platform/camera/cameraCapture.contract'",
    "from '../interaction/viewport/PreviewViewportProvider'",
    "from '../platform/media/mediaPickerService'",
  ]) assert(cameraShell.includes(token), `Preview Camera/Media caller is not localized: ${token}`);
  for (const forbidden of ['CameraCapturePreview', 'mediaPickerService', 'CameraCaptureShell']) {
    assert(!overlays.includes(forbidden), `Shared modal owner must not regain specialized Camera/Barcode ownership: ${forbidden}`);
  }

  for (const token of [
    "from '../platform/audio/useVoiceCapture'",
    "from '../interaction/viewport/PreviewViewportProvider'",
  ]) assert(voice.includes(token), `Preview Voice caller is not localized: ${token}`);

  for (const token of [
    "from 'expo-camera'",
    "createElement('video'",
    'startCameraStream',
    'runCameraCaptureFlash',
    'captureFoodScanImageFileFromVideo',
    'callbacksRef',
  ]) assert(cameraWeb.includes(token) || cameraWebSupport.includes(token), `Preview web Camera capability missing: ${token}`);

  for (const forbidden of ['@/components/', '@/features/', '@/lib/', '@/platform/', 'scannerCameraAccess', 'cameraService']) {
    assert(!cameraWeb.includes(forbidden) && !cameraWebSupport.includes(forbidden), `Preview web Camera must stay production-implementation-free: ${forbidden}`);
  }

  for (const token of [
    "from 'expo-camera'",
    'useCameraPermissions',
    '<CameraView',
    'takePictureAsync',
    "Platform.OS === 'ios'",
    'getAvailableLensesAsync',
  ]) assert(cameraNative.includes(token), `Preview native Camera capability missing: ${token}`);

  for (const forbidden of ['window.', 'document.', 'navigator.', "createElement('video'"]) {
    assert(!cameraNative.includes(forbidden), `Preview native Camera must stay browser-free: ${forbidden}`);
    assert(!viewportSignalsNative.includes(forbidden), `Preview native viewport signal adapter must stay browser-free: ${forbidden}`);
  }

  for (const token of [
    "from 'expo-image-picker'",
    'launchImageLibraryAsync',
    'stabilizePickedImageUri',
    'URL.revokeObjectURL(uri)',
  ]) assert(mediaPicker.includes(token), `Preview media picker capability missing: ${token}`);
  assert(!cameraWeb.includes('URL.createObjectURL') && !cameraWebSupport.includes('URL.createObjectURL'),
    'Preview-generated web Camera photos must not use unmanaged object URLs.');
  assert(cameraWeb.includes('readCameraFileAsDataUrl(file)') && cameraWebSupport.includes('reader.readAsDataURL(file)'),
    'Preview web Camera capture must hand off stable data URLs.');

  for (const token of [
    "from 'expo-audio'",
    'AudioModule.requestRecordingPermissionsAsync',
    'useAudioRecorder',
    'useAudioRecorderState',
    'setAudioModeAsync',
    'deactivateRecordingMode',
  ]) assert(voiceProvider.includes(token), `Preview Voice provider capability missing: ${token}`);
  assert(voiceAdapter.includes('useVoiceCaptureProvider as useVoiceCapture'),
    'Preview Voice adapter must resolve through the Preview-local provider.');

  for (const token of [
    'window.visualViewport',
    "visualViewport.addEventListener('resize'",
    "visualViewport.addEventListener('scroll'",
    "document?.addEventListener?.('focusin'",
    'focusedTextInput',
  ]) assert(viewportSignalsWeb.includes(token), `Preview web viewport signal adapter missing current capability: ${token}`);
  for (const token of [
    "Keyboard.addListener('keyboardWillShow'",
    "Keyboard.addListener('keyboardDidShow'",
    "Keyboard.addListener('keyboardWillHide'",
    "Keyboard.addListener('keyboardDidHide'",
    'nativeKeyboardHeight',
  ]) assert(viewportSignalsNative.includes(token), `Preview native viewport signal adapter missing current capability: ${token}`);

  for (const token of [
    'useWindowDimensions',
    'useSafeAreaInsets',
    'usePreviewViewportSignals',
    'updatePreviewViewportModel',
  ]) assert(viewportProvider.includes(token), `Shared Preview viewport provider missing ownership: ${token}`);

  for (const token of [
    'PREVIEW_KEYBOARD_MIN_INSET',
    'computeWebKeyboardInset',
    'computeNativeKeyboardInset',
    'orientationChanged',
    'genuineLayoutChange',
    'restoredToExistingBaseline',
    'safeVisibleRect',
  ]) assert(viewportModel.includes(token), `Shared Preview viewport model missing semantics: ${token}`);

  for (const token of [
    'portrait-to-landscape rotation',
    'landscape-to-portrait rotation',
    'split-screen or window resize without keyboard',
    'focused web control opens the software keyboard',
    'VisualViewport offset and safe-area insets',
    'web keyboard closes',
    'rotation happens while the keyboard is open',
    'native keyboard events directly',
  ]) assert(viewportModelTest.includes(token), `MP-IH2 viewport regression coverage missing: ${token}`);

  for (const token of [
    'MP-IH1',
    'src/modernization-preview/platform/camera/**',
    'src/modernization-preview/platform/media/**',
    'src/modernization-preview/platform/audio/**',
    'src/modernization-preview/platform/keyboard/**',
    'Two temporary repository debt edges remain',
    'Runtime/browser/device evidence remains Pending',
  ]) assert(platformLocalizationDoc.includes(token), `MP-IH1 platform-localization documentation missing: ${token}`);

  for (const token of [
    'MP-IH2',
    'one Preview viewport owner',
    'focused editable context',
    'actual native keyboard events',
    'orientation change',
    'split-screen',
    'safe visible rect',
    'MP-IH3',
    'Runtime/browser/device evidence remains Pending',
  ]) assert(viewportModelDoc.includes(token), `MP-IH2 viewport-model documentation missing: ${token}`);

  for (const token of [
    'document.activeElement',
    'ownersRef',
    'viewport.safeVisibleRect',
    'intersectPreviewFocusRects',
    'resolvePreviewFocusRevealDelta',
    'owner.scrollToOffset',
    'PREVIEW_ACTIVE_SCROLL_SETTLE_MS',
  ]) assert(focusProviderWeb.includes(token), `MP-IH3 web focus provider missing ownership: ${token}`);

  for (const token of ['registerScrollOwner', 'getMetrics', '<ScrollView']) {
    assert(focusScrollNative.includes(token), `MP-IH3 native focus scroll owner missing ownership: ${token}`);
  }
  assert(!focusScrollNative.includes('KeyboardAwareScrollView'), 'Automatic native keyboard scroll must not return.');

  for (const token of ['viewportPageTop', 'restingPageTop', 'pageAnchor', 'pagePan']) {
    assert(viewportModel.includes(token) || viewportSignalsWeb.includes(token),
      `Keyboard document-pan contract is missing: ${token}`);
  }
  assert(viewportSignalsWeb.includes('visualViewport?.pageTop'),
    'Web viewport provider must observe document panning separately from offsetTop.');
  assert(viewportSignalsWeb.includes('document.body?.getBoundingClientRect().top'),
    'iOS browser body-pan fallback must remain in the canonical web signal adapter.');

  for (const token of ['minHeight={voiceModalMinHeight}', 'fixedHeight={voiceModalMinHeight}', 'contentScrollEnabled', 'requestedVoiceModalMinHeight = Math.min(446, Math.max(414', '<RadialGradient id="voiceMicEdgeGlow"', 'centerEmptyLabel', 'label="Description"', 'footer={']) {
    assert(voice.includes(token), `Voice must retain its shared focus modal with approved compact stage: ${token}`);
  }
  assert(!voice.includes('contentFill') && !voice.includes('<InsetSurface') && !voice.includes('<MaterialFill') && !voice.includes('showCompactMic') && !voice.includes('VOICE_EDITOR_LARGE') && !voice.includes('textContentHeight') && !voice.includes('minHeight: 440') && !voice.includes('Math.min(560, Math.max(440'),
    'Voice must not restore stretched 440–560px modal content geometry.');
  assert(!voice.includes('typingComposerVisible') && !voice.includes('voiceCanvasCompact'),
    'The failed Voice typing-only modal shrink must remain retired.');

  for (const token of ['registerFocusSurface', 'notifySurfacesAfterScroll', 'owner.scrollToOffset']) {
    assert(focusProviderWeb.includes(token), `Web modal residual focus reveal missing: ${token}`);
  }
  assert(focusModel.includes('prioritizeFieldInOverflowingSurface'),
    'A tall modal must prioritize its focused field in a shortened keyboard-visible viewport.');
  const webFocusScroll = read('src/modernization-preview/interaction/focus/PreviewFocusScrollView.web.tsx');
  for (const token of ['ensureScrollCapacity', 'extraBottomRef', 'paddingBottom: originalBottom + extraBottom', 'resetScrollCapacity: clearFocusCapacity']) {
    assert(webFocusScroll.includes(token), `Shared web scroll capacity missing: ${token}`);
  }
  for (const token of ['resolvePreviewFocusScrollCapacity', 'owner.ensureScrollCapacity(targetOffset)', 'owner.scrollToOffset(targetOffset)']) {
    assert(focusProviderWeb.includes(token), `Measured web focus reveal missing: ${token}`);
  }
  assert(focusModel.includes('resolvePreviewFocusScrollCapacity')
    && focusModelTest.includes('adds only the actual missing scroll range'),
    'Web focus must calculate minimum transient scroll space, never whole keyboard height.');
  assert(overlays.includes('webSessionHeight')
    && overlays.includes('height: Math.min(webSessionHeight, normalMaxHeight)'),
    'Web composer must preserve its measured pre-keyboard geometry while its body scrolls.');
  assert(overlays.includes('active={keyboardVisible}'),
    'Shared floating modal focus reveal must run on mobile web and native.');
  for (const token of [
    "Platform.OS === 'web'",
    '<WebCaptureOverlay contained={contained} onClose={onClose}>',
    'styles.webOverlay',
    'styles.containedFrame',
    'styles.nativeImmersiveFrame',
    'style={styles.backdrop}',
    'usePreviewModalAccessibilityScope',
    'presentationStyle="fullScreen"',
    'transparent={false}',
  ]) assert(fullScreenCaptureModal.includes(token), `Responsive web-root Camera/Barcode modal missing: ${token}`);
  assert(!fullScreenCaptureModal.includes('transparent={contained}')
    && !fullScreenCaptureModal.includes('presentationStyle={contained'),
    'The browser-wide React Native Web Modal capture path must stay retired.');
  const captureGeometry = read('src/modernization-preview/foundation/modalGeometry.ts');
  const captureOverlayHost = read('src/modernization-preview/components/PreviewOverlayHost.tsx');
  assert(captureGeometry.includes('resolvePreviewCaptureHostGeometry')
    && captureGeometry.includes('previewLayout.authenticatedMaxWidth'),
    'Desktop capture must be bounded by the actual Preview workspace geometry.');
  assert(rootSource.includes('<PreviewOverlayHost />') && captureOverlayHost.includes('<CameraCaptureShell'),
    'The shared web camera must mount in PreviewRoot rather than a separate full-window portal.');
  assert(cameraShell.includes('const frameHeight = contained ? modalHeight : stableCameraViewportHeight'),
    'Camera chrome must derive from the actual contained frame.');
  for (const token of ['scrollSnapType', 'usePreviewCarouselNavigation', '<CarouselArrowControls', 'onScroll={navigation.onScroll}']) {
    assert(heroCarousel.includes(token), `Shared hero carousel navigation missing: ${token}`);
  }
  const foodShelf = read('src/modernization-preview/components/FoodShelf.tsx');
  const carouselOwner = read('src/modernization-preview/interaction/scroll/usePreviewCarouselNavigation.ts');
  const carouselArrows = read('src/modernization-preview/components/CarouselArrowControls.tsx');
  assert(heroCarousel.includes('edgeOverlap={showDesktopArrows}')
    && heroCarousel.includes('showDesktopArrows && styles.webEdgeOverlap')
    && carouselArrows.includes('edgeOverlap ? -size / 2 : inset'),
    'Desktop hero arrows must sit half outside card edges without clipping.');
  assert(foodShelf.includes('edgeOverlap={showDesktopArrows}')
    && foodShelf.includes('showDesktopArrows && styles.webEdgeOverlap')
    && foodShelf.includes("styles.section, showDesktopArrows && styles.webEdgeOverlap"),
    'Top Picks navigation must straddle the outer desktop-web section edges instead of covering food images.');
  assert(foodShelf.includes("Platform.OS === 'web'") && foodShelf.includes("webEdgeOverlap: { overflow: 'visible' }"),
    'Mobile/native Top Picks must keep the unchanged clipped section layout.');

  for (const token of ['usePreviewCarouselNavigation', '<CarouselArrowControls', 'onContentSizeChange={navigation.onContentSizeChange}']) {
    assert(foodShelf.includes(token), `Top Picks must consume the canonical carousel controller: ${token}`);
  }
  assert(carouselOwner.includes('resolveCarouselTargetOffset') && carouselArrows.includes('accessibilityLabel'),
    'Carousel bounds and arrow access must be owned by shared components.');
  const sizingTokens = read('src/modernization-preview/foundation/tokens.ts');
  assert(sizingTokens.includes('carouselNavigation: 36')
    && carouselArrows.includes('previewControlSizes.carouselNavigation'),
    'Carousel arrows must use one canonical 36px size from shared tokens.');
  assert(!carouselArrows.includes('size?: number')
    && !heroCarousel.includes('size={44}')
    && !foodShelf.includes('size={36}')
    && heroCarousel.includes('centerY={HERO_VERTICAL_SHADOW_SPACE + heroHeight / 2}')
    && foodShelf.includes('centerY={previewAuthenticatedSectionGeometry.headerToContentGap + 60}'),
    'Carousel consumers must not set their own arrow diameters or size-dependent top offsets.');
  assert(carouselPaging.includes('resolveCarouselPageCount') && carouselPaging.includes('resolveCarouselTargetOffset'),
    'Shared carousels must use measured overflow bounds.');
  assert(sharedLayoutTest.includes('authenticated workspace'), 'Shared viewport layout tests are required.');
  assert(shells.includes("marginHorizontal: 'auto'"), 'Floating authenticated workspace must be centered.');

  for (const token of ['intersectPreviewFocusRects', 'resolvePreviewFocusRevealDelta', 'resolvePreviewFocusTranslation']) {
    assert(focusModel.includes(token), `MP-IH3 focus model missing semantics: ${token}`);
  }
  for (const token of ['openingKeyboard', 'closingKeyboard', 'safeVisibleRect']) {
    assert(viewportModel.includes(token), `Shared keyboard-safe viewport ownership missing: ${token}`);
  }
  assert(!viewportModel.includes('resolvePreviewKeyboardVisibleFrame'), 'Viewport model must not restore a capture-specific keyboard frame beside safeVisibleRect.');
  for (const token of ['preserves the baseline before VisualViewport', 'keeps one safe visible rect for focused-control geometry']) {
    assert(viewportModelTest.includes(token), `Shared keyboard transition regression coverage missing: ${token}`);
  }

  for (const token of [
    'already inside the safe visible rect',
    'focused control position rather than container or keyboard size',
    'smallest downward scroll',
    'smallest upward scroll',
    'intersects a registered scroll owner',
    'does not translate a non-scroll surface when the focused field is already visible',
    'minimum amount required to reveal an obscured focused field',
    'does not push the surface above the safe viewport',
  ]) assert(focusModelTest.includes(token), `MP-IH3 focus regression coverage missing: ${token}`);

  for (const token of ['usePreviewViewport', 'resolvePreviewFocusTranslation', 'targetRef', 'measureInWindow', 'viewport.safeVisibleRect', 'transform']) {
    assert(focusRevealSurface.includes(token), `Shared non-scroll focus reveal owner missing: ${token}`);
  }
  for (const token of ['PreviewFocusRevealSurface', 'active={barcodeInputFocused}', 'targetRef={barcodeInputRef}', 'ref={barcodeInputRef}', 'FullScreenCaptureModal']) {
    assert(cameraShell.includes(token), `Barcode shared focused-control reveal integration missing: ${token}`);
  }
  for (const forbidden of ['keyboardBottomInset', 'modalHeight - keyboardBottomInset', 'barcodeInputFocused ? { top:']) {
    assert(!cameraShell.includes(forbidden), `Barcode must not restore bespoke keyboard-position geometry: ${forbidden}`);
  }
  assert(!fullScreenCaptureModal.includes('keyboardBottomInset') && !fullScreenCaptureModal.includes('resolvePreviewKeyboardVisibleFrame'),
    'FullScreenCaptureModal must own capture geometry only, not focused-control keyboard placement.');
  for (const token of [
    'const naturalViewportHeight = viewportHeightOverride',
    'Math.max(viewportHeight, previewViewport.baseline.height)',
    'height: naturalViewportHeight',
    'scrollEnabled={contentScrollEnabled}',
    'PreviewFocusScrollView',
  ]) assert(overlays.includes(token), `Shared modal natural-layout focus containment missing: ${token}`);
  for (const forbidden of [
    'keyboardFrame.height',
    'top: keyboardTop',
    'bottom: keyboardBottomInset',
    'modalRootHeight',
    'keyboardAvailableHeight',
    'barcodeFooterBottom',
    'previewViewport.keyboard.inset + previewSpacing.sm',
  ]) {
    assert(!overlays.includes(forbidden), `Shared modal/focus ownership must not restore whole-container keyboard framing: ${forbidden}`);
  }

  for (const token of [
    'MP-IH3',
    'actual `document.activeElement`',
    'registered Preview scroll owners',
    'native measured scroll owner',
    'PreviewFocusRevealSurface',
    'MP-IH4',
    'Runtime/browser/device evidence remains Pending',
  ]) assert(focusVisibilityDoc.includes(token), `MP-IH3 focus-visibility documentation missing: ${token}`);

  const primitive = read('src/modernization-preview/components/PreviewTextInput.tsx');
  for (const token of ['forwardRef<TextInput, PreviewTextInputProps>', 'usePreviewInputFocus', 'onFocus={handleFocus}', 'onBlur={handleBlur}', 'onFocusChange?.(true)', 'onFocusChange?.(false)', 'fontSize: 16']) {
    assert(primitive.includes(token), `PreviewTextInput canonical ownership missing: ${token}`);
  }
  for (const token of ['PreviewTextInput', 'onFocus={onFocus}', 'onBlur={onBlur}', 'onFocusChange={setFocused}']) {
    assert(formControl.includes(token), `Shared FormControl input integration missing: ${token}`);
  }
  const sharedInputFocus = read('src/modernization-preview/interaction/focus/usePreviewInputFocus.ts');
  for (const token of ['usePreviewFocusVisibilityRegistration', 'requestFocusedControlReveal();', 'onFocus?.(event)', 'onBlur?.(event)']) {
    assert(sharedInputFocus.includes(token), `Shared Preview focus-entry ownership missing: ${token}`);
  }
  for (const [source, handler] of [[cameraShell, 'setBarcodeInputFocused'], [voice, 'setTextFocused']]) {
    assert(source.includes('<PreviewTextInput') && source.includes(`onFocusChange={${handler}}`),
      `Specialized Preview editor must consume PreviewTextInput: ${handler}`);
  }

  for (const token of [
    'PreviewFocusScrollView',
    'PreviewFocusScrollViewRef',
    'focusOwnerId="auth-login"',
    'focusOwnerId={`authenticated:${activeRoute}`}',
    'focusOwnerId={`deep-page:${title}`}',
  ]) assert(shells.includes(token), `MP-IH4 shared shell focus owner missing: ${token}`);
  assert(!shells.includes('<ScrollView'), 'MP-IH4 shared shells must not restore ordinary ScrollView ownership.');

  for (const token of [
    'PreviewFocusScrollView',
    'const modalFocusOwnerId = useId()',
    'focusOwnerId={`modal:${modalFocusOwnerId}`}',
  ]) assert(overlays.includes(token), `MP-IH4 ModalComposerShell focus owner missing: ${token}`);
  assert(!overlays.includes('<ScrollView'), 'MP-IH4 ModalComposerShell must not restore ordinary ScrollView ownership.');

  for (const token of [
    'PreviewFocusScrollView',
    'focusOwnerId={`onboarding:${currentStep}`}',
  ]) assert(onboardingUi.includes(token), `MP-IH4 Onboarding focus owner missing: ${token}`);
  assert(!onboardingUi.includes('<ScrollView'), 'MP-IH4 OnboardingFrame must not restore ordinary ScrollView ownership.');

  for (const token of [
    "import type { ScrollView } from 'react-native'",
    'PreviewFocusScrollViewRef = ScrollView',
  ]) assert(focusScrollTypes.includes(token), `MP-IH4 shared focus scroll ref contract missing: ${token}`);

  for (const token of [
    'routes FormControl focus through the shared reveal contract',
    'shared Login, authenticated and deep-page shells canonical focus scroll owners',
    'ModalComposerShell the focus-aware owner',
    'OnboardingFrame own one focus-aware scroll surface',
    'single cross-platform scroll ref contract',
  ]) assert(sharedFocusOwnerMigrationTest.includes(token), `MP-IH4 shared-owner regression coverage missing: ${token}`);

  for (const token of [
    'MP-IH4',
    'FormControl',
    'AuthLoginShell',
    'AuthenticatedScreenShell',
    'DeepPageShell',
    'ModalComposerShell',
    'OnboardingFrame',
    'MP-IH5',
    'Runtime/browser/device evidence remains Pending',
  ]) assert(sharedFocusMigrationDoc.includes(token), `MP-IH4 shared-focus migration documentation missing: ${token}`);

  for (const token of [
    'usePreviewOperationGuard',
    'beginOperation',
    'invalidateOperations',
    'isOperationCurrent',
    'usePreviewAppActivity',
    'Capture paused while fitmacros was in the background',
    'Boolean(appActive && permission?.granted',
  ]) assert(cameraShell.includes(token), `MP-IH5 Camera/Barcode lifecycle hardening missing: ${token}`);

  for (const token of [
    'contentScrollEnabled',
    'onFocus={() => setTextFocused(true)}',
    'usePreviewOperationGuard',
    'beginOperation',
    'invalidateOperations',
    'isOperationCurrent',
    'usePreviewAppActivity',
    'Voice capture paused while fitmacros was in the background',
  ]) assert(voice.includes(token), `MP-IH5 Voice lifecycle/focus hardening missing: ${token}`);
  for (const forbidden of ['keyboardComposerLift', 'previewViewport.keyboard.inset', 'previewViewport.visual.top']) {
    assert(!voice.includes(forbidden), `Voice must not restore custom keyboard translation after MP-IH5: ${forbidden}`);
  }

  for (const token of ['generationRef.current += 1', 'mountedRef.current && generationRef.current === operationId']) {
    assert(operationGuard.includes(token), `MP-IH5 operation guard missing: ${token}`);
  }
  assert(appActivityWeb.includes("document.addEventListener('visibilitychange'"),
    'MP-IH5 web app-activity owner must observe document visibility.');
  assert(appActivityNative.includes("AppState.addEventListener('change'"),
    'MP-IH5 native app-activity owner must observe AppState.');

  for (const token of [
    'moves Camera and Barcode presentation out of the shared modal owner',
    'guards Camera and Barcode async completion',
    'stabilizes web capture URIs',
    'removes Voice custom keyboard translation',
    'guards Voice start, transcription and assisted processing',
  ]) assert(specializedCaptureTest.includes(token), `MP-IH5 specialized regression coverage missing: ${token}`);

  for (const token of [
    'MP-IH5',
    'Camera and Barcode presentation no longer lives inside',
    'usePreviewOperationGuard.ts',
    'Foreground/background policy',
    'URL.createObjectURL',
    'URL.revokeObjectURL',
    'PreviewFocusVisibilityLift',
    'MP-IH6',
    'Runtime/browser/device evidence remains Pending',
  ]) assert(specializedCaptureDoc.includes(token), `MP-IH5 specialized hardening documentation missing: ${token}`);

  for (const token of [
    'usePreviewModalAccessibilityScope',
    'PreviewModalInitialFocusPolicy',
    'initialFocusTargetId?: string',
    'accessibilityLabel?: string',
    'nativeID={modalScopeId}',
    'accessibilityViewIsModal',
    'motion.reducedMotion',
  ]) assert(overlays.includes(token), `MP-IH6 shared modal accessibility ownership missing: ${token}`);

  for (const token of [
    "scope.setAttribute('role', 'dialog')",
    "scope.setAttribute('aria-modal', 'true')",
    'collectPreviewModalFocusableElements',
    'resolvePreviewModalTabTarget',
    'isolatePreviewModalBackground',
    "document.addEventListener('focusin'",
    "document.addEventListener('keydown'",
    "event.key !== 'Tab'",
    'trigger?.isConnected',
    'MODAL_SCOPE_SELECTOR',
  ]) assert(modalScopeWeb.includes(token), `MP-IH6 web modal focus scope missing: ${token}`);

  for (const token of [
    'collectPreviewModalFocusableElements',
    'resolvePreviewModalTabTarget',
    'isolatePreviewModalBackground',
    'sibling.inert = true',
  ]) assert(modalA11yWeb.includes(token), `MP-IH6 web modal accessibility model missing: ${token}`);

  for (const token of [
    'wraps Tab from the last focusable control to the first',
    'wraps Shift+Tab from the first focusable control to the last',
    'isolates sibling background branches',
  ]) assert(modalA11yWebTest.includes(token), `MP-IH6 modal behavior regression coverage missing: ${token}`);

  for (const token of [
    "const searchInputId = 'fitmacros-preview-search-input'",
    'initialFocusTargetId={searchInputId}',
    'nativeID={searchInputId}',
  ]) assert(searchOverlay.includes(token), `MP-IH6 Search initial-focus migration missing: ${token}`);
  assert(!searchOverlay.includes('autoFocus'), 'Preview Search must not restore local autoFocus after MP-IH6.');

  for (const token of [
    "'aria-invalid'",
    "'aria-describedby'",
    "'aria-errormessage'",
    'nativeID={errorId}',
    'accessibilityRole="alert"',
    'accessibilityLiveRegion="polite"',
    'nativeAccessibilityHint',
  ]) assert(formControl.includes(token), `MP-IH6 FormControl error semantics missing: ${token}`);

  for (const token of [
    'usePreviewRovingTabList',
    'resolvePreviewRovingTabIndex',
    'resolvePreviewRovingTabTarget',
    'ArrowRight',
    'ArrowLeft',
    'ArrowDown',
    'ArrowUp',
    'Home',
    'End',
    'tabIndex',
    'onKeyDown',
  ]) assert(controls.includes(token), `MP-IH6 shared tab keyboard behavior missing: ${token}`);

  for (const token of [
    'resolvePreviewRovingTabIndex',
    'resolvePreviewRovingTabTarget',
    "key === 'Home'",
    "key === 'End'",
  ]) assert(rovingTabs.includes(token), `MP-IH6 roving-tab model missing: ${token}`);

  for (const token of [
    'wraps ArrowRight while skipping disabled tabs',
    'wraps ArrowLeft while skipping disabled tabs',
    'maps Home and End to the first and last enabled tabs',
  ]) assert(rovingTabsTest.includes(token), `MP-IH6 roving-tab regression coverage missing: ${token}`);

  assert(shells.includes("Platform.OS === 'web' ? ({ 'aria-selected': active } as any) : {}"),
    'MP-IH7 Bottom Nav must emit explicit web aria-selected.');
  for (const token of [
    'function webTabSelectedProps(selected: boolean)',
    "{ 'aria-selected': selected }",
    '{...webTabSelectedProps(selected)}',
    "{...(accessibilityRole === 'tab' ? webTabSelectedProps(selected) : {})}",
    '{...webTabSelectedProps(customSelected || calendarActive)}',
  ]) assert(controls.includes(token), `MP-IH7 shared web tab selected-state contract missing: ${token}`);
  for (const token of [
    'emits explicit web aria-selected for the authenticated Bottom Nav',
    'emits explicit web aria-selected from every shared tab/segmented path',
  ]) assert(webTabSemanticsTest.includes(token), `MP-IH7 web tab semantics regression coverage missing: ${token}`);

  for (const token of [
    "accessibilityRole={state === 'error' ? 'alert' : undefined}",
    "accessibilityLiveRegion={state === 'error' ? 'polite' : 'none'}",
  ]) assert(feedback.includes(token), `MP-IH6 application error announcement missing: ${token}`);

  for (const token of [
    'makes ModalComposerShell consume the shared modal accessibility scope',
    'routes Search initial focus through ModalComposerShell instead of local autoFocus',
    'connects FormControl errors to inputs',
    'owns roving tab keyboard semantics in the shared control layer',
  ]) assert(modalA11yArchitectureTest.includes(token), `MP-IH6 architecture regression coverage missing: ${token}`);

  for (const token of [
    'MP-IH6',
    'Web focus scope and trap',
    'Trigger focus restoration',
    'Background isolation',
    'FormControl error semantics',
    'Shared tab and segmented-control keyboard behavior',
    'Reduced motion',
    'Runtime/browser/device evidence remains Pending',
  ]) assert(modalAccessibilityDoc.includes(token), `MP-IH6 modal/accessibility documentation missing: ${token}`);

  // MP-IH0: interaction failure/evidence matrix is explicit before behavior changes.
  for (const token of [
    "id: 'barcode-focus-before-typing'",
    "id: 'portrait-to-landscape-baseline-reset'",
    "id: 'landscape-to-portrait-baseline-reset'",
    "id: 'window-or-split-screen-resize-without-keyboard'",
    "id: 'visual-viewport-keyboard-open-close'",
    "id: 'keyboard-open-during-orientation-change'",
    "currentStatus: 'source-hardened'",
    'visible immediately before the first character is typed',
    'No keyboard inset is inferred solely from the orientation change',
  ]) assert(hardeningScenarios.includes(token), `MP-IH0 interaction evidence scenario missing: ${token}`);

  // The Preview boundary now owns platform isolation. Production src/platform/** is temporary debt, not target architecture.
  for (const token of [
    'ts.createSourceFile',
    'DISALLOWED_REPOSITORY_ROOTS',
    "'src/components'",
    "'src/features'",
    "'src/platform'",
    "'src/runtime'",
    "'src/stores'",
    "'src/domain'",
    "'src/core'",
    'TEMPORARY_DEBT',
    'SHARED_STATIC_ASSET_MANIFEST',
    "specifier === 'expo-router'",
  ]) assert(boundaryValidator.includes(token), `Modernization isolation boundary contract missing: ${token}`);

  for (const token of [
    'MP-IH0',
    '8 temporary exact debt edges',
    '26 shared static assets',
    'App-host dependencies',
    'Production code is not modified by MP-IH0',
    'src/modernization-preview/platform/**',
    'src/modernization-preview/interaction/**',
  ]) assert(isolationDoc.includes(token), `MP-IH0 isolation/evidence documentation missing: ${token}`);

  for (const token of [
    'MP-IH7',
    'e38249cbb3755c63602205d9ad6ecb2379a15841',
    '70446a59a324049254c9973174827daae9c6cd92',
    'dpl_8JGUbFsfcjmfPYUpPXYVShEPBJ8a',
    'dpl_4vfVrYanvZPs1jDrgSUP9qt7udtR',
    'HTTP 200',
    '141.0.7390.78',
    'zero console warnings/errors',
    'Authenticated Preview interaction matrix',
    'Pending',
    'installed PWA',
    'iOS native',
    'Android native',
  ]) assert(runtimeValidationDoc.includes(token), `MP-IH7 runtime evidence documentation missing: ${token}`);

  // Matrix documentation must distinguish source hardening from runtime/device evidence.
  for (const token of [
    'Desktop web',
    'Mobile web / installed PWA',
    'iOS',
    'Android',
    'Source hardening',
    'Runtime evidence',
    'Pending',
    'Source validation does not establish runtime/device acceptance',
  ]) assert(matrixDoc.includes(token), `M6 hardening matrix documentation missing: ${token}`);
}

// Phase 5: verify consumer migration, not merely the existence of new tokens.
// Existing screens may compose unique content, but may not redeclare a local design system.
const previewScreenDirectory = path.join(root, 'src/modernization-preview/screens');
const previewScreens = fs.readdirSync(previewScreenDirectory).filter((name) => name.endsWith('.tsx'));
assert(previewScreens.length === 8, 'Phase 5 expects the eight canonical Preview screen compositions.');
for (const screen of previewScreens) {
  const source = read(`src/modernization-preview/screens/${screen}`);
  assert(!source.includes('StyleSheet.create(') && !/fontSize:\s*\d/.test(source),
    `Phase 5 screen must consume shared presentation instead of defining private styles: ${screen}`);
}
const previewTypographySource = read('src/modernization-preview/foundation/tokens.ts');
for (const role of [
  'micro', 'fine', 'small', 'caption', 'context', 'control',
  'helper', 'detail', 'ringValue', 'section', 'itemTitle', 'metricValue',
  'metricValueWide', 'scoreValue', 'display',
]) assert(previewTypographySource.includes(`  ${role}: { fontSize:`),
  `Phase 5 canonical dense typography contract is missing: ${role}`);
for (const name of [
  'Analytics', 'Auth', 'Onboarding', 'ProfileMorePremium', 'Simulator', 'AppPatterns',
  'DomainRows', 'Expandable', 'Records', 'Shells', 'Controls',
  'VoiceCaptureComposer', 'CameraCaptureShell',
]) {
  const source = read(`src/modernization-preview/components/${name}.tsx`);
  assert(source.includes('previewTextPresets.') && !/fontSize:\s*\d/.test(source),
    `Phase 5 shared consumer still owns a numeric font size or lacks the canonical style preset: ${name}`);
}
const previewChartSource = read('src/modernization-preview/charts/TrendChartShell.tsx');
assert(previewChartSource.includes('previewTextPresets.') && !/fontSize:\s*\d/.test(previewChartSource),
  'Phase 5 chart text must use the canonical typography presets.');
const previewPatternSource = read('src/modernization-preview/components/AppPatterns.tsx');
const previewFoodOverlaySource = read('src/modernization-preview/components/PreviewFoodOverlays.tsx');
const previewHistoryOverlaySource = read('src/modernization-preview/components/PreviewHistoryOverlays.tsx');
const previewAuthSource = read('src/modernization-preview/components/Auth.tsx');
assert(previewPatternSource.includes('export function PhotoEditBadge()'),
  'Phase 5 photo-edit decoration must belong to a shared owner.');
for (const source of [previewFoodOverlaySource, previewHistoryOverlaySource]) {
  assert(source.includes('<PhotoEditBadge />')
    && source.includes('style={previewModalPresentation.nutritionSummary}')
    && !source.includes('styles.photoBadge')
    && !source.includes('styles.modalNutritionSummary'),
    'Phase 5 Food/History overlays must consume shared photo badge and modal nutrition spacing.');
}
assert(previewAuthSource.includes('backgroundColor: theme.accent.surface')
  && !previewAuthSource.includes('#E9F7F1'),
  'Phase 5 login decoration must follow Light/Dark semantic surfaces.');
assert(read('src/modernization-preview/components/PreviewTextInput.tsx').includes('fontSize: 16'),
  'Keep the platform-specific 16px web input floor to prevent Safari focus zoom.');

if (failures.length) {
  console.error('Modernization cross-platform hardening validation failed:');
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log('Modernization cross-platform source hardening matrix passed.');
console.log('Covered source targets: desktop web, mobile web/installed PWA, iOS, Android.');
console.log('MP-IH7 preserves explicit web tab selected-state semantics and records executed runtime evidence.');
console.log('Authenticated browser, installed-PWA, iOS and Android evidence remain separate acceptance gates.');
