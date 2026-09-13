import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const errors = [];

function read(relativePath) {
  const absolutePath = path.join(root, relativePath);
  if (!fs.existsSync(absolutePath)) {
    errors.push(`Missing required Phase 1E file: ${relativePath}`);
    return '';
  }
  return fs.readFileSync(absolutePath, 'utf8');
}

function requireIncludes(relativePath, values) {
  const source = read(relativePath);
  for (const value of values) {
    if (!source.includes(value)) {
      errors.push(`${relativePath} must include ${JSON.stringify(value)}`);
    }
  }
  return source;
}

const tokenSource = requireIncludes('src/design/tokens.ts', [
  'macroColorTokens',
  'accentTokens',
  'lightColorTokens',
  'darkColorTokens',
  'spacingTokens',
  'radiusTokens',
  'typographyTokens',
  'controlTokens',
  'breakpointTokens',
  'motionTokens',
  'shadowIntentTokens',
  "protein: '#00a4ff'",
  "carbs: '#00f77f'",
  "fat: '#ffed00'",
  "kcal: '#ff8c00'",
  "systemBackground: '#f1f2f4'",
  "systemBackground: '#151515'",
]);

const legacyTokenSource = read('src/styles/tokens.css');
const legacyGlobalSource = read('src/styles/globals.css');
const legacyPairs = [
  ['--macro-protein: #00a4ff;', "protein: '#00a4ff'"],
  ['--macro-carbs: #00f77f;', "carbs: '#00f77f'"],
  ['--macro-fat: #ffed00;', "fat: '#ffed00'"],
  ['--macro-kcal: #ff8c00;', "kcal: '#ff8c00'"],
  ['--color-brand-accent: #00e676;', "base: '#00e676'"],
  ['--radius-lg: 10px;', 'lg: 10'],
  ['--space-4: 16px;', 'lg: 16'],
  ['--motion-duration-standard: 180ms;', 'standard: 180'],
];

for (const [legacyValue, universalValue] of legacyPairs) {
  if (!legacyTokenSource.includes(legacyValue)) {
    errors.push(`Legacy token source no longer contains expected approved value: ${legacyValue}`);
  }
  if (!tokenSource.includes(universalValue)) {
    errors.push(`Universal token source does not preserve approved value: ${universalValue}`);
  }
}

if (!legacyGlobalSource.includes('--shared-control-height: 46px;')) {
  errors.push('Legacy shared control height no longer matches the approved 46px baseline.');
}
if (!tokenSource.includes('inputHeight: 46')) {
  errors.push('Universal input token must preserve the approved 46px shared control height.');
}

requireIncludes('src/design/themeModel.ts', ['createFitmacrosTheme', 'accentSoft', 'macros: macroColorTokens']);
requireIncludes('src/design/ThemeProvider.tsx', ['useColorScheme', 'FitmacrosThemeContext', 'createFitmacrosTheme']);

const primitiveIndex = requireIncludes('src/components/primitives/index.ts', [
  "export * from './Pressable';",
  "export * from './Text';",
  "export * from './Button';",
  "export * from './Card';",
  "export * from './Input';",
  "export * from './Select';",
  "export * from './Feedback';",
  "export * from './LoadingIndicator';",
  "export * from './Icon';",
  "export * from './Badge';",
  "export * from './Row';",
  "export * from './Section';",
  "export * from './Toast';",
  "export * from './Overlay';",
  "export * from './composer';",
]);

if (!primitiveIndex) {
  errors.push('Universal primitive public import boundary is unavailable.');
}

const stylesheetOwners = [
  'src/components/primitives/Pressable.tsx',
  'src/components/primitives/Text.tsx',
  'src/components/primitives/Button.tsx',
  'src/components/primitives/Card.tsx',
  'src/components/primitives/Input.tsx',
  'src/components/primitives/Select.tsx',
  'src/components/primitives/Select.web.tsx',
  'src/components/primitives/Feedback.tsx',
  'src/components/primitives/LoadingIndicator.tsx',
  'src/components/primitives/Icon.tsx',
  'src/components/primitives/Badge.tsx',
  'src/components/primitives/Row.tsx',
  'src/components/primitives/Section.tsx',
  'src/components/primitives/Toast.tsx',
  'src/components/primitives/Overlay.tsx',
  'src/components/primitives/composer/ComposerContent.tsx',
  'src/components/primitives/composer/ComposerShell.tsx',
  'src/components/primitives/composer/ComposerShell.web.tsx',
  'src/components/primitives/composer/ComposerShell.native.tsx',
];

for (const owner of stylesheetOwners) {
  requireIncludes(owner, ['StyleSheet']);
}

