import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const TOKENS_FILE = path.join(ROOT, 'src/styles/tokens.css');

const themeSelectors = {
  light: ':root',
  dark: "[data-theme='dark']",
};

const rolePairs = {
  pageLabel: {
    foreground: '--type-color-page-label',
    background: '--type-surface-page-bg',
    minimum: 4.5,
  },
  pageTitle: {
    foreground: '--type-color-page-title',
    background: '--type-surface-page-bg',
    minimum: 7,
  },
  pageDescription: {
    foreground: '--type-color-page-description',
    background: '--type-surface-page-bg',
    minimum: 7,
  },
  cardTitle: {
    foreground: '--type-color-card-title',
    background: '--type-surface-card-bg',
    minimum: 7,
  },
  cardBody: {
    foreground: '--type-color-card-body',
    background: '--type-surface-card-bg',
    minimum: 7,
  },
  miniCardLabel: {
    foreground: '--type-color-mini-card-label',
    background: '--type-surface-card-bg',
    minimum: 4.5,
  },
  miniCardBody: {
    foreground: '--type-color-mini-card-body',
    background: '--type-surface-card-bg',
    minimum: 7,
  },
  listPrimary: {
    foreground: '--type-color-list-primary',
    background: '--type-surface-card-bg',
    minimum: 7,
  },
  listSecondary: {
    foreground: '--type-color-list-secondary',
    background: '--type-surface-card-bg',
    minimum: 4.5,
  },
};

function extractBlock(source, selector) {
  const start = source.indexOf(`${selector} {`);
  if (start === -1) {
    throw new Error(`Could not find ${selector} in ${TOKENS_FILE}`);
  }

  const bodyStart = source.indexOf('{', start) + 1;
  let depth = 1;
  let index = bodyStart;

  while (index < source.length && depth > 0) {
    const char = source[index];
    if (char === '{') depth += 1;
    if (char === '}') depth -= 1;
    index += 1;
  }

  if (depth !== 0) {
    throw new Error(`Could not parse ${selector} block in ${TOKENS_FILE}`);
  }

  return source.slice(bodyStart, index - 1);
}

function parseTokens(block) {
  const tokens = new Map();
  const declarationPattern = /(--[\w-]+)\s*:\s*([^;]+);/g;

  for (const match of block.matchAll(declarationPattern)) {
    tokens.set(match[1], match[2].trim());
  }

  return tokens;
}

function mergeThemeTokens(source, theme) {
  const rootTokens = parseTokens(extractBlock(source, themeSelectors.light));
  if (theme === 'light') return rootTokens;

  const themeTokens = parseTokens(extractBlock(source, themeSelectors[theme]));
  return new Map([...rootTokens, ...themeTokens]);
}

function resolveTokenValue(tokens, tokenName, trail = []) {
  const value = tokens.get(tokenName);
  if (!value) {
    throw new Error(`Missing token ${tokenName}`);
  }

  const varMatch = value.match(/^var\((--[\w-]+)\)$/);
  if (!varMatch) return value;

  const nextToken = varMatch[1];
  if (trail.includes(nextToken)) {
    throw new Error(`Circular token reference: ${[...trail, nextToken].join(' -> ')}`);
  }

  return resolveTokenValue(tokens, nextToken, [...trail, tokenName]);
}

function assertHex(value, tokenName) {
  if (/^#[0-9a-fA-F]{6}$/.test(value)) return value;
  throw new Error(
    `${tokenName} must resolve to a 6-digit hex color for typography contrast validation. Got: ${value}`,
  );
}

function hexToRgb(hex) {
  const value = hex.replace('#', '');
  return {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16),
  };
}

function toLinear(channel) {
  const normalized = channel / 255;
  return normalized <= 0.04045
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4;
}

function luminance({ r, g, b }) {
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrast(hexA, hexB) {
  const lumA = luminance(hexToRgb(hexA));
  const lumB = luminance(hexToRgb(hexB));
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

const source = fs.readFileSync(TOKENS_FILE, 'utf8');
const failures = [];

for (const theme of Object.keys(themeSelectors)) {
  const tokens = mergeThemeTokens(source, theme);

  for (const [role, config] of Object.entries(rolePairs)) {
    const foreground = assertHex(
      resolveTokenValue(tokens, config.foreground),
      `${theme}.${config.foreground}`,
    );
    const background = assertHex(
      resolveTokenValue(tokens, config.background),
      `${theme}.${config.background}`,
    );
    const measured = contrast(background, foreground);

    if (measured < config.minimum) {
      failures.push(
        `${theme}.${role} expected >= ${config.minimum.toFixed(2)} got ${measured.toFixed(2)} `
          + `(${config.foreground} on ${config.background})`,
      );
    }
  }
}

if (failures.length > 0) {
  console.error('Typography contrast checks failed:');
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log('Typography contrast checks passed.');
