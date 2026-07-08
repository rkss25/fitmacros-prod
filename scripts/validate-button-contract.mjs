import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const SRC_DIR = join(ROOT, 'src');
const LEGACY_BUTTON_VARIANTS = new Set(['publicPrimary', 'publicSecondary', 'compactUtility', 'ghost']);
const LEGACY_BUTTON_SIZES = new Set(['md', 'compact']);
const LEGACY_ICON_VARIANTS = new Set(['subtle', 'round']);
const INVALID_ICON_SURFACES = new Set(['subtle']);
const ALLOWED_EXTENSIONS = new Set(['.jsx', '.css']);
const SHARED_BUTTON_PRIMITIVE_FILES = new Set([
  'src/components/ui/Button.jsx',
  'src/components/ui/IconButton.jsx',
  'src/components/ui/TapFeedbackButton.jsx',
]);

const TAP_FEEDBACK_BUTTON_ALLOWED_FILES = new Set([
  'src/components/layout/BottomNav.jsx',
  'src/components/ui/RangeQuickFilterBar.jsx',
  'src/components/ui/SearchFilterQuickAddHeader.jsx',
  'src/features/more/MoreOverlay.jsx',
]);

const failures = [];

for (const file of walk(SRC_DIR)) {
  if (!ALLOWED_EXTENSIONS.has(extensionOf(file))) continue;
  if (/\.test\.[jt]sx?$/.test(file)) continue;

  const source = readFileSync(file, 'utf8');
  const rel = relative(ROOT, file);

  validateRawButtons({ source, rel });

  validateTags({ source, rel, component: 'Button', checks: [
    {
      prop: 'variant',
      invalidValues: LEGACY_BUTTON_VARIANTS,
      message: 'Use Button variant plain, secondary, bordered, primary, or premium instead of legacy aliases.',
    },
    {
      prop: 'size',
      invalidValues: LEGACY_BUTTON_SIZES,
      message: 'Use Button size small, normal, medium, large, or toast instead of legacy size aliases.',
    },
  ] });

  validateTags({ source, rel, component: 'IconButton', checks: [
    {
      prop: 'variant',
      invalidValues: LEGACY_ICON_VARIANTS,
      message: 'Use IconButton variant plain, secondary, bordered, or primary instead of legacy aliases.',
    },
    {
      prop: 'surface',
      invalidValues: INVALID_ICON_SURFACES,
      message: 'IconButton surface only supports none, hover, or always. Prefer the shared variant contract.',
    },
  ] });

  validateIconButtonShapeOverrides({ source, rel });
  validateActionMenuUsage({ source, rel });
  validateTapFeedbackScope({ source, rel });
}


validateCssContract();

