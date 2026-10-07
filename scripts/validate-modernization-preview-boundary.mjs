#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import * as ts from 'typescript';

const root = process.cwd();
const previewRoot = path.join(root, 'src/modernization-preview');
const PREVIEW_ROUTE_ENTRY = 'src/modernization-preview/PreviewRouteEntry.tsx';

const DISALLOWED_REPOSITORY_ROOTS = Object.freeze([
  'src/components',
  'src/features',
  'src/platform',
  'src/runtime',
  'src/stores',
  'src/domain',
  'src/core',
]);

const DISALLOWED_THIRD_PARTY_PREFIXES = Object.freeze([
  'firebase',
  '@react-native-firebase',
  'react-native-purchases',
  '@react-native-google-signin',
  'expo-apple-authentication',
]);

const TEMPORARY_DEBT = Object.freeze(new Map([
  ['src/modernization-preview/components/Overlays.tsx -> src/platform/camera/CameraCapturePreview', 'MP-IH1 camera capability localization'],
  ['src/modernization-preview/components/Overlays.tsx -> src/platform/camera/cameraCapture.contract', 'MP-IH1 camera capability localization'],
  ['src/modernization-preview/components/Overlays.tsx -> src/platform/keyboard/useKeyboardViewport', 'MP-IH1/MP-IH2 keyboard and viewport localization'],
  ['src/modernization-preview/components/Overlays.tsx -> src/platform/media/mediaPickerService', 'MP-IH1 media-picker localization'],
  ['src/modernization-preview/components/VoiceCaptureComposer.tsx -> src/platform/audio/useVoiceCapture', 'MP-IH1 voice capability localization'],
  ['src/modernization-preview/components/VoiceCaptureComposer.tsx -> src/platform/keyboard/useKeyboardViewport', 'MP-IH1/MP-IH2 keyboard and viewport localization'],
  ['src/modernization-preview/screens/PreviewDeepPageScreen.tsx -> src/features/public/modern/terms.json', 'Preview-local legal content snapshot pending'],
  ['src/modernization-preview/screens/PreviewDeepPageScreen.tsx -> src/features/public/modern/privacy.json', 'Preview-local legal content snapshot pending'],
]));

const SHARED_STATIC_ASSET_MANIFEST = Object.freeze(new Set([
  'public/brand/fitmacros-mark-email.png',
  'public/food-photos/chicken-breast.webp',
  'public/food-photos/oatmeal.webp',
  'public/food-photos/banana.webp',
  'public/food-photos/avocado.webp',
  'public/food-photos/greek-yogurt.webp',
  'public/food-photos/salmon.webp',
  'public/food-photos/protein-shake.webp',
  'public/food-photos/turkey-sandwich.webp',
  'public/food-photos/chicken-rice-bowl.webp',
  'public/food-photos/mixed-greens-salad.webp',
  'public/food-photos/scrambled-eggs.webp',
  'public/food-photos/apple.webp',
  'public/food-photos/blueberries.webp',
  'public/food-photos/steak.webp',
  'public/food-photos/broccoli.webp',
  'public/food-photos/shrimp.webp',
  'public/food-photos/pasta-tomato-sauce.webp',
  'public/food-photos/brown-rice.webp',
  'public/food-photos/sweet-potato.webp',
  'public/food-photos/tuna-salad.webp',
  'public/food-photos/cottage-cheese-fruit.webp',
  'public/food-icons/fried-chicken.webp',
  'public/food-icons/chicken-breast.webp',
  'public/food-icons/meal-chicken-rice-broccoli.webp',
  'public/food-icons/egg.webp',
]));

const APPROVED_HOST_DEPENDENCIES = Object.freeze([
  'Expo Router route/root host',
  'SafeAreaProvider',
  'NativeInteractionProvider root gesture/KeyboardProvider bootstrap',
  'GlobalViewportRuntime host viewport correction',
  'GlobalViewportInstrumentation opt-in diagnostics',
]);

