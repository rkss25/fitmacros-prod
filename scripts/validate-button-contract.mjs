import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const SRC_DIR = join(ROOT, 'src');
const LEGACY_BUTTON_VARIANTS = new Set(['publicPrimary', 'publicSecondary', 'compactUtility', 'ghost']);
const LEGACY_BUTTON_SIZES = new Set(['md', 'compact']);
const LEGACY_ICON_VARIANTS = new Set(['subtle', 'round']);
const INVALID_ICON_SURFACES = new Set(['subtle']);
const ALLOWED_EXTENSIONS = new Set(['.jsx']);

const failures = [];

for (const file of walk(SRC_DIR)) {
  if (!ALLOWED_EXTENSIONS.has(extensionOf(file))) continue;
  if (/\.test\.[jt]sx?$/.test(file)) continue;

  const source = readFileSync(file, 'utf8');
  const rel = relative(ROOT, file);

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

function validateCssContract() {
  const buttonCssPath = join(ROOT, 'src/components/ui/Button.module.css');
  const iconButtonCssPath = join(ROOT, 'src/components/ui/IconButton.module.css');
  const buttonCss = readFileSync(buttonCssPath, 'utf8');
  const iconButtonCss = readFileSync(iconButtonCssPath, 'utf8');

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
