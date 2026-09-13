#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const wellKnownDir = path.join(root, 'public', '.well-known');
const variants = [
  ['development', 'app.fitmacros.app.dev'],
  ['preview', 'app.fitmacros.app.preview'],
  ['production', 'app.fitmacros.app'],
];

function list(value = '') {
  return String(value)
    .split(',')
    .map((item) => item.trim().toUpperCase())
    .filter(Boolean);
}

function assertAppleTeamId(value) {
  if (!value) return;
  if (!/^[A-Z0-9]{10}$/.test(value)) {
    throw new Error('FITMACROS_APPLE_TEAM_ID must be the real 10-character Apple Team ID.');
  }
}

function assertSha256(value) {
  if (!/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(value)) {
    throw new Error(`Invalid Android SHA-256 certificate fingerprint: ${value}`);
  }
}

const appleTeamId = String(process.env.FITMACROS_APPLE_TEAM_ID || '').trim().toUpperCase();
assertAppleTeamId(appleTeamId);

const androidFingerprints = new Map(variants.map(([variant, packageName]) => {
  const envKey = `FITMACROS_ANDROID_${variant.toUpperCase()}_SHA256_CERT_FINGERPRINTS`;
  const fingerprints = list(process.env[envKey]);
  fingerprints.forEach(assertSha256);
  return [packageName, fingerprints];
}));

const hasAndroidIdentity = [...androidFingerprints.values()].some((items) => items.length > 0);
if (!appleTeamId && !hasAndroidIdentity) {
  throw new Error('No real native association identity was supplied. Set FITMACROS_APPLE_TEAM_ID and/or an Android SHA-256 fingerprint environment variable; placeholders are intentionally rejected.');
}

fs.mkdirSync(wellKnownDir, { recursive: true });
const written = [];

if (appleTeamId) {
  const aasa = {
    applinks: {
      apps: [],
      details: variants.map(([, applicationId]) => ({
        appID: `${appleTeamId}.${applicationId}`,
        paths: ['/*'],
      })),
    },
  };
  const target = path.join(wellKnownDir, 'apple-app-site-association');
  fs.writeFileSync(target, `${JSON.stringify(aasa, null, 2)}\n`);
  written.push(path.relative(root, target));
}

if (hasAndroidIdentity) {
  const assetLinks = [];
  for (const [, packageName] of variants) {
    const fingerprints = androidFingerprints.get(packageName) || [];
    if (!fingerprints.length) continue;
    assetLinks.push({
      relation: ['delegate_permission/common.handle_all_urls'],
      target: {
        namespace: 'android_app',
        package_name: packageName,
        sha256_cert_fingerprints: fingerprints,
      },
    });
  }
  const target = path.join(wellKnownDir, 'assetlinks.json');
  fs.writeFileSync(target, `${JSON.stringify(assetLinks, null, 2)}\n`);
  written.push(path.relative(root, target));
}

console.log(`Native link association files generated from supplied signing identities: ${written.join(', ')}`);
