import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const SRC_DIR = join(ROOT, 'src');
const LEGACY_BUTTON_VARIANTS = new Set(['publicPrimary', 'publicSecondary', 'compactUtility', 'ghost']);
const LEGACY_BUTTON_SIZES = new Set(['md', 'compact']);
const LEGACY_ICON_VARIANTS = new Set(['subtle', 'round']);
const INVALID_ICON_SURFACES = new Set(['subtle']);
const ALLOWED_EXTENSIONS = new Set(['.jsx']);
const SHARED_BUTTON_PRIMITIVE_FILES = new Set([
  'src/components/ui/Button.jsx',
  'src/components/ui/IconButton.jsx',
  'src/components/ui/TapFeedbackButton.jsx',
]);

const TAP_FEEDBACK_BUTTON_ALLOWED_FILES = new Set([
  'src/components/layout/BottomNav.jsx',
  'src/components/ui/RangeQuickFilterBar.jsx',
  'src/components/ui/SearchFilterQuickAddHeader.jsx',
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
  const buttonCss = readFileSync(buttonCssPath, 'utf8');
  const iconButtonCss = readFileSync(iconButtonCssPath, 'utf8');
  const globalsCss = readFileSync(globalsCssPath, 'utf8');
  const tapFeedbackCss = readFileSync(tapFeedbackCssPath, 'utf8');
  const spinnerCss = readFileSync(spinnerCssPath, 'utf8');

  const borderedButtonBlock = readCssBlock(buttonCss, '.bordered');
  if (!/border-color:\s*transparent\s*;/.test(borderedButtonBlock)) {
    failures.push('src/components/ui/Button.module.css .bordered must keep its default border transparent; bordered should show surface at rest and accent border only on interaction.');
  }

  const accentInteractiveBlock = readCssBlock(buttonCss, '.accentInteractiveBorder');
  if (!/border-color:\s*transparent\s*;/.test(accentInteractiveBlock)) {
    failures.push('src/components/ui/Button.module.css .accentInteractiveBorder must keep its default border transparent; accent border should appear only on interaction/focus.');
  }

  if (!/--icon-button-bordered-border:\s*var\(--icon-button-border-color,\s*transparent\)\s*;/.test(iconButtonCss)) {
    failures.push('src/components/ui/IconButton.module.css bordered default border must resolve to transparent unless explicitly overridden.');
  }

  const borderedHoveredBlock = readCssBlock(buttonCss, '.borderedHovered');
  const borderedPressedBlock = readCssBlock(buttonCss, '.borderedPressed');
  if (!/background:\s*var\(--main-background\)\s*;/.test(borderedHoveredBlock)) {
    failures.push('src/components/ui/Button.module.css .borderedHovered must keep the same background as bordered; only the border/accent line should change.');
  }
  if (!/background:\s*var\(--main-background\)\s*;/.test(borderedPressedBlock)) {
    failures.push('src/components/ui/Button.module.css .borderedPressed must keep the same background as bordered; only the border/accent line should change.');
  }

  if (!/--icon-button-bordered-hover-background:\s*var\(--icon-button-bordered-background\)\s*;/.test(iconButtonCss)) {
    failures.push('src/components/ui/IconButton.module.css bordered hover background must stay equal to the bordered resting background.');
  }
  if (!/--icon-button-bordered-pressed-background:\s*var\(--icon-button-bordered-background\)\s*;/.test(iconButtonCss)) {
    failures.push('src/components/ui/IconButton.module.css bordered pressed background must stay equal to the bordered resting background.');
  }

  if (/button:not\(:disabled\):active/.test(globalsCss)) {
    failures.push('src/styles/globals.css must not reintroduce a global pressed transform for buttons; shared tap bounce owns button feedback.');
  }

  if (/fitmacros-spinner-rotate/.test(globalsCss)) {
    failures.push('src/styles/globals.css must not keep the old global Lucide spinner keyframes; use the shared Spinner component.');
  }

  if (!/fmTapBounce/.test(tapFeedbackCss) || !/prefers-reduced-motion:\s*reduce/.test(tapFeedbackCss)) {
    failures.push('src/components/ui/tapFeedback.module.css must keep the shared tap bounce animation and reduced-motion guardrail.');
  }

  if (/data-tap-feedback-active='true'\]:not\(:disabled\)/.test(tapFeedbackCss)) {
    failures.push('src/components/ui/tapFeedback.module.css must not block programmatic async confirmation bounce on disabled success/error buttons.');
  }

  if (!/--tap-feedback-scale-expand:\s*1\.025\s*;/.test(tapFeedbackCss) || !/var\(--tap-feedback-scale-expand\)/.test(tapFeedbackCss)) {
    failures.push('src/components/ui/tapFeedback.module.css must keep variable-driven tap bounce scales so small and large controls can be normalized without layout shift.');
  }

  if (!/DEFAULT_TAP_FEEDBACK_MS = 440/.test(readFileSync(join(ROOT, 'src/lib/hooks/useTapFeedback.js'), 'utf8'))) {
    failures.push('src/lib/hooks/useTapFeedback.js must keep the smoother shared tap feedback duration.');
  }

  if (!/--tap-feedback-scale-expand:\s*1\.115\s*;/.test(iconButtonCss)) {
    failures.push('src/components/ui/IconButton.module.css must keep a stronger IconButton-specific tap bounce so compact icon actions stay visible.');
  }

  const tapFeedbackButtonSource = readFileSync(join(ROOT, 'src/components/ui/TapFeedbackButton.jsx'), 'utf8');
  if (!/enableTapFeedback = false/.test(tapFeedbackButtonSource)) {
    failures.push('src/components/ui/TapFeedbackButton.jsx must keep tap feedback opt-in so specialized rows/menus do not bounce by default.');
  }

  const moreOverlayCss = readFileSync(join(ROOT, 'src/features/more/MoreOverlay.module.css'), 'utf8');
  const moreBackdropBlock = readCssBlock(moreOverlayCss, '.backdrop');
  if (!/backdrop-filter:\s*none\s*;/.test(moreBackdropBlock) || !/-webkit-backdrop-filter:\s*none\s*;/.test(moreBackdropBlock)) {
    failures.push('src/features/more/MoreOverlay.module.css .backdrop must not blur the background.');
  }

  const searchHeaderSource = readFileSync(join(ROOT, 'src/components/ui/SearchFilterQuickAddHeader.jsx'), 'utf8');
  if (!/const PlusIcon = appIcons\.actions\.add;/.test(searchHeaderSource) || !/renderTrigger=/.test(searchHeaderSource) || !/icon=\{PlusIcon\}/.test(searchHeaderSource) || !/variant="primary"/.test(searchHeaderSource)) {
    failures.push('src/components/ui/SearchFilterQuickAddHeader.jsx Quick Add menu trigger must render the actual shared Plus IconButton primary contract, not only the fallback path.');
  }

  if (!/fmSharedSpinnerSpin/.test(spinnerCss) || !/data-spinner-tone='onMedia'/.test(spinnerCss)) {
    failures.push('src/components/ui/Spinner.module.css must keep the shared spinner animation and on-media scanner/camera tone.');
  }

  const actionMenuSource = readFileSync(join(ROOT, 'src/components/ui/ActionMenu.jsx'), 'utf8');
  const actionMenuCss = readFileSync(join(ROOT, 'src/components/ui/ActionMenu.module.css'), 'utf8');
  if (!/const ACTION_MENU_PANEL_WIDTH = 196;/.test(actionMenuSource)) {
    failures.push('src/components/ui/ActionMenu.jsx must keep the shared fixed action menu width based on the Quick Add menu width.');
  }
  if (!/width:\s*var\(--action-menu-panel-width, 196px\);/.test(actionMenuCss)) {
    failures.push('src/components/ui/ActionMenu.module.css must keep the fixed 196px action menu width fallback.');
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
      failures.push(`${rel}:${line} enables TapFeedbackButton bounce outside the approved scoped controls. Keep bounce on Button, IconButton, quick text filters, and BottomNav only.`);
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
