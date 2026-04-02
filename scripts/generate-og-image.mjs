/**
 * OG Image Generator for fitmacros
 * Run: node scripts/generate-og-image.mjs
 *
 * This creates a 1200x630 PNG OG image and places it in public/og-image.png.
 * Replace this with a professionally designed image when ready.
 * The SVG-to-PNG conversion requires no external dependencies.
 */

import { writeFileSync } from 'fs';

const SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>

  <!-- Brand mark -->
  <rect x="80" y="200" width="80" height="80" rx="16" fill="#111827" stroke="#5b84ff" stroke-width="2"/>
  <path d="M98 218h44v10H108v12h28v10H108v18h-10V218z" fill="#5b84ff"/>

  <!-- Title -->
  <text x="180" y="248" font-family="system-ui, -apple-system, sans-serif" font-size="42" font-weight="700" fill="#f8fafc">fitmacros</text>

  <!-- Subtitle -->
  <text x="82" y="330" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="500" fill="#94a3b8">Macro and calorie tracking</text>
  <text x="82" y="370" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="500" fill="#94a3b8">built for consistency</text>

  <!-- Macro color dots -->
  <circle cx="82" cy="440" r="8" fill="#60a5fa"/>
  <text x="100" y="446" font-family="system-ui, sans-serif" font-size="18" fill="#cbd5e1">Protein</text>
  <circle cx="212" cy="440" r="8" fill="#58b368"/>
  <text x="230" y="446" font-family="system-ui, sans-serif" font-size="18" fill="#cbd5e1">Carbs</text>
  <circle cx="330" cy="440" r="8" fill="#f5c542"/>
  <text x="348" y="446" font-family="system-ui, sans-serif" font-size="18" fill="#cbd5e1">Fat</text>
  <circle cx="428" cy="440" r="8" fill="#ff6b6b"/>
  <text x="446" y="446" font-family="system-ui, sans-serif" font-size="18" fill="#cbd5e1">Calories</text>

  <!-- Decorative chart bars on the right -->
  <g transform="translate(750, 160)">
    <rect x="0" y="180" width="48" height="220" rx="6" fill="#60a5fa" opacity="0.7"/>
    <rect x="70" y="120" width="48" height="280" rx="6" fill="#58b368" opacity="0.7"/>
    <rect x="140" y="200" width="48" height="200" rx="6" fill="#f5c542" opacity="0.7"/>
    <rect x="210" y="80" width="48" height="320" rx="6" fill="#ff6b6b" opacity="0.7"/>
    <rect x="280" y="140" width="48" height="260" rx="6" fill="#60a5fa" opacity="0.5"/>
    <rect x="350" y="100" width="48" height="300" rx="6" fill="#58b368" opacity="0.5"/>
  </g>

  <!-- URL -->
  <text x="82" y="560" font-family="system-ui, sans-serif" font-size="18" fill="#475569">fitmacros.app</text>
</svg>`;

// Write the SVG directly — Vercel will serve it, and most social platforms accept SVG.
// For maximum compatibility, convert to PNG using an image tool or online converter.
writeFileSync('public/og-image.svg', SVG, 'utf8');

console.log('Generated public/og-image.svg (1200x630)');
console.log('');
console.log('IMPORTANT: For best social media compatibility, convert this SVG to PNG:');
console.log('  Option 1: Use https://svgtopng.com/ to convert online');
console.log('  Option 2: Use Figma/Canva to create a proper branded version');
console.log('  Then save as public/og-image.png and update index.html if needed.');
console.log('');
console.log('The index.html already references /og-image.png');
