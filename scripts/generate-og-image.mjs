/**
 * OG image generator for fitmacros.
 *
 * Run: node scripts/generate-og-image.mjs
 * Output: public/og-image.svg
 *
 * The repository keeps an SVG source image so the SEO/social metadata points to
 * an asset that actually exists without introducing image-conversion tooling.
 * If a production PNG is added later, update this script and index.html in the
 * same change so metadata and assets stay aligned.
 */

import { writeFileSync } from 'node:fs';

const SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-labelledby="title desc">
  <title id="title">fitmacros</title>
  <desc id="desc">Macro and calorie tracking built for consistency.</desc>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>

  <rect x="80" y="200" width="80" height="80" rx="16" fill="#111827" stroke="#5b84ff" stroke-width="2"/>
  <path d="M98 218h44v10H108v12h28v10H108v18h-10V218z" fill="#5b84ff"/>

  <text x="180" y="248" font-family="system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="42" font-weight="700" fill="#f8fafc">fitmacros</text>
  <text x="82" y="330" font-family="system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="28" font-weight="500" fill="#94a3b8">Macro and calorie tracking</text>
  <text x="82" y="370" font-family="system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="28" font-weight="500" fill="#94a3b8">built for consistency</text>

  <circle cx="82" cy="440" r="8" fill="#60a5fa"/>
  <text x="100" y="446" font-family="system-ui, sans-serif" font-size="18" fill="#cbd5e1">Protein</text>
  <circle cx="212" cy="440" r="8" fill="#58b368"/>
  <text x="230" y="446" font-family="system-ui, sans-serif" font-size="18" fill="#cbd5e1">Carbs</text>
  <circle cx="330" cy="440" r="8" fill="#f5c542"/>
  <text x="348" y="446" font-family="system-ui, sans-serif" font-size="18" fill="#cbd5e1">Fat</text>
  <circle cx="428" cy="440" r="8" fill="#ff6b6b"/>
  <text x="446" y="446" font-family="system-ui, sans-serif" font-size="18" fill="#cbd5e1">Calories</text>

  <g transform="translate(750, 160)">
    <rect x="0" y="180" width="48" height="220" rx="6" fill="#60a5fa" opacity="0.7"/>
    <rect x="70" y="120" width="48" height="280" rx="6" fill="#58b368" opacity="0.7"/>
    <rect x="140" y="200" width="48" height="200" rx="6" fill="#f5c542" opacity="0.7"/>
    <rect x="210" y="80" width="48" height="320" rx="6" fill="#ff6b6b" opacity="0.7"/>
    <rect x="280" y="140" width="48" height="260" rx="6" fill="#60a5fa" opacity="0.5"/>
    <rect x="350" y="100" width="48" height="300" rx="6" fill="#58b368" opacity="0.5"/>
  </g>

  <text x="82" y="560" font-family="system-ui, sans-serif" font-size="18" fill="#475569">fitmacros.app</text>
</svg>`;

writeFileSync('public/og-image.svg', `${SVG}\n`, 'utf8');
console.log('Generated public/og-image.svg (1200x630).');