requireIncludes('src/components/primitives/Pressable.tsx', [
  'accessibilityRole',
  'accessibilityState',
  'hitSlop',
  'getMinimumHitSlop',
]);
requireIncludes('src/components/primitives/Input.tsx', [
  'accessibilityLabel',
  'accessibilityHint',
  '<TextInput',
]);
requireIncludes('src/components/primitives/Input.native.tsx', [
  'accessibilityLabel',
  'accessibilityHint',
  'inputMode',
  'keyboardType',
  'returnKeyType',
]);
requireIncludes('src/components/primitives/Select.web.tsx', [
  '<select',
  'aria-invalid',
  'aria-describedby',
]);
requireIncludes('src/components/primitives/Select.tsx', [
  '<Modal',
  'accessibilityState={{ disabled, expanded: open }}',
  'accessibilityViewIsModal',
]);
requireIncludes('src/components/primitives/Toast.tsx', ['accessibilityLiveRegion', 'setTimeout']);
requireIncludes('src/components/primitives/Overlay.tsx', ['accessibilityViewIsModal', 'backdropAccessibilityLabel']);

requireIncludes('src/components/primitives/composer/ComposerContent.tsx', [
  'keyboardShouldPersistTaps="handled"',
  '<ScrollView',
]);
requireIncludes('src/components/primitives/composer/ComposerShell.web.tsx', [
  'presentation === \'sheet\'',
  '<Overlay',
]);
const nativeComposerSource = requireIncludes('src/components/primitives/composer/ComposerShell.native.tsx', [
  'SafeAreaView',
  'accessibilityViewIsModal',
]);
if (nativeComposerSource.includes('KeyboardAvoidingView')) {
  errors.push('Native ComposerShell must not regress to the Phase 1E provisional KeyboardAvoidingView implementation after Phase 2D hardening.');
}
if (!nativeComposerSource.includes('GestureDetector') || !nativeComposerSource.includes('useSharedValue')) {
  errors.push('Native ComposerShell must preserve the Phase 2D gesture/Reanimated interaction boundary.');
}

const universalRoot = path.join(root, 'src/components/primitives');
const files = [];
function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolutePath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      walk(absolutePath);
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      files.push(absolutePath);
    }
  }
}
walk(universalRoot);

const forbiddenUniversalPatterns = [
  /from ['"]react-dom/,
  /from ['"]firebase\//,
  /@capacitor/,
  /@revenuecat\/purchases-capacitor/,
  /\bwindow\b/,
  /\bdocument\b/,
  /\blocalStorage\b/,
  /\bnavigator\.mediaDevices\b/,
  /\.module\.css/,
];

for (const absolutePath of files) {
  const relativePath = path.relative(root, absolutePath).replaceAll(path.sep, '/');
  if (relativePath.endsWith('.web.tsx')) continue;
  const source = fs.readFileSync(absolutePath, 'utf8');
  for (const pattern of forbiddenUniversalPatterns) {
    if (pattern.test(source)) {
      errors.push(`${relativePath} leaks a browser/legacy-only dependency into universal/native source: ${pattern}`);
    }
  }
}

for (const relativePath of [
  'src/components/primitives/Select.web.tsx',
  'src/components/primitives/composer/ComposerShell.web.tsx',
]) {
  const source = read(relativePath);
  for (const pattern of [/@react-native-firebase/, /react-native-safe-area-context/, /expo-camera/, /expo-haptics/]) {
    if (pattern.test(source)) {
      errors.push(`${relativePath} imports native-only runtime code: ${pattern}`);
    }
  }
}

for (const relativePath of [
  'src/components/primitives/composer/ComposerShell.native.tsx',
  'src/components/primitives/Select.tsx',
]) {
  const source = read(relativePath);
  for (const pattern of [/react-dom/, /<select/, /\bwindow\b/, /\bdocument\b/]) {
    if (pattern.test(source)) {
      errors.push(`${relativePath} imports browser-only runtime behavior: ${pattern}`);
    }
  }
}

const legacyComposerSource = read('src/components/ui/BottomComposer.jsx');
if (!legacyComposerSource) {
  errors.push('Legacy BottomComposer reference must remain present during Phase 1E.');
}
if (!fs.existsSync(path.join(root, 'src/components/ui/BottomComposer.module.css'))) {
  errors.push('Legacy BottomComposer styling must remain present during Phase 1E.');
}

const packageSource = read('package.json');
for (const scriptName of [
  'migration:phase1e:source:validate',
  'migration:phase1e:test',
  'migration:phase1e:validate',
]) {
  if (!packageSource.includes(`"${scriptName}"`)) {
    errors.push(`package.json is missing ${scriptName}.`);
  }
}

if (errors.length > 0) {
  console.error('Phase 1E design-system validation failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log('Phase 1E universal design-system source validation passed.');
console.log('Verified: approved token migration, universal primitives, platform-correct input/picker boundaries, composer content/shell split, accessibility defaults, and browser/native import separation.');