function normalizeRepoPath(value) {
  return value.split(path.sep).join('/').replace(/^\.\//, '');
}
function isUnder(target, parent) {
  return target === parent || target.startsWith(parent + '/');
}
function scriptKindFor(filePath) {
  if (filePath.endsWith('.tsx')) return ts.ScriptKind.TSX;
  if (filePath.endsWith('.jsx')) return ts.ScriptKind.JSX;
  if (filePath.endsWith('.js')) return ts.ScriptKind.JS;
  return ts.ScriptKind.TS;
}
function walkSourceFiles(directory) {
  const files = [];
  if (!fs.existsSync(directory)) return files;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...walkSourceFiles(absolute));
    else if (/\.(?:ts|tsx|js|jsx)$/.test(entry.name)) files.push(absolute);
  }
  return files;
}
function collectModuleSpecifiers(filePath, sourceText) {
  const sourceFile = ts.createSourceFile(filePath, sourceText, ts.ScriptTarget.Latest, true, scriptKindFor(filePath));
  const specifiers = [];
  const pushLiteral = (node) => {
    if (node && ts.isStringLiteralLike(node)) specifiers.push(node.text);
  };
  const visit = (node) => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) pushLiteral(node.moduleSpecifier);
    if (ts.isCallExpression(node) && node.arguments.length === 1) {
      if (ts.isIdentifier(node.expression) && node.expression.text === 'require') pushLiteral(node.arguments[0]);
      else if (node.expression.kind === ts.SyntaxKind.ImportKeyword) pushLiteral(node.arguments[0]);
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return [...new Set(specifiers)];
}
function resolveRepositoryTarget(importerRelativePath, specifier) {
  if (specifier.startsWith('@/')) return 'src/' + specifier.slice(2);
  if (!specifier.startsWith('.')) return null;
  const importerDirectory = path.dirname(path.join(root, importerRelativePath));
  return normalizeRepoPath(path.relative(root, path.resolve(importerDirectory, specifier)));
}
function packageMatchesPrefix(specifier, prefix) {
  return specifier === prefix || specifier.startsWith(prefix + '/');
}
function classifyDependency(importerRelativePath, specifier) {
  if (!specifier.startsWith('.') && !specifier.startsWith('@/')) {
    if (specifier === 'expo-router' && importerRelativePath !== PREVIEW_ROUTE_ENTRY) {
      return { kind: 'violation', reason: 'expo-router is restricted to PreviewRouteEntry.tsx' };
    }
    const disallowedPackage = DISALLOWED_THIRD_PARTY_PREFIXES.find((prefix) => packageMatchesPrefix(specifier, prefix));
    if (disallowedPackage) return { kind: 'violation', reason: 'production/auth/billing SDK is not allowed in Preview: ' + specifier };
    return { kind: 'third-party', specifier };
  }
  const target = resolveRepositoryTarget(importerRelativePath, specifier);
  if (!target) return { kind: 'violation', reason: 'could not resolve repository dependency: ' + specifier };
  if (isUnder(target, 'src/modernization-preview')) return { kind: 'preview-local', target };
  if (SHARED_STATIC_ASSET_MANIFEST.has(target)) return { kind: 'shared-static-asset', target };
  const edge = importerRelativePath + ' -> ' + target;
  if (TEMPORARY_DEBT.has(edge)) return { kind: 'temporary-debt', target, reason: TEMPORARY_DEBT.get(edge) };
  const blockedRoot = DISALLOWED_REPOSITORY_ROOTS.find((candidate) => isUnder(target, candidate));
  if (blockedRoot) return { kind: 'violation', target, reason: 'Preview dependency enters disallowed production root ' + blockedRoot };
  return { kind: 'violation', target, reason: 'repository dependency is outside the Preview boundary and is not explicitly approved' };
}
function assertSelfTest(condition, message) {
  if (!condition) throw new Error('Boundary validator self-test failed: ' + message);
}
function runSelfTests() {
  assertSelfTest(classifyDependency('src/modernization-preview/components/Test.tsx', '../foundation/tokens').kind === 'preview-local', 'Preview-local relative import');
  assertSelfTest(classifyDependency('src/modernization-preview/components/Test.tsx', 'react-native').kind === 'third-party', 'ordinary third-party package');
  assertSelfTest(classifyDependency('src/modernization-preview/components/Test.tsx', 'firebase/auth').kind === 'violation', 'Firebase SDK rejection');
  assertSelfTest(classifyDependency('src/modernization-preview/components/Test.tsx', 'expo-router').kind === 'violation', 'expo-router narrow entry');
  assertSelfTest(classifyDependency(PREVIEW_ROUTE_ENTRY, 'expo-router').kind === 'third-party', 'PreviewRouteEntry Expo Router host');
  assertSelfTest(classifyDependency('src/modernization-preview/components/Test.tsx', '../../components/ui/Button').kind === 'violation', 'new production implementation dependency');
  assertSelfTest(classifyDependency('src/modernization-preview/components/Overlays.tsx', '../../platform/keyboard/useKeyboardViewport').kind === 'temporary-debt', 'exact temporary debt');
  assertSelfTest(classifyDependency('src/modernization-preview/components/Shells.tsx', '../../../public/brand/fitmacros-mark-email.png').kind === 'shared-static-asset', 'approved static asset');
  assertSelfTest(classifyDependency('src/modernization-preview/components/Shells.tsx', '../../../public/brand/unapproved.png').kind === 'violation', 'unclassified public asset');
}

