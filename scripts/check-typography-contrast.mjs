const tolerance = 0.35;

const themePairs = {
  light: {
    pageBg: '#f5f5f5',
    cardBg: '#ffffff',
    pageLabel: '#3c3c3c',
    pageTitle: '#030303',
    pageDescription: '#262626',
    cardTitle: '#181818',
    cardBody: '#333333',
  },
  dark: {
    pageBg: '#0a0a0a',
    cardBg: '#111111',
    pageLabel: '#b9b9b9',
    pageTitle: '#fafafa',
    pageDescription: '#d9d9d9',
    cardTitle: '#f8f8f8',
    cardBody: '#d4d4d4',
  },
};

const targets = {
  pageLabel: 10.05,
  pageTitle: 18.96,
  pageDescription: 13.96,
  cardTitle: 17.7,
  cardBody: 12.7,
};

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

const failures = [];

for (const [theme, tokens] of Object.entries(themePairs)) {
  const measured = {
    pageLabel: contrast(tokens.pageBg, tokens.pageLabel),
    pageTitle: contrast(tokens.pageBg, tokens.pageTitle),
    pageDescription: contrast(tokens.pageBg, tokens.pageDescription),
    cardTitle: contrast(tokens.cardBg, tokens.cardTitle),
    cardBody: contrast(tokens.cardBg, tokens.cardBody),
  };

  for (const [tokenName, value] of Object.entries(measured)) {
    const target = targets[tokenName];
    if (Math.abs(value - target) > tolerance) {
      failures.push(`${theme}.${tokenName} expected ${target.toFixed(2)} got ${value.toFixed(2)}`);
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
