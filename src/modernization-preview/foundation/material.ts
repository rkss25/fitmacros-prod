export type PreviewMaterialTones = Readonly<{
  highlight: string;
  soft: string;
  base: string;
  deep: string;
}>;

function normalizeHex(color: string) {
  const value = color.replace('#', '').trim();
  if (value.length === 3) return value.split('').map((char) => char + char).join('');
  return value.padEnd(6, '0').slice(0, 6);
}

function parseHex(color: string) {
  const value = normalizeHex(color);
  return {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16),
  };
}

function channelToHex(value: number) {
  return Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, '0').toUpperCase();
}

export function mixHex(color: string, target: string, amount: number) {
  const sourceRgb = parseHex(color);
  const targetRgb = parseHex(target);
  const ratio = Math.max(0, Math.min(1, amount));
  return `#${channelToHex(sourceRgb.r + (targetRgb.r - sourceRgb.r) * ratio)}${channelToHex(sourceRgb.g + (targetRgb.g - sourceRgb.g) * ratio)}${channelToHex(sourceRgb.b + (targetRgb.b - sourceRgb.b) * ratio)}`;
}

export function hexToRgba(color: string, alpha: number) {
  const { r, g, b } = parseHex(color);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
}

export function previewMaterialTones(base: string): PreviewMaterialTones {
  return Object.freeze({
    highlight: mixHex(base, '#FFFFFF', 0.28),
    soft: mixHex(base, '#FFFFFF', 0.12),
    base,
    deep: mixHex(base, '#000000', 0.075),
  });
}
