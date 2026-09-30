import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const registerSource = fs.readFileSync(path.join(process.cwd(), 'src/lib/pwa/registerServiceWorker.js'), 'utf8');
const packageSource = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'package.json'), 'utf8'));
const buildScriptSource = fs.readFileSync(path.join(process.cwd(), 'scripts/build-expo-web.mjs'), 'utf8');
const stampScriptSource = fs.readFileSync(path.join(process.cwd(), 'scripts/stamp-service-worker-build.mjs'), 'utf8');

describe('service worker lifecycle hardening', () => {
  it('checks for updates when long-lived app tabs become active again', () => {
    expect(registerSource).toContain('UPDATE_CHECK_THROTTLE_MS');
    expect(registerSource).toContain('PERIODIC_UPDATE_CHECK_MS');
    expect(registerSource).toContain("document.addEventListener('visibilitychange'");
    expect(registerSource).toContain("window.addEventListener('focus'");
    expect(registerSource).toContain("window.addEventListener('online'");
    expect(registerSource).toContain('registration.update()');
  });

  it('keeps update activation user-initiated through the shared waiting-worker path', () => {
    expect(registerSource).toContain('notifyPwaUpdateAvailable(registration)');
    expect(registerSource).not.toContain('window.location.reload()');
  });

  it('stamps the built service worker without mutating the public source file', () => {
    expect(packageSource.scripts.build).toContain('node ./scripts/build-expo-web.mjs');
    expect(buildScriptSource).toContain("runNode('service-worker build stamp', ['./scripts/stamp-service-worker-build.mjs'])");
    expect(stampScriptSource).toContain('__FITMACROS_BUILD_ID__');
    expect(stampScriptSource).toContain("'dist'");
    expect(stampScriptSource).toContain("'sw.js'");
  });
});
