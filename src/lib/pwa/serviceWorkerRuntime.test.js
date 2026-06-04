import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const swSource = fs.readFileSync(path.join(process.cwd(), 'public/sw.js'), 'utf8');

describe('service worker runtime deployment safety', () => {
  it('keeps authenticated and external product endpoints network-only', () => {
    expect(swSource).toContain('firestore.googleapis.com');
    expect(swSource).toContain('identitytoolkit.googleapis.com');
    expect(swSource).toContain('api.stripe.com');
    expect(swSource).toContain('/__/auth');
    expect(swSource).toContain('.cloudfunctions.net');
  });

  it('does not serve HTML fallback responses as script/module assets', () => {
    expect(swSource).toContain('isScriptLikeRequest');
    expect(swSource).toContain('hasExpectedAssetContentType');
    expect(swSource).toContain('isHtmlResponse(response)');
    expect(swSource).toContain('Response.error()');
  });

  it('versions and cleans fitmacros service-worker caches on activation', () => {
    expect(swSource).toContain("'fitmacros-sw-v4'");
    expect(swSource).toContain("name.startsWith('fitmacros-sw-')");
    expect(swSource).toContain('caches.delete(name)');
  });
});
