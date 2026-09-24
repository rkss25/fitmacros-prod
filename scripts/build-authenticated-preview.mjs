import { build } from 'esbuild';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

// Run from the repository root. Output is an offline, self-contained review file.
const out = resolve(process.argv[2] || '.preview-authenticated');
const result = await build({
  entryPoints: ['scripts/authenticated-preview/TodayPreview.tsx'], bundle: true, write: false,
  format: 'iife', platform: 'browser', minify: true, jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"', __DEV__: 'false' },
  alias: { 'react-native': 'react-native-web', '@/lib/firebase/foodImageRepo': resolve('scripts/authenticated-preview/foodImagePreview.ts') },
});
await mkdir(out, { recursive: true });
const js = result.outputFiles[0].text.replaceAll('</script', '<\\/script');
await writeFile(resolve(out, 'today-design-preview.html'), `<!doctype html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>fitmacros · Today design review</title><style>html,body{margin:0;background:#e5e9e0;font-family:system-ui,sans-serif}.preview-toolbar{display:flex;align-items:center;flex-wrap:wrap;gap:12px;padding:16px 24px;background:#fff;color:#173e33;font-size:12px}.preview-toolbar strong{font-size:14px}.preview-toolbar button{background:#edf1e5;color:#173e33;border:1px solid #cad4c0;padding:10px 14px;border-radius:10px;cursor:pointer}main{max-width:430px;margin:24px auto}#root{min-height:100vh}@media(max-width:480px){main{margin:0}.preview-toolbar{padding:12px}}</style></head><body><div id="root"></div><script>${js}</script></body></html>`);
console.log(resolve(out, 'today-design-preview.html'));
