import type { PreviewResolvedThemeMode } from './tokens';

export type PreviewMaterialTones = Readonly<{
  base: string;
  highlight: string;
  shallow: string;
  soft: string;
  deep: string;
}>;

export type PreviewCloudTone = 'shallow' | 'soft' | 'deep';
export type PreviewCloud = Readonly<{
  x: number;
  y: number;
  rx: number;
  ry: number;
  opacity: number;
  tone: PreviewCloudTone;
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

function hashString(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededUnit(seed: number, salt: number) {
  let value = (seed + Math.imul(salt + 1, 0x9E3779B1)) >>> 0;
  value ^= value >>> 16;
  value = Math.imul(value, 0x7FEB352D);
  value ^= value >>> 15;
  value = Math.imul(value, 0x846CA68B);
  value ^= value >>> 16;
  return (value >>> 0) / 4294967295;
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

export function previewMaterialTones(base: string, mode: PreviewResolvedThemeMode = 'light'): PreviewMaterialTones {
  const dark = mode === 'dark';
  return Object.freeze({
    base,
    highlight: mixHex(base, '#FFFFFF', dark ? 0.055 : 0.070),
    shallow: mixHex(base, '#000000', dark ? 0.015 : 0.025),
    soft: mixHex(base, '#000000', dark ? 0.030 : 0.050),
    deep: mixHex(base, '#000000', dark ? 0.055 : 0.085),
  });
}

export function createPreviewCloudLayout(seedValue: string, count = 7): readonly PreviewCloud[] {
  const seed = hashString(seedValue);
  const tones: PreviewCloudTone[] = ['shallow', 'soft', 'deep', 'shallow', 'deep', 'soft', 'shallow'];

  return Object.freeze(Array.from({ length: count }, (_, index) => {
    const x = 4 + seededUnit(seed, index * 7) * 92;
    const y = 3 + seededUnit(seed, index * 7 + 1) * 94;
    const rx = 16 + seededUnit(seed, index * 7 + 2) * 30;
    const ry = 14 + seededUnit(seed, index * 7 + 3) * 34;
    const opacity = 0.18 + seededUnit(seed, index * 7 + 4) * 0.18;
    return Object.freeze({
      x,
      y,
      rx,
      ry,
      opacity,
      tone: tones[index % tones.length],
    });
  }));
}
