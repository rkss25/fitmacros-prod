import test from 'node:test';
import assert from 'node:assert/strict';
import { isForbiddenTrackedPath, scanContent, scanFileContent } from './check-secret-exposure.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

test('real environment files and credential paths cannot be committed', () => {
  for (const name of ['.env','.env.development','functions/.env','nested/.env.production','credentials.json','private/admin.p8','prod-service-account.json']) assert.equal(isForbiddenTrackedPath(name),true,name);
  for (const name of ['.env.example','functions/.env.example','config/firebase/development/google-services.json']) assert.equal(isForbiddenTrackedPath(name),false,name);
});
test('private token signatures are detected without blocking public client config', () => {
  for (const token of ['ghp_'+'a'.repeat(36),'github_pat_'+'b'.repeat(32),'sk-proj-'+'c'.repeat(38),'pdl_live_apikey_'+'d'.repeat(30),'re_'+'e'.repeat(29),'whsec_'+'f'.repeat(29),'-----BEGIN '+'PRIVATE KEY-----']) assert.ok(scanContent('value='+token).length);
  assert.deepEqual(scanContent('VITE_FIREBASE_API_KEY=AIzaPublicFirebaseWebConfig'),[]);
  assert.deepEqual(scanContent('EXPO_PUBLIC_PADDLE_CLIENT_TOKEN=public_paddle_client_token'),[]);
});
test('sensitive variables cannot be introduced to public client configuration', () => {
  assert.ok(scanContent('EXPO_PUBLIC_'+'RESEND_SECRET_KEY').length);
  assert.ok(scanContent('VITE_'+'PADDLE_WEBHOOK_SECRET').length);
});
test('known environment secrets cannot appear in bundles or diagnostic messages', () => {
  const secret='secret-'+'g'.repeat(28);
  const findings=scanContent('window.value='+secret,[secret]);
  assert.deepEqual(findings,['known private environment value embedded in output']);
  assert.equal(findings.join(' ').includes(secret),false);
});

test('binary resources and unknown extensions are scanned for synthetic private credentials', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'fitmacros-credential-fixture-'));
  try {
    for (const extension of ['.png', '.wasm', '.unknown']) {
      const file = path.join(directory, 'sample' + extension);
      const synthetic = 'pdl_sdbx_apikey_' + 'a'.repeat(29);
      fs.writeFileSync(file, Buffer.concat([Buffer.from([0,1,2,255]), Buffer.from(synthetic), Buffer.from([0,0])]));
      assert.ok(scanFileContent(file).includes('Paddle server API key'), extension);
    }
    const utf16File = path.join(directory, 'utf16.bin');
    fs.writeFileSync(utf16File, Buffer.from('whsec_' + 'b'.repeat(32), 'utf16le'));
    assert.ok(scanFileContent(utf16File).includes('webhook signing secret'));
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test('streaming scan detects tokens split across the 64 KiB read boundary without outputting secret bytes', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'fitmacros-credential-stream-'));
  try {
    const file = path.join(directory, 'large.dat');
    const synthetic = 'ghp_' + 'c'.repeat(36);
    fs.writeFileSync(file, Buffer.concat([Buffer.alloc(65525, 0x20), Buffer.from(synthetic)]));
    const findings = scanFileContent(file);
    assert.ok(findings.includes('GitHub access token'));
    assert.equal(findings.join(' ').includes(synthetic), false);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test('scanner still allows client-public Firebase and Paddle identifiers in binary files', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'fitmacros-public-fixture-'));
  try {
    const file = path.join(directory, 'public.png');
    fs.writeFileSync(file, Buffer.from('EXPO_PUBLIC_FIREBASE_API_KEY=AIzaPublicFirebaseWebConfig\0VITE_PADDLE_CLIENT_TOKEN=public_token'));
    assert.deepEqual(scanFileContent(file), []);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
