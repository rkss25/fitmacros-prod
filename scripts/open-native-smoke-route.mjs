#!/usr/bin/env node
import { spawnSync } from 'node:child_process';

const platform = String(process.argv[2] || '').toLowerCase();
const route = String(process.argv[3] || '/today').trim();
const applicationId = 'app.fitmacros.app.dev';
const scheme = 'fitmacros-dev';

if (!['ios', 'android'].includes(platform)) {
  console.error('Usage: node ./scripts/open-native-smoke-route.mjs <ios|android> [route]');
  process.exit(2);
}

if (!route.startsWith('/')) {
  console.error('Smoke route must be a canonical absolute path such as /today.');
  process.exit(2);
}

const url = `${scheme}://${route.replace(/^\//, '')}`;

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    encoding: 'utf8',
    ...options,
  });

  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  return result;
}

if (platform === 'ios') {
  if (process.platform !== 'darwin') {
    console.error('iOS smoke launch requires macOS with a booted iOS Simulator.');
    process.exit(1);
  }

  const installed = run('xcrun', ['simctl', 'get_app_container', 'booted', applicationId], { stdio: ['ignore', 'pipe', 'pipe'] });
  if (installed.status !== 0) {
    console.error(`Development app ${applicationId} is not installed in the booted iOS Simulator.`);
    process.exit(1);
  }

  const opened = run('xcrun', ['simctl', 'openurl', 'booted', url], { stdio: ['ignore', 'pipe', 'pipe'] });
  if (opened.status !== 0) process.exit(opened.status || 1);
} else {
  const installed = run('adb', ['shell', 'pm', 'path', applicationId], { stdio: ['ignore', 'pipe', 'pipe'] });
  if (installed.status !== 0 || !String(installed.stdout || '').includes('package:')) {
    console.error(`Development app ${applicationId} is not installed on the active Android emulator/device.`);
    process.exit(1);
  }

  const opened = run('adb', [
    'shell',
    'am',
    'start',
    '-W',
    '-a',
    'android.intent.action.VIEW',
    '-d',
    url,
    applicationId,
  ], { stdio: ['ignore', 'pipe', 'pipe'] });
  if (opened.status !== 0) process.exit(opened.status || 1);
}

console.log(`Opened ${route} in the fitmacros development build via ${url}.`);
console.log('Phase 1L launch evidence is human-observed: confirm the route/auth boundary opens without an import/runtime crash.');
