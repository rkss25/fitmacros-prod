#!/usr/bin/env node
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distRoot = path.join(repoRoot, 'dist');
const args = process.argv.slice(2);
const portFlag = args.find((arg) => arg.startsWith('--port='));
const port = Number(portFlag?.split('=')[1] || process.env.PORT || 4173);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error(`Invalid preview port: ${port}`);
  process.exit(2);
}

if (!fs.existsSync(distRoot)) {
  console.error('dist/ is missing. Run npm run web:build first.');
  process.exit(1);
}

const contentTypes = new Map([
  ['.css', 'text/css; charset=utf-8'],
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.map', 'application/json; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.webp', 'image/webp'],
  ['.ico', 'image/x-icon'],
  ['.txt', 'text/plain; charset=utf-8'],
  ['.xml', 'application/xml; charset=utf-8'],
  ['.webmanifest', 'application/manifest+json; charset=utf-8'],
]);

function resolveRequestPath(urlPathname) {
  const decoded = decodeURIComponent(urlPathname || '/').replace(/\\/g, '/');
  const normalized = path.posix.normalize(decoded).replace(/^\/+/, '');
  if (normalized.startsWith('..')) return null;

  const candidates = normalized
    ? [normalized, `${normalized}.html`, path.posix.join(normalized, 'index.html')]
    : ['index.html'];

  for (const candidate of candidates) {
    const absolute = path.resolve(distRoot, candidate);
    if (!absolute.startsWith(`${distRoot}${path.sep}`) && absolute !== distRoot) continue;
    try {
      if (fs.statSync(absolute).isFile()) return absolute;
    } catch {
      // Try the next static-export shape.
    }
  }
  return null;
}

const server = http.createServer((request, response) => {
  const requestUrl = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);
  const filePath = resolveRequestPath(requestUrl.pathname);

  if (!filePath) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found');
    return;
  }

  const contentType = contentTypes.get(path.extname(filePath).toLowerCase()) || 'application/octet-stream';
  response.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': 'no-store',
  });
  fs.createReadStream(filePath).pipe(response);
});

server.listen(port, '0.0.0.0', () => {
  console.log(`fitmacros Expo web preview: http://localhost:${port}`);
  console.log('Serving dist/ with clean static-route resolution. Press Ctrl+C to stop.');
});
