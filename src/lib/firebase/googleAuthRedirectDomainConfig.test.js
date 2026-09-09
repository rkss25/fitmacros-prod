import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../..'
);
const vercelConfig = JSON.parse(
  fs.readFileSync(path.join(repoRoot, 'vercel.json'), 'utf8')
);
const legacyVercelConfig = JSON.parse(
  fs.readFileSync(path.join(repoRoot, 'vercel.legacy.json'), 'utf8')
);

function findHeaderRule(source) {
  return vercelConfig.headers.find((rule) => rule.source === source);
}

function readCspFromRule(rule) {
  return rule?.headers?.find((header) => header.key === 'Content-Security-Policy')
    ?.value;
}

describe('Google auth redirect domain hosting config', () => {
  it('keeps Firebase same-site auth helpers on their own CSP route', () => {
    const authHelperRule = findHeaderRule('/__/auth/(.*)');
    const authHelperCsp = readCspFromRule(authHelperRule);

    expect(authHelperCsp).toContain("script-src 'self' 'unsafe-inline' 'unsafe-eval'");
    expect(authHelperCsp).toContain('https://accounts.google.com');
    expect(authHelperCsp).toContain('https://apis.google.com');
    expect(authHelperCsp).toContain('https://*.gstatic.com');
    expect(authHelperCsp).toContain('https://www.gstatic.com');
    expect(authHelperCsp).toContain('https://*.firebaseapp.com');
    expect(authHelperCsp).toContain('https://identitytoolkit.googleapis.com');
    expect(authHelperCsp).toContain('https://securetoken.googleapis.com');
  });

  it('keeps the broad app CSP away from Firebase auth helper pages', () => {
    const broadAppRule = vercelConfig.headers.find((rule) =>
      readCspFromRule(rule)?.includes('https://www.googletagmanager.com')
    );

    expect(broadAppRule?.source).toBe('/((?!__/auth).*)');
    expect(broadAppRule?.source).not.toBe('/(.*)');
  });



  it('allows provider scripts, challenge frames, and function redirects needed by runtime integrations', () => {
    const broadAppRule = vercelConfig.headers.find((rule) =>
      readCspFromRule(rule)?.includes('https://www.googletagmanager.com')
    );
    const appCsp = readCspFromRule(broadAppRule);

    expect(appCsp).toContain('https://cdn.paddle.com');
    expect(appCsp).toContain('https://sandbox-cdn.paddle.com');
    expect(appCsp).toContain('style-src-elem');
    expect(appCsp).toContain('https://challenges.cloudflare.com');
    expect(appCsp).toContain('https://*.run.app');
    expect(appCsp).toContain('https://*.cloudfunctions.net');
    expect(appCsp).toContain('frame-src');
    expect(appCsp).toContain('https://sandbox-checkout.paddle.com');
  });

  it('reverse-proxies Firebase auth helper requests in the active Expo deployment config without a legacy SPA fallback', () => {
    expect(vercelConfig.rewrites[0]).toEqual({
      source: '/__/auth/(.*)',
      destination: 'https://fitmacros-219b1.firebaseapp.com/__/auth/$1',
    });

    expect(vercelConfig.buildCommand).toBe('npm run web:build');
    expect(vercelConfig.outputDirectory).toBe('dist');
    expect(vercelConfig.rewrites).not.toContainEqual({
      source: '/(.*)',
      destination: '/index.html',
    });
  });

  it('preserves the Firebase auth-helper ordering in the legacy rollback config', () => {
    expect(legacyVercelConfig.rewrites[0]).toEqual({
      source: '/__/auth/(.*)',
      destination: 'https://fitmacros-219b1.firebaseapp.com/__/auth/$1',
    });
    expect(legacyVercelConfig.rewrites.at(-1)).toEqual({
      source: '/(.*)',
      destination: '/index.html',
    });
  });
});