if (failures.length) {
  console.error('Button contract validation failed:');
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log('Button contract validation passed.');


function validateRawButtons({ source, rel }) {
  if (SHARED_BUTTON_PRIMITIVE_FILES.has(rel)) {
    return;
  }

  const rawButtonPattern = /<button\b/g;
  const rawMatches = [...source.matchAll(rawButtonPattern)];
  for (const match of rawMatches) {
    const line = source.slice(0, match.index).split('\n').length;
    failures.push(`${rel}:${line} uses a raw <button>. Use Button, IconButton, or TapFeedbackButton so shared button semantics stay centralized.`);
  }
}

function validateCssContract() {
  const buttonCssPath = join(ROOT, 'src/components/ui/Button.module.css');
  const iconButtonCssPath = join(ROOT, 'src/components/ui/IconButton.module.css');
  const globalsCssPath = join(ROOT, 'src/styles/globals.css');
  const tapFeedbackCssPath = join(ROOT, 'src/components/ui/tapFeedback.module.css');
  const spinnerCssPath = join(ROOT, 'src/components/ui/Spinner.module.css');
  const tokenCss = readFileSync(join(ROOT, 'src/styles/tokens.css'), 'utf8');
  const buttonCss = readFileSync(buttonCssPath, 'utf8');
  const iconButtonCss = readFileSync(iconButtonCssPath, 'utf8');
  const globalsCss = readFileSync(globalsCssPath, 'utf8');
  const tapFeedbackCss = readFileSync(tapFeedbackCssPath, 'utf8');
  const spinnerCss = readFileSync(spinnerCssPath, 'utf8');

  const plainHoveredBlock = readCssBlock(buttonCss, '.plainHovered');
  const plainPressedBlock = readCssBlock(buttonCss, '.plainPressed');
  if (!/background:\s*var\(--button-background\)\s*;/.test(plainHoveredBlock) || !/background:\s*var\(--button-background\)\s*;/.test(plainPressedBlock)) {
    failures.push('src/components/ui/Button.module.css plain hover/press highlights must come from the shared --button-background semantic.');
  }

  const borderedButtonBlock = readCssBlock(buttonCss, '.bordered');
  if (!/border-color:\s*transparent\s*;/.test(borderedButtonBlock)) {
    failures.push('src/components/ui/Button.module.css .bordered must keep its default border transparent; bordered should show surface at rest and accent border only on interaction.');
  }

  const accentInteractiveBlock = readCssBlock(buttonCss, '.accentInteractiveBorder');
  if (!/border-color:\s*transparent\s*;/.test(accentInteractiveBlock)) {
    failures.push('src/components/ui/Button.module.css .accentInteractiveBorder must keep its default border transparent; accent border should appear only on interaction/focus.');
  }

  if (!/--icon-button-surface-background-resolved:/.test(iconButtonCss) || !/button\[data-variant='plain'\],[\s\S]*button\[data-variant='secondary'\],[\s\S]*button\[data-variant='bordered'\][\s\S]*background:\s*var\(--icon-button-surface-background-resolved\)/.test(iconButtonCss)) {
    failures.push('src/components/ui/IconButton.module.css must keep the simplified non-primary IconButton variants on the shared background surface.');
  }

  if (!/--icon-button-radius:\s*999px\s*;/.test(iconButtonCss) || !/border-radius:\s*var\(--icon-button-radius\)\s*!important\s*;/.test(iconButtonCss)) {
    failures.push('src/components/ui/IconButton.module.css must hard-own circular IconButton shape with a 999px radius; callers must not create rounded-square IconButtons.');
  }


  const borderedHoveredBlock = readCssBlock(buttonCss, '.borderedHovered');
  const borderedPressedBlock = readCssBlock(buttonCss, '.borderedPressed');
  if (!/background:\s*var\(--main-background\)\s*;/.test(borderedHoveredBlock)) {
    failures.push('src/components/ui/Button.module.css .borderedHovered must keep the same background as bordered; only the border/accent line should change.');
  }
  if (!/background:\s*var\(--main-background\)\s*;/.test(borderedPressedBlock)) {
    failures.push('src/components/ui/Button.module.css .borderedPressed must keep the same background as bordered; only the border/accent line should change.');
  }

  if (/color-mix\(in srgb, var\(--icon-button-interaction-border\)/.test(iconButtonCss) || /inset 0 0 0 1px var\(--icon-button-highlight-color\)/.test(iconButtonCss)) {
    failures.push('src/components/ui/IconButton.module.css must not use accent-border interaction styling; IconButton active/hover feedback should come from background, color, and shared tap motion.');
  }

  if (/color:\s*var\(--icon-button-highlight-color\)/.test(iconButtonCss)) {
    failures.push('src/components/ui/IconButton.module.css must not replace removed accent borders with accent-colored icon-only highlight states.');
  }

  if (/button:not\(:disabled\):active/.test(globalsCss)) {
    failures.push('src/styles/globals.css must not reintroduce a global pressed transform for buttons; shared tap feedback owns button press motion.');
  }

  if (/fitmacros-spinner-rotate/.test(globalsCss)) {
    failures.push('src/styles/globals.css must not keep the old global Lucide spinner keyframes; use the shared Spinner component.');
  }

  const requiredPhaseOneMotionTokens = [
    '--motion-duration-micro-interaction: var(--motion-duration-fast);',
    '--motion-duration-control-reaction: var(--motion-duration-deliberate);',
    '--motion-duration-disclosure-enter: var(--motion-duration-deliberate);',
    '--motion-duration-disclosure-exit: var(--motion-duration-standard);',
    '--motion-duration-connected-menu-enter: 240ms;',
    '--motion-duration-connected-menu-exit: var(--motion-duration-standard);',
    '--motion-duration-filter-selection: 220ms;',
    '--motion-duration-bottom-nav-selection: 240ms;',
    '--motion-scale-tap-feedback: 1.06;',
    '--motion-scale-tap-feedback-release: 1;',
    '--motion-scale-control-press: var(--motion-scale-tap-feedback);',
    '--motion-scale-icon-tap-feedback: 1.14;',
    '--motion-scale-connected-trigger: 1.035;',
    '--motion-scale-connected-menu-start: 0.92;',
    '--motion-scale-connected-menu-overshoot: 1.018;',
    '--motion-scale-disclosure-content: 0.99;',
    '--motion-scale-filter-selection: 0.985;',
    '--motion-scale-bottom-nav-active: 1.035;',
    '--motion-easing-control: var(--motion-easing-soft);',
    '--motion-easing-disclosure: var(--motion-easing-soft);',
    '--motion-easing-filter-selection: var(--motion-easing-soft);',
    '--motion-easing-bottom-nav-selection: var(--motion-easing-spring-soft);',
    '--motion-easing-spring-soft: cubic-bezier(0.34, 1.56, 0.64, 1);',
  ];

  for (const token of requiredPhaseOneMotionTokens) {
    if (!tokenCss.includes(token)) {
      failures.push(`src/styles/tokens.css must keep the phase-one shared motion token: ${token}`);
    }
  }

  if (/fmTapFeedbackPress/.test(tapFeedbackCss) || !/prefers-reduced-motion:\s*reduce/.test(tapFeedbackCss)) {
    failures.push('src/components/ui/tapFeedback.module.css must keep tap feedback as a held active scale transition with a reduced-motion guardrail, not a separate pulse keyframe.');
  }

  if (!/--tap-feedback-duration:\s*var\(--motion-duration-tap-feedback, 320ms\)\s*;/.test(tapFeedbackCss) || !/--tap-feedback-scale-press:\s*var\(--motion-scale-control-press,\s*var\(--motion-scale-tap-feedback, 1\.06\)\)\s*;/.test(tapFeedbackCss) || !/--tap-feedback-scale-release:\s*var\(--motion-scale-tap-feedback-release, 1\)\s*;/.test(tapFeedbackCss) || !/\[data-pressed='true'\]:not\(\[data-no-press='true'\]\)/.test(tapFeedbackCss) || !/var\(--tap-feedback-scale-release\)/.test(tapFeedbackCss)) {
    failures.push('src/components/ui/tapFeedback.module.css must keep tap feedback holds scale while active for shared controls.');
  }



  const disclosureSource = readFileSync(join(ROOT, 'src/components/ui/DisclosureMotion.jsx'), 'utf8');
  const disclosureCss = readFileSync(join(ROOT, 'src/components/ui/DisclosureMotion.module.css'), 'utf8');
  const disclosureHookSource = readFileSync(join(ROOT, 'src/components/ui/useDisclosurePresence.js'), 'utf8');
  if (!/data-disclosure-motion="true"/.test(disclosureSource) || !/useDisclosurePresence/.test(disclosureSource)) {
    failures.push('src/components/ui/DisclosureMotion.jsx must keep the shared disclosure motion primitive instead of screen-owned expand/collapse wrappers.');
  }
  if (!/grid-template-rows/.test(disclosureCss) || !/motion-duration-disclosure-enter/.test(disclosureCss) || !/motion-duration-disclosure-exit/.test(disclosureCss) || !/motion-distance-disclosure/.test(disclosureCss) || !/prefers-reduced-motion:\s*reduce/.test(disclosureCss)) {
    failures.push('src/components/ui/DisclosureMotion.module.css must keep token-driven grid-row disclosure motion with reduced-motion support.');
  }
  if (!/motionState/.test(disclosureHookSource) || !/shouldRender/.test(disclosureHookSource) || !/requestAnimationFrame/.test(disclosureHookSource)) {
    failures.push('src/components/ui/useDisclosurePresence.js must keep close-presence state so disclosure content can animate out safely.');
  }

  const tapFeedbackHookSource = readFileSync(join(ROOT, 'src/lib/hooks/useTapFeedback.js'), 'utf8');
  if (!/DEFAULT_TAP_FEEDBACK_MS = 320/.test(tapFeedbackHookSource)) {
    failures.push('src/lib/hooks/useTapFeedback.js must keep the shared tap feedback duration aligned with --motion-duration-tap-feedback.');
  }

  const buttonSource = readFileSync(join(ROOT, 'src/components/ui/Button.jsx'), 'utf8');
  if (!/disabled:\s*disabled \|\| noPressEffect/.test(buttonSource) || !/showPressedState = !noPressEffect && pressed/.test(buttonSource) || !/onPointerDown: handlePointerDown/.test(buttonSource) || !/isPrimaryPointerPress\(event\)/.test(buttonSource) || !/isKeyboardPress\(event\)/.test(buttonSource)) {
    failures.push('src/components/ui/Button.jsx noPressEffect must suppress pressed styling and tap-scale feedback while shared Button feedback starts on pointerdown/keyboard press for immediate reactions.');
  }

  const iconButtonSource = readFileSync(join(ROOT, 'src/components/ui/IconButton.jsx'), 'utf8');
  if (!/disabled:\s*disabled \|\| noPressEffect/.test(iconButtonSource) || !/showPressedState = !disabled && !noPressEffect && pressed/.test(iconButtonSource) || !/onPointerDown: handlePointerDown/.test(iconButtonSource) || !/isPrimaryPointerPress\(event\)/.test(iconButtonSource) || !/isKeyboardPress\(event\)/.test(iconButtonSource)) {
    failures.push('src/components/ui/IconButton.jsx noPressEffect must suppress pressed styling and tap-scale feedback while shared IconButton feedback starts on pointerdown/keyboard press for immediate reactions.');
  }

  if (!/--tap-feedback-scale-press:\s*var\(--motion-scale-icon-tap-feedback, 1\.14\)\s*;/.test(iconButtonCss) || !/--tap-feedback-duration:\s*var\(--motion-duration-tap-feedback, 320ms\)\s*;/.test(iconButtonCss)) {
    failures.push('src/components/ui/IconButton.module.css must keep bold but smooth IconButton-specific tap expansion feedback so compact icon actions feel alive.');
  }
  if (/--icon-button-connected-active-icon-scale/.test(iconButtonCss) || /data-connected-menu-trigger='true'\]\[data-connected-menu-open='true'\] \.activeIconWrap/.test(iconButtonCss)) {
    failures.push('src/components/ui/IconButton.module.css must not reintroduce old connected-menu active-icon overrides; menu icons use the shared active icon transform path.');
  }

  const asyncIconActionSource = readFileSync(join(ROOT, 'src/components/ui/AsyncIconActionButton.jsx'), 'utf8');
  if (/feedbackKey=/.test(asyncIconActionSource)) {
    failures.push('src/components/ui/AsyncIconActionButton.jsx must not trigger a second tap animation on success/error final transitions; feedback should happen at the initial tap only.');
  }

  const tapFeedbackButtonSource = readFileSync(join(ROOT, 'src/components/ui/TapFeedbackButton.jsx'), 'utf8');
  if (!/enableTapFeedback = true/.test(tapFeedbackButtonSource) || !/noPressEffect = false/.test(tapFeedbackButtonSource) || !/feedbackEnabled = enableTapFeedback && !noPressEffect/.test(tapFeedbackButtonSource)) {
    failures.push('src/components/ui/TapFeedbackButton.jsx must keep shared row/control tap feedback on by default while preserving enableTapFeedback/noPressEffect escape hatches for anchored or deliberately static controls.');
  }

  const moreOverlayCss = readFileSync(join(ROOT, 'src/features/more/MoreOverlay.module.css'), 'utf8');
  const moreBackdropBlock = readCssBlock(moreOverlayCss, '.backdrop');
  if (!/background:\s*transparent\s*;/.test(moreBackdropBlock) || !/backdrop-filter:\s*none\s*;/.test(moreBackdropBlock) || !/-webkit-backdrop-filter:\s*none\s*;/.test(moreBackdropBlock)) {
    failures.push('src/features/more/MoreOverlay.module.css .backdrop must stay visually neutral: no darkening and no blur.');
  }
  if (!/--more-overlay-bottom-gap:\s*calc\(var\(--bottom-nav-total-height, 78px\) \+ 12px\)\s*;/.test(moreOverlayCss)) {
    failures.push('src/features/more/MoreOverlay.module.css must keep the More menu above the bottom nav with margin when the list is long.');
  }
  const morePanelBlock = readCssBlock(moreOverlayCss, '.panel');
  if (!/box-shadow:\s*none\s*;/.test(morePanelBlock)) {
    failures.push('src/features/more/MoreOverlay.module.css .panel must remain shadowless so the More menu surface matches the authenticated shell language.');
  }
  const menuGeometrySource = readFileSync(join(ROOT, 'src/components/ui/menuPanelGeometry.js'), 'utf8');
  if (!/MENU_PANEL_TRIGGER_GAP_PX\s*=\s*12/.test(menuGeometrySource)) {
    failures.push('src/components/ui/menuPanelGeometry.js must keep the shared 12px trigger-to-panel gap so menu spacing is consistent.');
  }

  const sharedMenuMotionCss = readFileSync(join(ROOT, 'src/components/ui/menuPanelMotion.css'), 'utf8');
  const sharedMenuMotionSource = readFileSync(join(ROOT, 'src/components/ui/menuPanelMotion.js'), 'utf8');
  const connectedMenuSource = readFileSync(join(ROOT, 'src/components/ui/ConnectedMenu.jsx'), 'utf8');
  const connectedMenuCss = readFileSync(join(ROOT, 'src/components/ui/ConnectedMenu.module.css'), 'utf8');
  if (!/fmSharedMenuPanelEnter/.test(sharedMenuMotionCss) || !/var\(--motion-duration-panel-enter/.test(sharedMenuMotionCss) || !/var\(--motion-duration-panel-exit/.test(sharedMenuMotionCss) || !/var\(--motion-easing-standard\)/.test(sharedMenuMotionCss) || !/100%[\s\S]*transform:\s*var\(--fm-menu-panel-transform-prefix\)/.test(sharedMenuMotionCss) || /scaleY\(var\(--fm-menu-panel-start-scale\)\)/.test(sharedMenuMotionCss) || !/fmSharedMenuPanelExit/.test(sharedMenuMotionCss) || !/prefers-reduced-motion:\s*reduce/.test(sharedMenuMotionCss) || !/getMenuPanelMotionClassName/.test(sharedMenuMotionSource)) {
    failures.push('src/components/ui/menuPanelMotion must keep the restrained shared panel open/close motion: token-driven timing, shared easing, reduced-motion guardrail, and no menu-position scale/slide drift.');
  }

  if (/fm-menu-panel-bounce-scale|fm-menu-panel-settle-scale|540ms/.test(sharedMenuMotionCss)) {
    failures.push('src/components/ui/menuPanelMotion must not reintroduce the old long bounce/settle menu animation.');
  }

  const moreOverlaySource = readFileSync(join(ROOT, 'src/features/more/MoreOverlay.jsx'), 'utf8');
  if (/useMenuPresence/.test(moreOverlaySource) || /getMenuPanelMotionClassName/.test(moreOverlaySource)) {
    failures.push('src/features/more/MoreOverlay must not use menu panel presence/motion; the More panel should mount at its measured position with no settle movement.');
  }
  const topNavSource = readFileSync(join(ROOT, 'src/components/layout/TopNav.jsx'), 'utf8');
  if (!/getConnectedMenuTriggerProps/.test(topNavSource) || !/CONNECTED_MENU_VARIANTS\.more/.test(topNavSource) || !/data-more-overlay-trigger="true"/.test(topNavSource) || !/activeIconWrap/.test(iconButtonCss)) {
    failures.push('src/components/layout/TopNav.jsx and src/components/ui/IconButton.module.css must keep the More trigger on the shared ConnectedMenu variant contract while preserving one shared active icon box.');
  }

  if (/\.button\[data-variant='plain'\]\[data-active='true'\]/.test(iconButtonCss)) {
    failures.push('src/components/ui/IconButton.module.css must not define a separate plain IconButton active visual state; hover, focus, and pressed own active feedback.');
  }

  const menuTriggerConnectedGuards = [
    ['src/components/ui/ActionMenu.jsx', /activeIcon = appIcons\.actions\.close[\s\S]*getConnectedMenuTriggerProps[\s\S]*activeIcon,/],
    ['src/components/ui/SearchFilterQuickAddHeader.jsx', /\.\.\.triggerProps[\s\S]*icon=\{PlusIcon\}/],
  ];

  for (const [relativePath, pattern] of menuTriggerConnectedGuards) {
    const source = readFileSync(join(ROOT, relativePath), 'utf8');
    if (!pattern.test(source)) {
      failures.push(`${relativePath} menu trigger must use the shared ConnectedMenu trigger contract so menu active icon behavior stays centralized.`);
    }
  }

  const searchHeaderSource = readFileSync(join(ROOT, 'src/components/ui/SearchFilterQuickAddHeader.jsx'), 'utf8');
  if (!/const PlusIcon = appIcons\.actions\.add;/.test(searchHeaderSource) || !/renderTrigger=/.test(searchHeaderSource) || !/icon=\{PlusIcon\}/.test(searchHeaderSource) || !/variant="primary"/.test(searchHeaderSource)) {
    failures.push('src/components/ui/SearchFilterQuickAddHeader.jsx Quick Add menu trigger must render the actual shared Plus IconButton primary contract, not only the fallback path.');
  }

  const searchHeaderCss = readFileSync(join(ROOT, 'src/components/ui/SearchFilterQuickAddHeader.module.css'), 'utf8');
  const quickAddButtonBlock = readCssBlock(searchHeaderCss, '.quickAddMenuButton.quickAddMenuButton');
  if (/border-radius\s*:/.test(quickAddButtonBlock) || /width\s*:\s*46px/.test(quickAddButtonBlock) || /height\s*:\s*46px/.test(quickAddButtonBlock)) {
    failures.push('src/components/ui/SearchFilterQuickAddHeader.module.css must not override Quick Add IconButton shape with width/height/border-radius; set --icon-button-size only so shared IconButton stays circular.');
  }


  const adminScreenSource = readFileSync(join(ROOT, 'src/features/admin/AdminScreen.jsx'), 'utf8');
  if (!/variant=\{selected \? 'primary' : 'secondary'\}/.test(adminScreenSource)) {
    failures.push('src/features/admin/AdminScreen.jsx Plan Simulator selected buttons must use primary and unselected options must use secondary.');
  }
  if (!/<Button type="button" variant="secondary" size="small" onClick=\{handleDryRunServerJob\}/.test(adminScreenSource)) {
    failures.push('src/features/admin/AdminScreen.jsx Server Jobs Dry Run must use Button variant="secondary".');
  }
  if (!/<Button type="button" variant="primary" size="small" onClick=\{handleRunServerJob\}/.test(adminScreenSource)) {
    failures.push('src/features/admin/AdminScreen.jsx Server Jobs Run Job must use Button variant="primary".');
  }

  const compactClearSource = readFileSync(join(ROOT, 'src/components/ui/CompactClearButton.jsx'), 'utf8');
  if (!/variant="bordered"/.test(compactClearSource)) {
    failures.push('src/components/ui/CompactClearButton.jsx must use IconButton variant="bordered" so search/input X controls follow the shared circular surface contract.');
  }

  const composerActionBarSource = readFileSync(join(ROOT, 'src/components/ui/ComposerActionBar.jsx'), 'utf8');
  if (!/variant="bordered"[\s\S]*className=\{styles\.cancelButton\}/.test(composerActionBarSource)) {
    failures.push('src/components/ui/ComposerActionBar.jsx cancel/X action must use IconButton variant="bordered"; composer confirm remains primary.');
  }

  if (!/fmSharedSpinnerSpin/.test(spinnerCss) || !/data-spinner-tone='onMedia'/.test(spinnerCss)) {
    failures.push('src/components/ui/Spinner.module.css must keep the shared spinner animation and on-media scanner/camera tone.');
  }
  if (!/prefers-reduced-motion:\s*reduce/.test(spinnerCss) || !/animation:\s*none\s*;/.test(spinnerCss)) {
    failures.push('src/components/ui/Spinner.module.css must disable spinner rotation for reduced-motion users instead of only slowing it down.');
  }

  const actionMenuSource = readFileSync(join(ROOT, 'src/components/ui/ActionMenu.jsx'), 'utf8');
  if (/noPressEffect:\s*true/.test(actionMenuSource)) {
    failures.push('src/components/ui/ActionMenu connected trigger props must not set noPressEffect true; menu triggers need visible press/open motion.');
  }
  const actionMenuCss = readFileSync(join(ROOT, 'src/components/ui/ActionMenu.module.css'), 'utf8');
  const rangeQuickFilterCss = readFileSync(join(ROOT, 'src/components/ui/RangeQuickFilterBar.module.css'), 'utf8');
  if (!/CONNECTED_MENU_ACTION_PANEL_WIDTH_PX = 196/.test(connectedMenuSource) || !/const ACTION_MENU_PANEL_WIDTH = CONNECTED_MENU_ACTION_PANEL_WIDTH_PX;/.test(actionMenuSource)) {
    failures.push('src/components/ui/ConnectedMenu.jsx and src/components/ui/ActionMenu.jsx must keep the shared fixed action menu width based on the Quick Add menu width.');
  }
  if (!/width:\s*var\(--action-menu-panel-width, 196px\);/.test(actionMenuCss)) {
    failures.push('src/components/ui/ActionMenu.module.css must keep the fixed 196px action menu width fallback.');
  }
  if (!/useMenuPresence/.test(actionMenuSource) || !/motion === 'none' \? 0 : undefined/.test(actionMenuSource) || !/panelReady/.test(actionMenuSource) || !/getMenuPanelMotionClassName/.test(actionMenuSource) || !/getConnectedMenuPanelClassName/.test(actionMenuSource) || !/getConnectedMenuPanelStyle/.test(actionMenuSource) || !/originY/.test(actionMenuSource) || !/getConnectedMenuTriggerProps/.test(actionMenuSource)) {
    failures.push('src/components/ui/ActionMenu must consume the shared ConnectedMenu action variant with measured transform origin, optional no-motion filter panels, and open trigger state.');
  }
  if (!/role="menuitem"[\s\S]*?noPressEffect/.test(actionMenuSource)) {
    failures.push('src/components/ui/ActionMenu rows must use noPressEffect so menu items do not physically tap-scale like IconButtons.');
  }
  if (!/\.item:active:not\(:disabled\):not\(\.itemDisabled\)/.test(actionMenuCss)) {
    failures.push('src/components/ui/ActionMenu.module.css must keep subtle active background feedback for menu rows after tap-scale feedback is removed.');
  }
  if (!/\.lockedIcon[\s\S]*color:\s*var\(--premium\)\s*;/.test(rangeQuickFilterCss)) {
    failures.push('src/components/ui/RangeQuickFilterBar.module.css premium locks must use --premium instead of inheriting selected range text color.');
  }


  if (!/CONNECTED_MENU_VARIANTS/.test(connectedMenuSource) || !/action: 'action'/.test(connectedMenuSource) || !/more: 'more'/.test(connectedMenuSource) || !/CONNECTED_MENU_ACTIVE_VARIANTS/.test(connectedMenuSource) || !/primary: 'primary'/.test(connectedMenuSource) || !/secondary: 'secondary'/.test(connectedMenuSource) || !/getConnectedMenuPanelClassName/.test(connectedMenuSource) || !/getConnectedMenuPanelAttributes/.test(connectedMenuSource) || !/getConnectedMenuPanelStyle/.test(connectedMenuSource)) {
    failures.push('src/components/ui/ConnectedMenu must own the shared action/more size variants, primary/secondary active icon variants, trigger props, and panel style helpers.');
  }
  if (/connectedPanel::before/.test(moreOverlayCss) || /\.panel\[data-connected-menu='true'\]::before/.test(actionMenuCss) || /\.panel::before/.test(connectedMenuCss) || /--connected-menu-cap-left/.test(connectedMenuCss)) {
    failures.push('ActionMenu and More must not fake connected bodies through bridge/cap/notch CSS; menus should open as detached anchored panels until the real connected-shape design is rebuilt.');
  }

  const bottomComposerSource = readFileSync(join(ROOT, 'src/components/ui/BottomComposer.jsx'), 'utf8');
  const bottomComposerCss = readFileSync(join(ROOT, 'src/components/ui/BottomComposer.module.css'), 'utf8');
  const customRangeSource = readFileSync(join(ROOT, 'src/components/ui/CustomRangeModal.jsx'), 'utf8');
  if (!/useMenuPresence\(open, COMPOSER_EXIT_MS\)/.test(bottomComposerSource) || !/styles\.sheetMotion/.test(bottomComposerSource) || /getMenuPanelMotionClassName/.test(bottomComposerSource)) {
    failures.push('src/components/ui/BottomComposer must use its shared composer-shell motion contract with close presence, not the menu-panel animation helper.');
  }
  if (!/composerSheetEnter/.test(bottomComposerCss) || !/composerSheetExit/.test(bottomComposerCss) || !/motion-duration-composer-enter/.test(bottomComposerCss) || !/prefers-reduced-motion/.test(bottomComposerCss)) {
    failures.push('src/components/ui/BottomComposer.module.css must keep restrained token-driven composer shell motion and a real reduced-motion fallback.');
  }
  if (!/getMenuPanelMotionClassName/.test(customRangeSource) || !/useMenuPresence/.test(customRangeSource)) {
    failures.push('src/components/ui/CustomRangeModal must use the shared open/close panel motion primitive.');
  }

  const toastNoticeSource = readFileSync(join(ROOT, 'src/components/ui/ToastNotice.jsx'), 'utf8');
  const toastNoticeCss = readFileSync(join(ROOT, 'src/components/ui/ToastNotice.module.css'), 'utf8');
  const appIconsSource = readFileSync(join(ROOT, 'src/components/ui/appIcons.js'), 'utf8');
  if (!/CircleAlert/.test(appIconsSource) || !/error:\s*CircleAlert/.test(appIconsSource)) {
    failures.push('src/components/ui/appIcons.js feedback.error must use Lucide CircleAlert.');
  }
  if (!/feedback\.error size=\{17\} strokeWidth=\{3\}/.test(toastNoticeSource)) {
    failures.push('src/components/ui/ToastNotice.jsx error toast icon must stay larger and thicker for visibility.');
  }
  const toastErrorBlock = readCssBlock(toastNoticeCss, '.error');
  if (!/--toast-icon-color:\s*var\(--color-feedback-error-neon-contrast, #fff\)\s*;/.test(toastErrorBlock)) {
    failures.push('src/components/ui/ToastNotice.module.css error toast icon must use white/error contrast inside the red accent chip.');
  }
}


function validateIconButtonShapeOverrides({ source, rel }) {
  if (!/\.module\.css$/.test(rel) || rel === 'src/components/ui/IconButton.module.css') {
    return;
  }

  if (/--icon-button-radius\s*:|--radius-icon-button\s*:/.test(source)) {
    failures.push(`${rel} must not override IconButton radius variables. IconButton shape is globally circular and owned by IconButton.module.css.`);
  }
}

function validateActionMenuUsage({ source, rel }) {
  const actionMenuPattern = /<ActionMenu\b[\s\S]*?>/g;
  for (const match of source.matchAll(actionMenuPattern)) {
    const tag = match[0];
    if (/\spanelWidth=/.test(tag)) {
      const line = source.slice(0, match.index).split('\n').length;
      failures.push(`${rel}:${line} <ActionMenu> must not set panelWidth. ActionMenu owns a fixed shared width.`);
    }
  }
}

function readCssBlock(source, selector) {
  const start = source.indexOf(`${selector} {`);
  if (start === -1) return '';
  const open = source.indexOf('{', start);
  const close = source.indexOf('}', open);
  return close === -1 ? '' : source.slice(open + 1, close);
}

function validateTags({ source, rel, component, checks }) {
  const tagPattern = new RegExp(`<${component}\\b[\\s\\S]*?>`, 'g');
  const matches = source.matchAll(tagPattern);

  for (const match of matches) {
    const tag = match[0];
    const line = source.slice(0, match.index).split('\n').length;

    for (const check of checks) {
      const literal = readLiteralProp(tag, check.prop);
      if (literal && check.invalidValues.has(literal)) {
        failures.push(`${rel}:${line} <${component}> ${check.prop}=\"${literal}\" is deprecated. ${check.message}`);
      }
    }
  }
}


function validateTapFeedbackScope({ source, rel }) {
  const tapFeedbackPattern = /<TapFeedbackButton\b[\s\S]*?>/g;
  for (const match of source.matchAll(tapFeedbackPattern)) {
    const tag = match[0];
    if (!/\senableTapFeedback\b/.test(tag)) {
      continue;
    }

    if (!TAP_FEEDBACK_BUTTON_ALLOWED_FILES.has(rel)) {
      const line = source.slice(0, match.index).split('\n').length;
      failures.push(`${rel}:${line} uses explicit TapFeedbackButton enableTapFeedback outside the approved scoped controls. Default TapFeedbackButton feedback is allowed; explicit overrides should stay in shared controls unless reviewed.`);
    }
  }
}

function readLiteralProp(tag, propName) {
  const pattern = new RegExp(`\\s${propName}=\"([^\"]+)\"`);
  return tag.match(pattern)?.[1] || '';
}

function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    const stat = statSync(path);
    if (stat.isDirectory()) {
      yield* walk(path);
    } else {
      yield path;
    }
  }
}

function extensionOf(file) {
  const index = file.lastIndexOf('.');
  return index === -1 ? '' : file.slice(index);
}