export function validateModernizationPreviewBoundary() {
  runSelfTests();
  const failures = [];
  const observedDebt = new Set();
  const observedAssets = new Set();
  const previewFiles = walkSourceFiles(previewRoot);
  if (!previewFiles.length) failures.push('Modernization Preview source root is missing or contains no source files.');
  for (const absolutePath of previewFiles) {
    const importer = normalizeRepoPath(path.relative(root, absolutePath));
    const source = fs.readFileSync(absolutePath, 'utf8');
    for (const specifier of collectModuleSpecifiers(absolutePath, source)) {
      const classification = classifyDependency(importer, specifier);
      if (classification.kind === 'temporary-debt') observedDebt.add(importer + ' -> ' + classification.target);
      else if (classification.kind === 'shared-static-asset') observedAssets.add(classification.target);
      else if (classification.kind === 'violation') failures.push(importer + ': ' + specifier + ' -> ' + (classification.target || specifier) + ': ' + classification.reason);
    }
  }
  for (const edge of TEMPORARY_DEBT.keys()) if (!observedDebt.has(edge)) failures.push('Temporary debt allowlist is stale or the import moved; update the exact list: ' + edge);
  for (const asset of SHARED_STATIC_ASSET_MANIFEST) if (!observedAssets.has(asset)) failures.push('Shared static asset manifest is stale or the reference moved; update the exact list: ' + asset);
  return Object.freeze({
    failures,
    scannedFiles: previewFiles.length,
    observedDebt: [...observedDebt].sort(),
    observedAssets: [...observedAssets].sort(),
    approvedHostDependencies: [...APPROVED_HOST_DEPENDENCIES],
  });
}

if (process.argv.includes('--self-test')) {
  runSelfTests();
  console.log('Modernization Preview boundary validator self-tests passed.');
  process.exit(0);
}
const result = validateModernizationPreviewBoundary();
if (result.failures.length) {
  console.error('Modernization Preview isolation boundary validation failed:');
  result.failures.forEach((failure) => console.error('- ' + failure));
  process.exit(1);
}
console.log('Modernization Preview isolation boundary passed.');
console.log('Scanned Preview source files: ' + result.scannedFiles + '.');
console.log('Temporary exact debt edges: ' + result.observedDebt.length + '.');
console.log('Approved shared static assets in use: ' + result.observedAssets.length + '.');
console.log('App-host dependencies are documented separately and are not treated as Preview implementation imports.');
